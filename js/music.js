// Background music. It starts on the envelope tap, because browsers block autoplay.
import { icon, reducedMotion } from './ui.js';
import { useAudio, roneat, khim, skor, chhing, sealSound } from './instruments.js';

// To use an mp3 instead, put it at /assets/music.mp3 and set MUSIC_FILE to that path.
const MUSIC_FILE = '';
const VOLUME = 0.3;
const MINUTES = 3; // stops after this
const MUTE_KEY = 'rupp:muted';

// The tune, in the Khmer five-note scale (C D E G A).
// [note, beats]  notes: 67 = G, 69 = A, 72 = C, 74 = D, 76 = E (+12 = one octave up)
// One line = one bar of 4 beats.
const MELODY = [
  [76, .5], [79, .5], [81, 1], [79, .5], [76, .5], [74, 1],
  [76, .5], [74, .5], [72, 1], [74, 2],
  [67, .5], [69, .5], [72, 1], [74, .5], [76, .5], [79, 1],
  [76, .5], [74, .5], [76, .5], [79, .5], [81, 2],
  [84, .5], [81, .5], [79, 1], [81, .5], [79, .5], [76, 1],
  [79, .5], [76, .5], [74, 1], [76, 2],
  [74, .5], [76, .5], [79, .5], [76, .5], [74, .5], [72, .5], [69, 1],
  [72, .5], [74, .5], [69, .5], [67, .5], [72, 2]
];
const ROOTS = [48, 43, 48, 45, 45, 48, 43, 48]; // khim notes under each bar
const BEAT = 60 / 84; // 84 beats per minute

let ctx, master, room, audioEl, timer, endTimer;
let playing = false;
let muted = localStorage.getItem(MUTE_KEY) ? localStorage.getItem(MUTE_KEY) === '1' : reducedMotion;
const button = document.getElementById('musicBtn');
const SONG = buildSong();

export function startMusic() {
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return;
  if (!ctx) {
    ctx = new AC();
    master = ctx.createGain();
    master.gain.value = 0;
    // take the sharp edge off, so it sounds soft
    const soft = ctx.createBiquadFilter();
    soft.type = 'lowpass';
    soft.frequency.value = 4000;
    master.connect(soft).connect(ctx.destination);
    room = echo();
    master.connect(room);
    useAudio(ctx, master);
  }
  ctx.resume();
  if (MUSIC_FILE) {
    if (!audioEl) {
      audioEl = new Audio(MUSIC_FILE);
      audioEl.loop = true;
      ctx.createMediaElementSource(audioEl).connect(master);
    }
    audioEl.currentTime = 0;
    audioEl.play().catch(() => {});
  } else {
    playTune();
  }
  playing = true;
  fadeTo(muted ? 0 : VOLUME, 3);
  clearTimeout(endTimer);
  endTimer = setTimeout(stopMusic, MINUTES * 60000);
  button.hidden = false;
  updateButton();
}

// the sound when the seal breaks (plays even while the music is still fading in)
export function chime() {
  if (!ctx || muted) return;
  const out = ctx.createGain();
  out.gain.value = 0.4;
  out.connect(ctx.destination);
  out.connect(room);
  sealSound(out, ctx.currentTime + 0.05);
}

function stopMusic() {
  fadeTo(0, 3);
  setTimeout(() => {
    clearInterval(timer);
    if (audioEl) audioEl.pause();
    playing = false;
    updateButton();
  }, 3000);
}

function fadeTo(value, seconds) {
  const now = ctx.currentTime;
  master.gain.cancelScheduledValues(now);
  master.gain.setValueAtTime(master.gain.value, now);
  master.gain.linearRampToValueAtTime(value, now + seconds);
}

// turn the tune into one list of timed events (one loop = 8 bars of 4 beats)
function buildSong() {
  const events = [];
  let beat = 0;
  for (const [note, beats] of MELODY) {
    events.push({ at: beat, play: t => roneat(note, t, beats * BEAT, beats >= 1.5) });
    beat += beats;
  }
  ROOTS.forEach((root, bar) => {
    const start = bar * 4;
    [0, 7, 12, 7].forEach((step, i) => {
      events.push({ at: start + i, play: t => khim(root + 12 + step, t, 0.1) });
    });
    events.push({ at: start, play: t => skor(t, true) });
    events.push({ at: start + 2, play: t => skor(t, false) });
    events.push({ at: start + 1, play: t => chhing(t, false) });
    events.push({ at: start + 3, play: t => chhing(t, true) });
  });
  events.sort((a, b) => a.at - b.at);
  return { events, beats: ROOTS.length * 4 };
}

// schedule notes 1.5 s ahead, so a busy phone never makes the music stutter
function playTune() {
  clearInterval(timer);
  let i = 0;
  let loopStart = ctx.currentTime + 0.1;
  timer = setInterval(() => {
    while (true) {
      const t = loopStart + SONG.events[i].at * BEAT;
      if (t > ctx.currentTime + 1.5) break;
      SONG.events[i].play(t);
      i++;
      if (i === SONG.events.length) {
        i = 0;
        loopStart += SONG.beats * BEAT;
      }
    }
  }, 200);
}

// a light echo (much cheaper than a big reverb): each repeat is softer and duller
function echo() {
  const input = ctx.createGain();
  const delay = ctx.createDelay();
  const feedback = ctx.createGain();
  const dull = ctx.createBiquadFilter();
  const wet = ctx.createGain();
  delay.delayTime.value = 0.28;
  feedback.gain.value = 0.3;
  dull.type = 'lowpass';
  dull.frequency.value = 2200;
  wet.gain.value = 0.25;
  input.connect(delay).connect(dull).connect(feedback).connect(delay);
  dull.connect(wet).connect(ctx.destination);
  return input;
}

function updateButton() {
  const on = playing && !muted;
  button.replaceChildren(icon(on ? 'i-volume' : 'i-mute'));
  button.dataset.on = on ? '1' : '0';
  button.setAttribute('aria-label', on ? 'បិទតន្ត្រី' : 'បើកតន្ត្រី');
}

// the small round button in the corner: mute / unmute, and remember it
export function setupMusicButton() {
  button.addEventListener('click', () => {
    muted = !muted;
    localStorage.setItem(MUTE_KEY, muted ? '1' : '0');
    if (!playing) {
      if (!muted) startMusic();
    } else {
      fadeTo(muted ? 0 : VOLUME, 0.4);
    }
    updateButton();
  });

  // pause when the tab is hidden
  document.addEventListener('visibilitychange', () => {
    if (!ctx || !playing) return;
    if (document.hidden) {
      ctx.suspend();
      if (audioEl) audioEl.pause();
    } else {
      ctx.resume();
      if (audioEl) audioEl.play().catch(() => {});
    }
  });
}
