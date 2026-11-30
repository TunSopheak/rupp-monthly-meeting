// The Khmer band and the angel choir, all made with Web Audio (no sound files).
// music.js decides what to play and when; this file only makes the sounds.

let ctx, band, throat, breathNoise, choirMouths;

// choir loudness
const CHOIR_VOL = 0.14;
const SWELL_VOL = 0.17;
const BREATH = 1.5; // breath sits about 16 dB under the voices

// call once, after the AudioContext is made. `output` is where the music goes.
export function useAudio(context, output) {
  ctx = context;
  band = output;
  throat = throatWave();
  breathNoise = noise(2);
  choirMouths = mouths(output);
}

export const freqOf = note => 440 * 2 ** ((note - 69) / 12);

// one short tone that fades out
function tone(freq, type, t, vol, len, dest = band) {
  const osc = ctx.createOscillator();
  const g = ctx.createGain();
  osc.type = type;
  osc.frequency.value = freq;
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(vol, t + 0.005);
  g.gain.exponentialRampToValueAtTime(0.0001, t + len);
  osc.connect(g).connect(dest);
  osc.start(t);
  osc.stop(t + len + 0.02);
}

// ---- band ----

// roneat: wooden bars played in octaves; long notes become a soft roll
export function roneat(note, t, length, rolled) {
  if (!rolled) {
    woodBar(note, t, 0.3);
    woodBar(note + 12, t, 0.14);
    return;
  }
  for (let s = 0, n = 0; s < length - 0.05; s += 0.09, n++) {
    woodBar(note + (n % 2 ? 12 : 0), t + s, 0.18 * (1 - 0.6 * s / length));
  }
}

// a wooden bar rings with quick, uneven overtones
function woodBar(note, t, vol) {
  const f = freqOf(note);
  tone(f, 'sine', t, vol, 0.7);
  tone(f * 3.9, 'sine', t, vol * 0.18, 0.12);
  tone(f * 9.2, 'sine', t, vol * 0.05, 0.05);
}

// khim: metal strings, two slightly out of tune for shimmer
export function khim(note, t, vol, dest = band) {
  const f = freqOf(note);
  tone(f, 'triangle', t, vol, 1.4, dest);
  tone(f * 1.003, 'triangle', t, vol * 0.7, 1.2, dest);
  tone(f * 2, 'sine', t, vol * 0.25, 0.5, dest);
}

// skor: soft low drum
export function skor(t, strong) {
  const osc = ctx.createOscillator();
  const g = ctx.createGain();
  osc.frequency.setValueAtTime(strong ? 120 : 160, t);
  osc.frequency.exponentialRampToValueAtTime(55, t + 0.25);
  g.gain.setValueAtTime(strong ? 0.45 : 0.22, t);
  g.gain.exponentialRampToValueAtTime(0.0001, t + 0.3);
  osc.connect(g).connect(band);
  osc.start(t);
  osc.stop(t + 0.32);
}

// chhing: small cymbals, open ring or closed tap
export function chhing(t, closed) {
  const len = closed ? 0.06 : 0.6;
  tone(4200, 'sine', t, 0.05, len);
  tone(6130, 'sine', t, 0.035, len * 0.8);
  tone(7900, 'sine', t, 0.02, len * 0.5);
}

// when the seal breaks: khim sweep up the scale, and the choir swells
export function sealSound(dest, t) {
  [60, 62, 64, 67, 69, 72, 74, 76, 79, 81, 84].forEach((note, i) => khim(note, t + i * 0.06, 0.35, dest));
  sing([60, 64, 67, 72], t + 0.2, 2.8, SWELL_VOL, mouths(dest));
}

// ---- choir ----

// choir chord under the tune: root, fifth and octave
export function choir(root, t, len) {
  sing([root + 12, root + 19, root + 24], t, len, CHOIR_VOL, choirMouths);
}

// vowel "aah" for two kinds of voices: [frequency, bandwidth, level]
const VOWELS = {
  soprano: [[800, 80, 1], [1150, 90, 0.5], [2900, 120, 0.025], [3900, 130, 0.1], [4950, 140, 0.003]],
  alto: [[800, 80, 1], [1150, 90, 0.63], [2800, 120, 0.1], [3500, 130, 0.016], [4950, 140, 0.001]]
};

// the "mouth": five resonances that turn a plain tone into "aah"
function vowel(dest, shape) {
  const input = ctx.createGain();
  for (const [freq, width, level] of shape) {
    const filter = ctx.createBiquadFilter();
    const g = ctx.createGain();
    filter.type = 'bandpass';
    filter.frequency.value = freq;
    filter.Q.value = freq / width;
    g.gain.value = level;
    input.connect(filter).connect(g).connect(dest);
  }
  return input;
}

// one mouth for high voices and one for low voices
function mouths(dest) {
  return { soprano: vowel(dest, VOWELS.soprano), alto: vowel(dest, VOWELS.alto) };
}

// throat sound: overtones fade off like a real voice, not a buzz
function throatWave() {
  const size = 48;
  const real = new Float32Array(size);
  const imag = new Float32Array(size);
  for (let k = 1; k < size; k++) imag[k] = 1 / k ** 1.6;
  return ctx.createPeriodicWave(real, imag);
}

// white noise for the breath in the voice
function noise(seconds) {
  const buf = ctx.createBuffer(1, ctx.sampleRate * seconds, ctx.sampleRate);
  const data = buf.getChannelData(0);
  for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
  return buf;
}

// slow fade in, hold, slow fade out
function held(t, len, vol, dest) {
  const env = ctx.createGain();
  env.gain.setValueAtTime(0.0001, t);
  env.gain.linearRampToValueAtTime(vol, t + 0.35);
  env.gain.setValueAtTime(vol, t + len - 0.6);
  env.gain.linearRampToValueAtTime(0.0001, t + len);
  env.connect(dest);
  return env;
}

// one singer: slides up into the note, then a vibrato slowly grows
function singer(note, t, len, vol, dest) {
  const f = freqOf(note) * 2 ** ((Math.random() - 0.5) * 16 / 1200); // nobody is perfectly in tune
  const osc = ctx.createOscillator();
  osc.setPeriodicWave(throat);
  osc.frequency.setValueAtTime(f * 0.98, t);
  osc.frequency.exponentialRampToValueAtTime(f, t + 0.15);

  const lfo = ctx.createOscillator();
  const depth = ctx.createGain();
  lfo.frequency.value = 5 + Math.random() * 1.2;
  depth.gain.setValueAtTime(0, t);
  depth.gain.linearRampToValueAtTime(f * 0.012, t + 1);
  lfo.connect(depth).connect(osc.frequency);

  osc.connect(held(t, len, vol, dest));
  for (const node of [osc, lfo]) {
    node.start(t);
    node.stop(t + len + 0.05);
  }
}

// three singers on each note, starting a moment apart, plus a little breath
function sing(notes, t, len, vol, mouth) {
  for (const note of notes) {
    const dest = note >= 67 ? mouth.soprano : mouth.alto;
    for (let i = 0; i < 3; i++) singer(note, t + Math.random() * 0.06, len, vol, dest);
  }
  const air = ctx.createBufferSource();
  air.buffer = breathNoise;
  air.loop = true;
  air.connect(held(t, len, vol * BREATH, mouth.soprano));
  air.start(t, Math.random());
  air.stop(t + len + 0.05);
}
