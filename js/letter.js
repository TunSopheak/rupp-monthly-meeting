// Puts this month's text (from meeting.js) into the page, and runs the countdown.
import { MEETING } from '../meeting.js';
import { khNum, replay } from './ui.js';

// every element with data-text="date" gets MEETING.letter.date, and so on
export function fillLetter() {
  const text = MEETING.letter;
  document.querySelectorAll('[data-text]').forEach(el => {
    el.textContent = text[el.dataset.text];
  });
  document.getElementById('agenda').replaceChildren(...text.agenda.map(item => {
    const li = document.createElement('li');
    li.textContent = item;
    return li;
  }));
}

// countdown to the meeting start
export function startCountdown() {
  const start = new Date(MEETING.start).getTime();

  function setNum(id, value) {
    const el = document.getElementById(id);
    const text = khNum(value);
    if (el.textContent === text) return;
    el.textContent = text;
    replay(el, 'tick'); // small hop when the number changes
  }

  function tick() {
    const left = start - Date.now();
    if (left <= 0) {
      document.getElementById('count').hidden = true;
      document.getElementById('countMsg').hidden = false;
      clearInterval(timer);
      return;
    }
    setNum('d', Math.floor(left / 864e5));
    setNum('h', Math.floor(left / 36e5) % 24);
    setNum('m', Math.floor(left / 6e4) % 60);
    setNum('s', Math.floor(left / 1e3) % 60);
  }

  const timer = setInterval(tick, 1000);
  tick();
}
