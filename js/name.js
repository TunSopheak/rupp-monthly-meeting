// The first step: ask the visitor's name once, then remember it.
import { replay } from './ui.js';

const NAME_KEY = 'rupp:name';
let name = localStorage.getItem(NAME_KEY);

export const getName = () => name;

export function setupNameStep() {
  const form = document.getElementById('who');
  const input = document.getElementById('whoName');
  const envStep = document.getElementById('envStep');
  const notMe = document.getElementById('notMe');

  function showEnvelope() {
    form.hidden = true;
    form.classList.remove('leave');
    envStep.hidden = false;
    document.getElementById('envTo').textContent = name;
    const change = document.createElement('u');
    change.textContent = 'ប្ដូរ';
    notMe.replaceChildren(`មិនមែន ${name}? `, change);
  }

  function askName() {
    envStep.hidden = true;
    form.hidden = false;
    input.value = name || '';
  }

  form.addEventListener('submit', e => {
    e.preventDefault();
    const typed = input.value.replace(/[\s​]+/g, ' ').trim();
    if (typed.length < 2) {
      replay(input, 'shake');
      input.focus();
      return;
    }
    name = typed;
    localStorage.setItem(NAME_KEY, name);
    input.blur();
    // the card flies away, then the envelope comes down and waits for a tap
    form.classList.add('leave');
    setTimeout(showEnvelope, 350);
  });
  input.addEventListener('animationend', () => input.classList.remove('shake'));
  notMe.addEventListener('click', () => {
    askName();
    input.focus();
  });

  if (name) showEnvelope();
  else askName();
}
