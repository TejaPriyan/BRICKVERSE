import { S } from './state.js';

let AC = null;
let ENG = null;
let ENGG = null;
let ENGF = null;
let musicTimer = null;
let mi = 0;

function ensureAC() {
  if (!AC) {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return null;
    AC = new AudioCtx();
  }
  if (AC.state === 'suspended') {
    AC.resume().catch(() => {});
  }
  return AC;
}

export function tone(f, d = 0.12, t = 'square', m = false, vol = null) {
  if (!(m ? S.mus : S.snd)) return;
  try {
    const a = ensureAC();
    if (!a) return;
    const o = a.createOscillator();
    const g = a.createGain();
    o.type = t;
    o.frequency.setValueAtTime(f, a.currentTime);
    const v = vol !== null ? vol : (m ? 0.024 : 0.05);
    g.gain.setValueAtTime(v, a.currentTime);
    g.gain.exponentialRampToValueAtTime(0.0001, a.currentTime + d);
    o.connect(g);
    g.connect(a.destination);
    o.start(a.currentTime);
    o.stop(a.currentTime + d + 0.02);
  } catch (_) {}
}

export function sfxSnap() {
  tone(540, 0.05, 'triangle', false, 0.06);
  setTimeout(() => tone(860, 0.04, 'square', false, 0.03), 18);
}

export function sfxStud(combo = 0) {
  tone(780 + Math.min(combo, 12) * 35, 0.11, 'triangle', false, 0.055);
  setTimeout(() => tone(1175 + Math.min(combo, 12) * 40, 0.13, 'sine', false, 0.045), 45);
}

export function sfxJump() {
  if (!S.snd) return;
  try {
    const a = ensureAC();
    if (!a) return;
    const o = a.createOscillator();
    const g = a.createGain();
    o.type = 'triangle';
    o.frequency.setValueAtTime(210, a.currentTime);
    o.frequency.exponentialRampToValueAtTime(480, a.currentTime + 0.14);
    g.gain.setValueAtTime(0.06, a.currentTime);
    g.gain.exponentialRampToValueAtTime(0.0001, a.currentTime + 0.16);
    o.connect(g);
    g.connect(a.destination);
    o.start();
    o.stop(a.currentTime + 0.17);
  } catch (_) {}
}

export function sfxBoost() {
  if (!S.snd) return;
  try {
    const a = ensureAC();
    if (!a) return;
    const o = a.createOscillator();
    const g = a.createGain();
    o.type = 'sawtooth';
    o.frequency.setValueAtTime(180, a.currentTime);
    o.frequency.exponentialRampToValueAtTime(640, a.currentTime + 0.28);
    const flt = a.createBiquadFilter();
    flt.type = 'lowpass';
    flt.frequency.value = 1200;
    g.gain.setValueAtTime(0.055, a.currentTime);
    g.gain.exponentialRampToValueAtTime(0.0001, a.currentTime + 0.34);
    o.connect(flt);
    flt.connect(g);
    g.connect(a.destination);
    o.start();
    o.stop(a.currentTime + 0.35);
  } catch (_) {}
}

export function sfxHorn() {
  tone(392, 0.14, 'sawtooth', false, 0.045);
  tone(494, 0.14, 'sawtooth', false, 0.035);
  setTimeout(() => {
    tone(392, 0.2, 'sawtooth', false, 0.045);
    tone(494, 0.2, 'sawtooth', false, 0.035);
  }, 150);
}

export function sfxError() {
  tone(160, 0.16, 'sawtooth', false, 0.05);
  setTimeout(() => tone(120, 0.2, 'sawtooth', false, 0.05), 80);
}

export function sfxFanfare() {
  const notes = [523, 659, 784, 1047];
  notes.forEach((f, i) => setTimeout(() => tone(f, 0.22, 'triangle', false, 0.06), i * 105));
}

export function engSet(on, speed = 0) {
  try {
    if (!on || !S.snd) {
      if (ENGG) ENGG.gain.value = 0;
      return;
    }
    const a = ensureAC();
    if (!a) return;
    if (!ENG) {
      ENG = a.createOscillator();
      ENGF = a.createBiquadFilter();
      ENGG = a.createGain();
      ENG.type = 'sawtooth';
      ENGF.type = 'lowpass';
      ENGF.frequency.value = 280;
      ENGG.gain.value = 0;
      ENG.connect(ENGF);
      ENGF.connect(ENGG);
      ENGG.connect(a.destination);
      ENG.start();
    }
    const absV = Math.abs(speed);
    ENG.frequency.value = 48 + absV * 6.5;
    ENGF.frequency.value = 220 + absV * 24;
    ENGG.gain.value = 0.011 + Math.min(0.026, absV * 0.0011);
  } catch (_) {}
}

// Gentle cheerful chiptune melody + bass chord progression
const MELODY = [262, 330, 392, 523, 440, 392, 330, 294, 330, 392, 440, 523, 587, 523, 392, 330];
const BASS = [131, 131, 175, 175, 147, 147, 196, 196];

export function initMusicLoop() {
  if (musicTimer) return;
  musicTimer = setInterval(() => {
    if (!S.mus || document.hidden) return;
    const step = mi++;
    tone(MELODY[step % MELODY.length], 0.24, 'triangle', true, 0.022);
    if (step % 2 === 0) {
      tone(BASS[(step >> 1) % BASS.length], 0.42, 'sine', true, 0.018);
    }
  }, 380);
  document.addEventListener('visibilitychange', () => {
    if (document.hidden && ENGG) ENGG.gain.value = 0;
    else if (!document.hidden && AC && AC.state === 'suspended' && (S.snd || S.mus)) {
      AC.resume().catch(() => {});
    }
  });
}

export function stopMusicLoop() {
  if (musicTimer) {
    clearInterval(musicTimer);
    musicTimer = null;
  }
}

export function unlockAudio() {
  ensureAC();
}
