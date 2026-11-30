// Results page for the organiser (admin.html). The password is checked on the server.
import { MEETING } from '../meeting.js';
import { icon, khNum } from './ui.js';

const PW_KEY = 'rupp:admin';
const $ = id => document.getElementById(id);
const time = iso => iso
  ? new Date(iso).toLocaleString('en-GB', { timeZone: 'Asia/Phnom_Penh', day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })
  : '';
const ERRORS = {
  wrong_password: 'ពាក្យសម្ងាត់មិនត្រឹមត្រូវ',
  no_password_set: 'មិនទាន់កំណត់ ADMIN_PASSWORD នៅក្នុង Vercel ទេ',
  storage_not_connected: 'មិនទាន់ភ្ជាប់ Upstash Redis នៅក្នុង Vercel ទេ',
  too_many: 'ព្យាយាមច្រើនដងពេក សូមរង់ចាំ ១ នាទី'
};
let rows = [];
let filter = 'all';

$('meetingName').textContent = MEETING.letter.heading;

// views and answers are saved under the same key for each person
async function load(password) {
  const res = await fetch('/api/admin', { headers: { Authorization: 'Bearer ' + password }, cache: 'no-store' });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || 'server_error');

  const keys = new Set([...Object.keys(data.views), ...Object.keys(data.rsvp)]);
  rows = [...keys].map(key => {
    const view = data.views[key] || null;
    const rsvp = data.rsvp[key] || null;
    return { name: view?.name || rsvp?.name || key, view, rsvp, status: rsvp?.status || 'none' };
  });
  // newest first
  const when = r => r.view?.first || r.rsvp?.at || '';
  rows.sort((a, b) => when(b).localeCompare(when(a)));
  render();
}

// one table cell, with an optional icon in front
function cell(tr, text, cls, iconId) {
  const td = document.createElement('td');
  td.textContent = text;
  if (iconId) td.prepend(icon(iconId), ' ');
  if (cls) td.className = cls;
  tr.append(td);
}

function render() {
  $('nOpened').textContent = khNum(rows.filter(r => r.view).length);
  $('nYes').textContent = khNum(rows.filter(r => r.status === 'yes').length);
  $('nNo').textContent = khNum(rows.filter(r => r.status === 'no').length);

  const shown = rows.filter(r => filter === 'all' || r.status === filter);
  if (!shown.length) {
    const tr = document.createElement('tr');
    cell(tr, 'មិនទាន់មាន', 'empty');
    tr.firstChild.colSpan = 4;
    $('rows').replaceChildren(tr);
    return;
  }
  $('rows').replaceChildren(...shown.map(r => {
    const tr = document.createElement('tr');
    cell(tr, r.name);
    cell(tr, time(r.view?.first), 'nowrap');
    if (r.status === 'yes') cell(tr, 'ចូលរួម', 'yes nowrap', 'i-check');
    else if (r.status === 'no') cell(tr, 'មិនចូលរួម', 'no nowrap', 'i-sorry');
    else cell(tr, '', 'wait', 'i-hourglass');
    cell(tr, r.rsvp?.reason || '', 'reason');
    return tr;
  }));
}

async function login(password) {
  $('loginErr').textContent = '';
  try {
    await load(password);
    sessionStorage.setItem(PW_KEY, password);
    $('login').hidden = true;
    $('dash').hidden = false;
  } catch (e) {
    sessionStorage.removeItem(PW_KEY);
    $('login').hidden = false;
    $('dash').hidden = true;
    $('loginErr').textContent = ERRORS[e.message] || 'មានបញ្ហា សូមព្យាយាមម្ដងទៀត';
  }
}

$('login').addEventListener('submit', e => {
  e.preventDefault();
  login($('pw').value);
});
$('refresh').addEventListener('click', () => login(sessionStorage.getItem(PW_KEY) || ''));
$('logout').addEventListener('click', () => {
  sessionStorage.removeItem(PW_KEY);
  location.reload();
});
$('filters').addEventListener('click', e => {
  const btn = e.target.closest('.filter');
  if (!btn) return;
  filter = btn.dataset.status;
  document.querySelectorAll('.filter').forEach(b => b.classList.toggle('on', b === btn));
  render();
});

// spreadsheet file (with BOM so Excel shows Khmer correctly)
$('csvBtn').addEventListener('click', () => {
  const q = v => '"' + String(v ?? '').replace(/"/g, '""') + '"';
  const head = ['name', 'first_opened', 'last_opened', 'open_count', 'rsvp', 'reason', 'answered_at'];
  const lines = rows.map(r => [
    r.name, r.view?.first, r.view?.last, r.view?.opens || 0,
    r.rsvp?.status || '', r.rsvp?.reason, r.rsvp?.at
  ].map(q).join(','));
  const csv = '﻿' + [head.join(','), ...lines].join('\r\n');
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' }));
  a.download = `meeting-${MEETING.id}.csv`;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
});

const saved = sessionStorage.getItem(PW_KEY);
if (saved) login(saved);
