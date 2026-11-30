// Small helpers used by the other files.

export const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;

// phones and small screens get fewer effects (same rule as the end of css/main.css)
export const lightMode = matchMedia('(hover: none), (max-width: 700px)').matches;

// 6 -> ៦
export const khNum = n => String(n).replace(/\d/g, d => '០១២៣៤៥៦៧៨៩'[d]);

// an <svg> showing one icon from the sprite at the top of the page
export function icon(id, cls = 'i') {
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  const use = document.createElementNS('http://www.w3.org/2000/svg', 'use');
  svg.setAttribute('class', cls);
  svg.setAttribute('viewBox', '0 0 24 24');
  use.setAttribute('href', '#' + id);
  svg.append(use);
  return svg;
}

// play a CSS animation again by taking its class off and on
export function replay(el, cls) {
  el.classList.remove(cls);
  void el.offsetWidth;
  el.classList.add(cls);
}

// small message at the bottom of the screen
let toastTimer;
export function toast(text) {
  const el = document.getElementById('toast');
  el.textContent = text;
  el.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove('show'), 3500);
}
