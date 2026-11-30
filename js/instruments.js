// The Khmer band, made with Web Audio (no sound files).
// music.js decides what to play and when; this file only makes the sounds.
// Each note uses as few tones as possible so it stays smooth on phones.

let ctx, band;

// call once, after the AudioContext is made. `output` is where the music goes.
export function useAudio(context, output) {
  ctx = context;
  band = output;
}

export const freqOf = note => 440 * 2 ** ((note - 69) / 12);

// one short tone that fades out
function tone(freq, type, t, vol, len, dest = band) {
  const osc = ctx.createOscillator();
  const g = ctx.createGain();
  osc.type = type;
  osc.frequency.value = freq;
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(vol, t + 0.01);
  g.gain.exponentialRampToValueAtTime(0.0001, t + len);
  osc.connect(g).connect(dest);
  osc.start(t);
  osc.stop(t + len + 0.02);
}

// roneat: wooden bars played in octaves; long notes get a few soft repeats
export function roneat(note, t, length, rolled) {
  if (!rolled) {
    woodBar(note, t, 0.28);
    woodBar(note + 12, t, 0.1);
    return;
  }
  for (let s = 0, n = 0; s < length - 0.1; s += 0.16, n++) {
    woodBar(note + (n % 2 ? 12 : 0), t + s, 0.2 * (1 - 0.6 * s / length));
  }
}

// a wooden bar: a round tone with one quick overtone
function woodBar(note, t, vol) {
  const f = freqOf(note);
  tone(f, 'sine', t, vol, 0.8);
  tone(f * 3.9, 'sine', t, vol * 0.12, 0.1);
}

// khim: metal strings, two slightly out of tune for shimmer
export function khim(note, t, vol, dest = band) {
  const f = freqOf(note);
  tone(f, 'triangle', t, vol, 1.6, dest);
  tone(f * 1.003, 'triangle', t, vol * 0.6, 1.3, dest);
}

// skor: soft low drum
export function skor(t, strong) {
  const osc = ctx.createOscillator();
  const g = ctx.createGain();
  osc.frequency.setValueAtTime(strong ? 110 : 140, t);
  osc.frequency.exponentialRampToValueAtTime(55, t + 0.25);
  g.gain.setValueAtTime(strong ? 0.32 : 0.16, t);
  g.gain.exponentialRampToValueAtTime(0.0001, t + 0.3);
  osc.connect(g).connect(band);
  osc.start(t);
  osc.stop(t + 0.32);
}

// chhing: small cymbals, a soft ring or a short tap
export function chhing(t, closed) {
  const len = closed ? 0.06 : 0.5;
  tone(3200, 'sine', t, 0.03, len);
  tone(4800, 'sine', t, 0.018, len * 0.7);
}

// when the seal breaks: khim sweep up the scale
export function sealSound(dest, t) {
  [60, 62, 64, 67, 69, 72, 74, 76, 79, 81, 84].forEach((note, i) => khim(note, t + i * 0.07, 0.3, dest));
}
