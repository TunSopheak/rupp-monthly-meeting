// Starts the page. Each part lives in its own file in this folder.
import { floatingFeathers } from './effects.js';
import { fillLetter, startCountdown } from './letter.js';
import { setupNameStep, getName } from './name.js';
import { setupEnvelope } from './envelope.js';
import { setupRsvp, showSavedAnswer } from './rsvp.js';
import { setupCalendar, setupShare } from './calendar.js';
import { startMusic, chime, setupMusicButton } from './music.js';
import { trackOpen } from './api.js';

floatingFeathers();
fillLetter();
startCountdown();
setupRsvp();
setupCalendar();
setupShare();
setupMusicButton();
setupNameStep();

// what happens on the tap that opens the envelope
setupEnvelope(() => {
  startMusic();
  chime();
  trackOpen(getName());
  showSavedAnswer();
});
