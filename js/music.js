// Background music. It starts on the envelope tap, because browsers block autoplay.
import { icon, reducedMotion } from './ui.js';
import { useAudio, roneat, khim, skor, chhing, choir, sealSound } from './instruments.js';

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
const ROOTS = [48, 43, 48, 45, 45, 48, 43, 48]; // khim and choir chord for each bar
const BEAT = 60 / 84; // 84 beats per minute

let ctx, master, hall, audioEl, timer, endTimer;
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
    master.connect(ctx.destination);
    // soft echo, like music in a big hall
    hall = ctx.createConvolver();
    hall.buffer = echo(2.8);
    const wet = ctx.createGain();
    wet.gain.value = 0.35;
    master.connect(hall).connect(wet).connect(ctx.destination);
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
  out.connect(hall);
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
    [0, 7, 12, 7, 0, 7, 12, 7].forEach((step, i) => {
      events.push({ at: start + i / 2, play: t => khim(root + 12 + step, t, 0.09) });
    });
    events.push({ at: start, play: t => skor(t, true) });
    events.push({ at: start + 2, play: t => skor(t, false) });
    events.push({ at: start + 1, play: t => chhing(t, false) });
    events.push({ at: start + 3, play: t => chhing(t, true) });
    events.push({ at: start, play: t => choir(root, t, 4 * BEAT + 0.9) });
  });
  events.sort((a, b) => a.at - b.at);
  return { events, beats: ROOTS.length * 4 };
}

// schedule notes a little ahead so the timing stays smooth
function playTune() {
  clearInterval(timer);
  let i = 0;
  let loopStart = ctx.currentTime + 0.1;
  timer = setInterval(() => {
    while (true) {
      const t = loopStart + SONG.events[i].at * BEAT;
      if (t > ctx.currentTime + 1) break;
      SONG.events[i].play(t);
      i++;
      if (i === SONG.events.length) {
        i = 0;
        loopStart += SONG.beats * BEAT;
      }
    }
  }, 250);
}

// fading noise = the echo of a big room
function echo(seconds) {
  const len = ctx.sampleRate * seconds;
  const buf = ctx.createBuffer(2, len, ctx.sampleRate);
  for (let ch = 0; ch < 2; ch++) {
    const data = buf.getChannelData(ch);
    for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len) ** 3;
  }
  return buf;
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
