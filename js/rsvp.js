// "Will you come?" card. The answer is saved on the server and remembered on this phone.
import { MEETING } from '../meeting.js';
import { icon, replay } from './ui.js';
import { sparkles } from './effects.js';
import { saveRsvp } from './api.js';
import { getName } from './name.js';

const RSVP_KEY = 'rupp:rsvp:' + MEETING.id;

const $ = id => document.getElementById(id);

// the answer saved on this phone, only if it belongs to the same name
function savedAnswer() {
  try {
    const saved = JSON.parse(localStorage.getItem(RSVP_KEY));
    return saved && saved.name === getName() ? saved : null;
  } catch (e) {
    return null;
  }
}

function showAnswer(answer, celebrate) {
  const yes = answer.status === 'yes';
  $('rsvpForm').hidden = true;
  $('rsvpDone').hidden = false;
  $('rsvpMsg').textContent = `អរគុណ ${getName()}!`;
  $('rsvpAnswer').replaceChildren(
    icon(yes ? 'i-check' : 'i-sorry', 'i ' + (yes ? 'yes' : 'no')),
    yes ? 'ខ្ញុំនឹងចូលរួម' : answer.reason
  );
  if (celebrate) {
    replay($('rsvpDone'), 'play');
    sparkles($('hug'));
  }
}

// called when the envelope opens, so a returning visitor sees their answer
export function showSavedAnswer() {
  const saved = savedAnswer();
  if (saved) showAnswer(saved, false);
}

export function setupRsvp() {
  const buttons = document.querySelectorAll('.rsvp-btn');
  const reasonBox = $('reasonBox');
  const reason = $('reason');
  const send = $('reasonSend');

  const updateSend = () => { send.disabled = !reason.value.trim(); };

  async function answer(status, text = '') {
    $('rsvpErr').hidden = true;
    buttons.forEach(b => { b.disabled = true; });
    send.disabled = true;
    try {
      const saved = await saveRsvp(getName(), status, text);
      localStorage.setItem(RSVP_KEY, JSON.stringify({ ...saved, name: getName() }));
      showAnswer(saved, true);
    } catch (e) {
      $('rsvpErr').textContent = 'ផ្ញើមិនបាន សូមព្យាយាមម្ដងទៀត';
      $('rsvpErr').hidden = false;
    }
    buttons.forEach(b => { b.disabled = false; });
    updateSend();
  }

  buttons.forEach(btn => btn.addEventListener('click', () => {
    buttons.forEach(b => b.classList.toggle('on', b === btn));
    if (btn.dataset.status === 'yes') {
      reasonBox.hidden = true;
      answer('yes');
    } else {
      // "can't come" needs a reason (asking permission in advance)
      reasonBox.hidden = false;
      reason.focus();
    }
  }));
  reason.addEventListener('input', updateSend);
  send.addEventListener('click', () => answer('no', reason.value.trim()));

  $('rsvpChange').addEventListener('click', () => {
    const saved = savedAnswer();
    if (saved?.status === 'no') reason.value = saved.reason;
    buttons.forEach(b => b.classList.remove('on'));
    reasonBox.hidden = true;
    $('rsvpDone').hidden = true;
    $('rsvpForm').hidden = false;
    updateSend();
  });
}
