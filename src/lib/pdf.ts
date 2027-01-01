export type PdfLine =
  | { kind: 'break' }
  | { kind: 'text'; text: string; size?: number; bold?: boolean; accent?: boolean; italic?: boolean; gray?: number; gapBefore?: number; link?: string }
  | { kind: 'rule'; gapBefore?: number }
  | { kind: 'space'; size: number };

type PdfPage = {
  stream: string;
  links: { x: number; y: number; width: number; height: number; url: string }[];
};

const PAGE_W = 595.28;
const PAGE_H = 841.89;
const MARGIN = 56;
const LEAD = 1.45;

const WIN_ANSI: Record<string, number> = {
  '€': 0x80, '‚': 0x82, 'ƒ': 0x83, '„': 0x84, '…': 0x85, '†': 0x86, '‡': 0x87,
  'ˆ': 0x88, '‰': 0x89, 'Š': 0x8a, '‹': 0x8b, 'Œ': 0x8c, 'Ž': 0x8e,
  '‘': 0x91, '’': 0x92, '“': 0x93, '”': 0x94, '•': 0x95, '–': 0x96, '—': 0x97,
  '™': 0x99, 'š': 0x9a, '›': 0x9b, 'œ': 0x9c, 'ž': 0x9e, 'Ÿ': 0x9f,
  'À': 0xc0, 'Â': 0xc2, 'Ç': 0xc7, 'È': 0xc8, 'É': 0xc9, 'Ê': 0xca, 'Ë': 0xcb,
  'Î': 0xce, 'Ï': 0xcf, 'Ô': 0xd4, 'Ù': 0xd9, 'Û': 0xdb,
  'à': 0xe0, 'â': 0xe2, 'ç': 0xe7, 'è': 0xe8, 'é': 0xe9, 'ê': 0xea, 'ë': 0xeb,
  'î': 0xee, 'ï': 0xef, 'ô': 0xf4, 'ù': 0xf9, 'û': 0xfb, '·': 0xb7,
};

function winAnsi(text: string): string {
  let result = '';
  for (const character of text) {
    if (character === '→') {
      result += '->';
      continue;
    }
    const code = WIN_ANSI[character] ?? character.charCodeAt(0);
    result += String.fromCharCode(code <= 255 ? code : 63);
  }
  return result.replace(/\\/g, '\\\\').replace(/\(/g, '\\(').replace(/\)/g, '\\)');
}

function wrap(text: string, size: number, width: number): string[] {
  const maxChars = Math.max(12, Math.floor(width / (size * 0.5)));
  const lines: string[] = [];
  let current = '';
  for (const word of text.split(' ')) {
    const next = current ? `${current} ${word}` : word;
    if (next.length > maxChars && current) {
      lines.push(current);
      current = word;
    } else {
      current = next;
    }
  }
  if (current) lines.push(current);
  return lines;
}

export function buildPdf(lines: PdfLine[], title: string): Blob {
  const pages: PdfPage[] = [];
  let page: PdfPage = { stream: '', links: [] };
  let y = PAGE_H - MARGIN;

  const flush = () => {
    if (page.stream) pages.push(page);
    page = { stream: '', links: [] };
    y = PAGE_H - MARGIN;
  };
  const put = (content: string) => { page.stream += content; };

  for (const line of lines) {
    if (line.kind === 'break') { flush(); continue; }
    if (line.kind === 'space') {
      y -= line.size;
      continue;
    }
    if (line.kind === 'rule') {
      y -= line.gapBefore ?? 6;
      put(`0.15 0.16 0.19 RG 0.6 w ${MARGIN} ${y.toFixed(2)} m ${(PAGE_W - MARGIN).toFixed(2)} ${y.toFixed(2)} l S\n`);
      y -= 10;
      continue;
    }
    y -= line.gapBefore ?? 0;
    const size = line.size ?? 10;
    const font = line.bold ? '/F1' : line.italic ? '/F3' : '/F2';
    const gray = line.gray ?? 0.08;
    const color = line.link || line.accent
      ? '0.69 0.16 0.065' : line.bold ? '0.065 0.07 0.102' : [gray,gray,gray].join(' ');
    for (const textLine of wrap(line.text, size, PAGE_W - MARGIN * 2)) {
      if (y < MARGIN + size * 2) flush();
      const encoded = winAnsi(textLine);
      put(`BT ${font} ${size} Tf ${color} rg 1 0 0 1 ${MARGIN} ${y.toFixed(2)} Tm (${encoded}) Tj ET\n`);
      if (line.link) page.links.push({ x: MARGIN, y: y - size * 0.25, width: Math.min(PAGE_W - MARGIN * 2, textLine.length * size * 0.49), height: size * 1.05, url: line.link });
      y -= size >= 24 ? size : size * LEAD;
    }
  }
  flush();

  const objects: (string | undefined)[] = [];
  objects[1] = '<< /Type /Catalog /Pages 2 0 R >>';
  objects[3] = '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold /Encoding /WinAnsiEncoding >>';
  objects[4] = '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>';
  objects[5] = '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Oblique /Encoding /WinAnsiEncoding >>';

  let nextObject = 6;
  const pageRefs: number[] = [];
  pages.forEach((currentPage,pageIndex) => {
    if(title==='CV Florian Guillot'){
      const ink='0.065 0.07 0.102'
      currentPage.stream='q '+ink+' rg 0 823 595 19 re f 1 0.392 0.247 rg 0 823 150 19 re f Q\n'+
        currentPage.stream+
        'BT /F1 8 Tf '+ink+' rg 56 32 Td (FLORIAN GUILLOT     /     BI   DATA   IA) Tj ET\n'+
        'BT /F2 8 Tf '+ink+' rg 508 32 Td (0'+(pageIndex+1)+' / 0'+pages.length+') Tj ET\n'
    }
    const pageObject = nextObject++;
    const contentObject = nextObject++;
    const annotationObjects = currentPage.links.map(() => nextObject++);
    pageRefs.push(pageObject);
    const annots = annotationObjects.length ? ` /Annots [${annotationObjects.map((object) => `${object} 0 R`).join(' ')}]` : '';
    objects[pageObject] = `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${PAGE_W} ${PAGE_H}] /Resources << /Font << /F1 3 0 R /F2 4 0 R /F3 5 0 R >> >> /Contents ${contentObject} 0 R${annots} >>`;
    objects[contentObject] = `<< /Length ${currentPage.stream.length} >>\nstream\n${currentPage.stream}endstream`;
    currentPage.links.forEach((link, index) => {
      const annotationObject = annotationObjects[index];
      objects[annotationObject] = `<< /Type /Annot /Subtype /Link /Rect [${link.x.toFixed(2)} ${link.y.toFixed(2)} ${(link.x + link.width).toFixed(2)} ${(link.y + link.height).toFixed(2)}] /Border [0 0 0] /A << /S /URI /URI (${winAnsi(link.url)}) >> >>`;
    });
  });
  objects[2] = `<< /Type /Pages /Kids [${pageRefs.map((object) => `${object} 0 R`).join(' ')}] /Count ${pages.length} >>`;

  let body = '%PDF-1.4\n';
  const offsets: number[] = [];
  for (let index = 1; index < objects.length; index += 1) {
    const object = objects[index];
    if (!object) continue;
    offsets[index] = body.length;
    body += `${index} 0 obj\n${object}\nendobj\n`;
  }
  const xrefPosition = body.length;
  const objectCount = objects.length;
  let xref = `xref\n0 ${objectCount}\n0000000000 65535 f \n`;
  for (let index = 1; index < objectCount; index += 1) xref += `${String(offsets[index] ?? 0).padStart(10, '0')} 00000 n \n`;
  body += `${xref}trailer\n<< /Size ${objectCount} /Root 1 0 R /Info << /Title (${winAnsi(title)}) /Producer (FG Portfolio) >> >>\nstartxref\n${xrefPosition}\n%%EOF`;

  const bytes = new Uint8Array(body.length);
  for (let index = 0; index < body.length; index += 1) bytes[index] = body.charCodeAt(index) & 0xff;
  return new Blob([bytes], { type: 'application/pdf' });
}

export function downloadPdf(lines: PdfLine[], filename: string, title: string) {
  const url = URL.createObjectURL(buildPdf(lines, title));
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = filename;
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
