// Decorations: falling feathers, confetti, sparkles, cards appearing on scroll.
import { icon, reducedMotion, lightMode } from './ui.js';

// feathers and gold sparkles drifting down the screen
export function floatingFeathers() {
  const layer = document.getElementById('floats');
  const count = lightMode ? 8 : 16;
  for (let i = 0; i < count; i++) {
    const feather = i % 3 !== 2;
    const drop = document.createElement('span');
    const sway = document.createElement('i');
    const size = feather ? 16 + Math.random() * 14 : 8 + Math.random() * 8;
    drop.className = 'drop';
    drop.style.left = Math.random() * 100 + 'vw';
    drop.style.width = drop.style.height = size + 'px';
    drop.style.opacity = feather ? 0.85 : 0.7;
    drop.style.animationDuration = (12 + Math.random() * 12) + 's';
    drop.style.animationDelay = (-Math.random() * 24) + 's';
    sway.style.animationDuration = (2.2 + Math.random() * 2) + 's';
    sway.style.animationDelay = (-Math.random() * 3) + 's';
    const svg = icon(feather ? 'feather-fill' : 'spark', '');
    if (!feather) svg.style.color = ['#F9C021', '#FFD45E', '#FFB3C6'][i % 3];
    sway.append(svg);
    drop.append(sway);
    layer.append(drop);
  }
}

// confetti pop from the middle of the screen
export function confetti() {
  const colors = ['#F9C021', '#FFE08A', '#F7941D', '#fff', '#ff8fab'];
  const count = lightMode ? 35 : 70;
  for (let i = 0; i < count; i++) {
    const c = document.createElement('div');
    c.className = 'confetti';
    c.style.background = colors[i % colors.length];
    document.body.appendChild(c);
    const angle = Math.random() * Math.PI * 2;
    const dist = 120 + Math.random() * 260;
    c.animate([
      { transform: 'translate(-50%,-50%) rotate(0)', opacity: 1 },
      { transform: `translate(${Math.cos(angle) * dist}px, ${Math.sin(angle) * dist + 200}px) rotate(${Math.random() * 720}deg)`, opacity: 0 }
    ], { duration: 1400 + Math.random() * 800, easing: 'cubic-bezier(.2,.8,.3,1)' }).onfinish = () => c.remove();
  }
}

export const HEARTS = [['heart-fill', '#FF8FAB'], ['heart-fill', '#F7941D'], ['spark', '#F9C021'], ['heart-fill', '#FFB3C6']];
export const GOLD = [['spark', '#F9C021'], ['spark', '#FFE08A'], ['heart-fill', '#FFB3C6'], ['spark', '#fff']];

// little hearts or sparkles flying up from an element. kinds = [icon, color] pairs
export function sparkles(from, kinds = HEARTS) {
  if (reducedMotion) return;
  const r = from.getBoundingClientRect();
  const count = lightMode ? 8 : 14;
  for (let i = 0; i < count; i++) {
    const [id, color] = kinds[i % kinds.length];
    const p = icon(id, 'particle');
    p.style.color = color;
    p.style.left = r.left + r.width / 2 + 'px';
    p.style.top = r.top + r.height / 2 + 'px';
    document.body.appendChild(p);
    const x = (Math.random() - 0.5) * 240;
    const y = -120 - Math.random() * 160;
    p.animate([
      { transform: 'translate(-50%,-50%) scale(.4)', opacity: 1 },
      { transform: `translate(${x}px, ${y}px) scale(1.2)`, opacity: 0 }
    ], { duration: 1200 + Math.random() * 600, easing: 'cubic-bezier(.2,.8,.3,1)' }).onfinish = () => p.remove();
  }
}

// cards float in as you scroll to them
export function revealOnScroll() {
  const items = document.querySelectorAll('.reveal');
  if (!('IntersectionObserver' in window)) {
    items.forEach(el => el.classList.add('in'));
    return;
  }
  const watcher = new IntersectionObserver(entries => {
    entries.filter(e => e.isIntersecting).forEach((e, i) => {
      e.target.style.animationDelay = i * 0.12 + 's';
      e.target.classList.add('in');
      watcher.unobserve(e.target);
    });
  }, { threshold: 0.12 });
  items.forEach(el => watcher.observe(el));
}
