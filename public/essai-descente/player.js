const track = document.querySelector('.track');
const screen = document.querySelector('.screen');
const media = document.querySelector('.media');
const video = document.querySelector('video');
const progress = document.querySelector('progress');
const status = document.querySelector('#status');
const preference = matchMedia('(prefers-reduced-motion: reduce)');

let objectUrl;
let controller;
let frame = 0;

function update() {
  frame = 0;
  if (track.dataset.ready !== 'true') return;
  const extent = Math.max(1, track.offsetHeight - screen.offsetHeight);
  const position = Math.max(0, Math.min(1, -track.getBoundingClientRect().top / extent));
  progress.value = position;
  if (!video.seeking && video.readyState >= 2 && Number.isFinite(video.duration)) {
    const target = Math.max(0, video.duration - 0.045) * position;
    if (Math.abs(video.currentTime - target) >= 0.025) video.currentTime = target;
  }
}
function schedule() {
  if (!frame) frame = requestAnimationFrame(update);
}
function stop() {
  controller?.abort();
  controller = undefined;
  cancelAnimationFrame(frame);
  frame = 0;
  track.dataset.ready = 'false';
  media.dataset.visible = 'false';
  progress.hidden = true;
  if (!objectUrl) return;
  video.removeAttribute('src');
  video.load();
  URL.revokeObjectURL(objectUrl);
  objectUrl = undefined;
}
async function configure() {
  stop();
  if (preference.matches) {
    status.textContent = 'Image fixe · mouvement réduit.';
    return;
  }
  const attempt = new AbortController();
  controller = attempt;
  try {
    const response = await fetch('./descente.mp4', { signal: attempt.signal });
    if (!response.ok || !response.headers.get('content-type')?.startsWith('video/')) {
      status.textContent = 'Image d’ouverture. Le plan animé est en attente.';
      return;
    }
    const blob = await response.blob();
    if (attempt.signal.aborted) return;
    objectUrl = URL.createObjectURL(blob);
    video.src = objectUrl;
  } catch {
    if (!attempt.signal.aborted) status.textContent = 'Image d’ouverture. Le plan animé est indisponible.';
  }
}
video.addEventListener('loadeddata', () => {
  if (!objectUrl) return;
  track.dataset.ready = 'true';
  media.dataset.visible = 'true';
  progress.hidden = false;
  status.textContent = 'Défile pour avancer, remonte pour revenir sur le plan.';
  schedule();
});
video.addEventListener('seeked', schedule);
video.addEventListener('error', () => {
  if (!objectUrl) return;
  stop();
  status.textContent = 'Image d’ouverture. Le plan animé est indisponible.';
});
window.addEventListener('scroll', schedule, { passive: true });
window.addEventListener('resize', schedule);
preference.addEventListener('change', configure);
window.addEventListener('pagehide', stop);
window.addEventListener('pageshow', event => { if (event.persisted) void configure(); });
void configure();

