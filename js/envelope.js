// The envelope: tilts toward your finger, squishes when pressed, and opens on tap.
// Opening order: seal pops -> flap opens -> letter rises -> zoom into the letter.
import { reducedMotion } from './ui.js';
import { confetti, sparkles, revealOnScroll, GOLD } from './effects.js';

export function setupEnvelope(onOpen) {
  const intro = document.getElementById('intro');
  const envStep = document.getElementById('envStep');
  const wrap = document.getElementById('envWrap');
  const envelope = document.getElementById('envelope');
  const letter = document.getElementById('letter');
  let opened = false;

  function tilt(x, y) {
    envelope.style.setProperty('--ry', x * 18 + 'deg');
    envelope.style.setProperty('--rx', -y * 18 + 'deg');
  }

  function open() {
    if (opened) return;
    opened = true;
    onOpen();
    if (navigator.vibrate) navigator.vibrate(25);

    envelope.classList.remove('pressed');
    tilt(0, 0);
    wrap.classList.add('open');
    envStep.classList.add('opening');
    intro.classList.add('opening'); // light beam from above
    envelope.classList.add('opening');
    sparkles(document.getElementById('seal'), GOLD);

    setTimeout(confetti, 900);
    setTimeout(() => {
      envelope.classList.add('zoom');
      intro.classList.add('flash');
    }, 1700);
    setTimeout(() => {
      intro.classList.add('hide');
      setTimeout(() => { intro.hidden = true; }, 900); // after the fade, stop its animations completely
      letter.classList.add('show');
      document.body.classList.add('reading');
      revealOnScroll();
      window.scrollTo(0, 0);
    }, 2200);
  }

  envelope.addEventListener('click', open);
  envelope.addEventListener('keydown', e => {
    if (e.key === 'Enter' || e.key === ' ') open();
  });
  document.getElementById('tapBtn').addEventListener('click', open);

  // press feedback
  envelope.addEventListener('pointerdown', () => {
    if (!opened) envelope.classList.add('pressed');
  });
  for (const type of ['pointerup', 'pointerleave', 'pointercancel']) {
    envelope.addEventListener(type, () => envelope.classList.remove('pressed'));
  }

  // tilt toward the mouse or finger
  intro.addEventListener('pointermove', e => {
    if (opened || reducedMotion || envStep.hidden) return;
    const r = envelope.getBoundingClientRect();
    const limit = v => Math.max(-1, Math.min(1, v));
    tilt(limit((e.clientX - r.left - r.width / 2) / r.width), limit((e.clientY - r.top - r.height / 2) / r.height));
  });
  intro.addEventListener('pointerleave', () => tilt(0, 0));
}
