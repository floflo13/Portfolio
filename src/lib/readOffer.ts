import { MAX_CHARS } from './jobMatch';

const limit = 10 * 1024 * 1024;

async function extractWord(data: Uint8Array) {
  const { unzipSync, strFromU8 } = await import('fflate');
  const path = 'word/document.xml';
  const xml = unzipSync(data, {
    filter: entry => entry.name === path && entry.originalSize <= limit,
  })[path];
  if (!xml) throw new Error('Document Word illisible. Enregistrez-le en .docx ou collez le texte.');
  const document = new DOMParser().parseFromString(strFromU8(xml), 'application/xml');
  if (document.querySelector('parsererror')) throw new Error('Document Word endommagé.');
  const parts: string[] = [];
  for (const node of document.getElementsByTagNameNS('*', '*')) {
    if (node.localName === 'p' || node.localName === 'br') parts.push('\n');
    if (node.localName === 'tab') parts.push(' ');
    if (node.localName === 't') parts.push(node.textContent || '');
  }
  return parts.join('');
}

async function extractPdf(data: Uint8Array) {
  const [pdf, worker] = await Promise.all([
    import('pdfjs-dist/legacy/build/pdf.mjs'),
    import('pdfjs-dist/legacy/build/pdf.worker.min.mjs?url'),
  ]);
  pdf.GlobalWorkerOptions.workerSrc = worker.default;
  const task = pdf.getDocument({data, isEvalSupported:false, useWasm:false, disableFontFace:true});
  try {
    const doc = await task.promise;
    let text = '';
    for (let n = 1; n <= doc.numPages && text.length <= MAX_CHARS; n++) {
      const page = await doc.getPage(n);
      const content = await page.getTextContent();
      for (const item of content.items) {
        if ('str' in item) text += item.str + (item.hasEOL ? '\n' : ' ');
      }
      text += '\n';
      page.cleanup();
    }
    return text;
  } finally {
    await task.destroy();
  }
}

export async function readOffer(file: File) {
  if (!/\.(pdf|docx)$/i.test(file.name)) throw new Error('Choisissez un PDF ou un fichier Word .docx.');
  if (file.size > limit) throw new Error('Le fichier dépasse 10 Mo. Collez le texte de l’offre.');
  let raw: string;
  try {
    const bytes = new Uint8Array(await file.arrayBuffer());
    raw = /\.pdf$/i.test(file.name) ? await extractPdf(bytes) : await extractWord(bytes);
  } catch (error) {
    if (error instanceof Error && error.name === 'PasswordException') {
      throw new Error('PDF protégé. Ouvrez-le sur votre appareil puis collez le texte.');
    }
    throw new Error('Lecture impossible. Essayez un autre fichier ou collez le texte de l’offre.');
  }
  const text = raw.replace(/[ \t]+/g, ' ').replace(/\n{3,}/g, '\n\n').trim();
  if (!text) throw new Error('Aucun texte lisible. Pour un scan, collez le texte après reconnaissance optique.');
  return text;
}
