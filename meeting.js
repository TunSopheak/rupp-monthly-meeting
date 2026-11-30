// Change this each month. The countdown, calendar links, the .ics file
// and the database key (meeting:<id>) are all built from it.
export const MEETING = {
  id: '2026-12-06',
  title: 'ប្រជុំប្រចាំខែធ្នូ ២០២៦ - RUPP Scholars',
  start: '2026-12-06T08:00:00+07:00',
  end: '2026-12-06T11:00:00+07:00',
  timezone: 'Asia/Phnom_Penh',
  location: 'RUPP',
  description: 'របៀបវារៈ៖\n១. សមិទ្ធផល បញ្ហាប្រឈម/ដំណោះស្រាយ សំណូមពរ និងផែនការខែបន្ទាប់\n២. ការជ្រើសរើសអនុប្រធានថ្មី\n\nសូមមកដល់មុនម៉ោង ១០ នាទី។',
  reminderMinutes: 60,
  site: 'https://rupp-monthly-meeting.vercel.app/'
};

// 2026-12-06T08:00:00+07:00 -> 20261206T010000Z
const utc = date => new Date(date).toISOString().replace(/[-:]/g, '').replace(/\.\d+/, '');

const query = params => Object.entries(params)
  .map(([k, v]) => k + '=' + encodeURIComponent(v))
  .join('&');

export function googleCalendarUrl(m = MEETING) {
  return 'https://calendar.google.com/calendar/render?' + query({
    action: 'TEMPLATE',
    text: m.title,
    dates: utc(m.start) + '/' + utc(m.end),
    details: m.description,
    location: m.location,
    ctz: m.timezone
  });
}

export function outlookUrl(m = MEETING) {
  const iso = d => new Date(d).toISOString().replace(/\.\d+/, '');
  return 'https://outlook.live.com/calendar/0/deeplink/compose?' + query({
    path: '/calendar/action/compose',
    rru: 'addevent',
    subject: m.title,
    startdt: iso(m.start),
    enddt: iso(m.end),
    body: m.description,
    location: m.location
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
    'SUMMARY:' + esc(m.title),
    'LOCATION:' + esc(m.location),
    'DESCRIPTION:' + esc(m.description),
    'URL:' + m.site,
    'BEGIN:VALARM',
    'ACTION:DISPLAY',
    `TRIGGER:-PT${m.reminderMinutes}M`,
    'DESCRIPTION:' + esc(m.title),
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
