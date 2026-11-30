// "Add to calendar" and "Share" buttons.
import { MEETING } from '../meeting.js';
import { googleCalendarUrl, outlookUrl } from './calendar-links.js';
import { toast } from './ui.js';

const SAVED = 'បានបើកប្រតិទិន · សូមចុច Save';

const ua = navigator.userAgent;
const isTelegram = /Telegram/i.test(ua) || 'TelegramWebview' in window || 'TelegramWebviewProxy' in window;
const isAndroid = /Android/i.test(ua);
const isIOS = /iPhone|iPad|iPod/i.test(ua) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);

// one tap on phones, a small popup with choices on desktop and inside Telegram
export function setupCalendar() {
  const popup = document.getElementById('calPop');
  const icsUrl = new URL('/meeting.ics', location.href).href;
  const close = () => { popup.hidden = true; };

  document.getElementById('calGoogle').href = googleCalendarUrl();
  document.getElementById('calOutlook').href = outlookUrl();
  document.getElementById('calApple').href = icsUrl;

  // Telegram's own browser: show the hint and keep Google (it usually works there)
  if (isTelegram) {
    document.getElementById('tgHint').hidden = false;
    document.getElementById('calOutlook').hidden = true;
    document.getElementById('calApple').hidden = !isIOS;
  }

  document.getElementById('calBtn').addEventListener('click', () => {
    if (isTelegram) {
      popup.hidden = false;
    } else if (isAndroid) {
      // opens the Google Calendar app with the event filled in
      if (!window.open(googleCalendarUrl(), '_blank')) location.href = googleCalendarUrl();
      toast(SAVED);
    } else if (isIOS) {
      // Safari shows its own "Add to Calendar" sheet for a real .ics URL
      location.href = icsUrl;
      toast(SAVED);
    } else {
      popup.hidden = false;
    }
  });

  popup.querySelectorAll('.cal-opt').forEach(a => a.addEventListener('click', () => {
    close();
    toast(SAVED);
  }));
  document.getElementById('calClose').addEventListener('click', close);
  popup.addEventListener('click', e => { if (e.target === popup) close(); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape') close(); });
}

export function setupShare() {
  document.getElementById('shareBtn').addEventListener('click', async () => {
    const data = { title: MEETING.preview.title, text: MEETING.preview.description, url: location.href };
    try {
      if (navigator.share) {
        await navigator.share(data);
      } else {
        await navigator.clipboard.writeText(location.href);
        toast('បានចម្លងលីងរួចហើយ');
      }
    } catch (e) {}
  });
}
