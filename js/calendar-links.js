// Builds the calendar links and the .ics file from meeting.js.
// Used by the page (js/calendar.js) and by the server (api/ics.js).
import { MEETING } from '../meeting.js';

// 2026-12-06T08:00:00+07:00 -> 20261206T010000Z
const utc = date => new Date(date).toISOString().replace(/[-:]/g, '').replace(/\.\d+/, '');

const query = params => Object.entries(params)
  .map(([k, v]) => k + '=' + encodeURIComponent(v))
  .join('&');

export function googleCalendarUrl(m = MEETING) {
  return 'https://calendar.google.com/calendar/render?' + query({
    action: 'TEMPLATE',
    text: m.calendar.title,
    dates: utc(m.start) + '/' + utc(m.end),
    details: m.calendar.description,
    location: m.calendar.location,
    ctz: m.timezone
  });
}

export function outlookUrl(m = MEETING) {
  const iso = d => new Date(d).toISOString().replace(/\.\d+/, '');
  return 'https://outlook.live.com/calendar/0/deeplink/compose?' + query({
    path: '/calendar/action/compose',
    rru: 'addevent',
    subject: m.calendar.title,
    startdt: iso(m.start),
    enddt: iso(m.end),
    body: m.calendar.description,
    location: m.calendar.location
  });
}

// .ics text (RFC 5545)
export function buildICS(m = MEETING, now = new Date()) {
  const esc = s => String(s)
    .replace(/\\/g, '\\\\')
    .replace(/;/g, '\\;')
    .replace(/,/g, '\\,')
    .replace(/\r?\n/g, '\\n');

  const lines = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//RUPP Scholar Team//Monthly Meeting//KM',
    'CALSCALE:GREGORIAN',
    'METHOD:PUBLISH',
    'BEGIN:VEVENT',
    `UID:meeting-${m.id}@rupp-monthly-meeting.vercel.app`,
    'DTSTAMP:' + utc(now),
    'DTSTART:' + utc(m.start),
    'DTEND:' + utc(m.end),
    'SUMMARY:' + esc(m.calendar.title),
    'LOCATION:' + esc(m.calendar.location),
    'DESCRIPTION:' + esc(m.calendar.description),
    'URL:' + m.site,
    'BEGIN:VALARM',
    'ACTION:DISPLAY',
    `TRIGGER:-PT${m.calendar.reminderMinutes}M`,
    'DESCRIPTION:' + esc(m.calendar.title),
    'END:VALARM',
    'END:VEVENT',
    'END:VCALENDAR'
  ];
  return lines.map(fold).join('\r\n') + '\r\n';
}

// lines longer than 75 bytes continue on the next line after a space,
// never cutting a Khmer character in half
function fold(line) {
  const enc = new TextEncoder();
  let out = '';
  let size = 0;
  for (const ch of line) {
    const n = enc.encode(ch).length;
    if (size + n > 75) {
      out += '\r\n ';
      size = 1;
    }
    out += ch;
    size += n;
  }
  return out;
}
