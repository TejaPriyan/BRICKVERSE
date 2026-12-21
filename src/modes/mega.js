import * as THREE from 'three';
import { $, RED, S, clamp, ctx, save, shade } from '../state.js';
import { at, box, brick, bx, disposeGroup, flag, mat, plate, wheel } from '../bricks.js';
import { sfxFanfare, tone } from '../audio.js';
import { fireworks } from '../effects.js';
import { cam } from '../camera.js';
import { fpWalkIn } from './explore.js';
import { buildingRecipe, eiffelRecipe, greatWallRecipe, manRecipe, tajRecipe } from './megaSets.js';
import { bigBenRecipe, colosseumRecipe, libertyRecipe, pagodaRecipe, towerBridgeRecipe } from './flagshipWorld.js';
import { ferrisRecipe, parthenonRecipe, pyramidRecipe, titanicRecipe, villaRecipe } from './flagshipWonders.js';
import { coasterRecipe, freighterRecipe, saturnVRecipe, trexRecipe, veniceRecipe } from './flagshipEpic.js';

export const MODELS = [
  // 20 Ultra-Flagship LEGO-Style Collector Sets (All Pure Bricks!)
  { id: 'eiffel',      name: 'Eiffel Tower',       icon: '🗼', tag: 'FLAGSHIP · 51u tall', flagship: 1 },
  { id: 'greatwall',   name: 'Great Wall of China', icon: '🧱', tag: 'FLAGSHIP · 3 Towers', flagship: 1 },
  { id: 'man',         name: 'Brick Man Statue',   icon: '🧍', tag: 'FLAGSHIP · Collector', flagship: 1 },
  { id: 'building',    name: 'Modular Café Bldg',  icon: '🏢', tag: 'FLAGSHIP · 3 Floors', flagship: 1 },
  { id: 'taj',         name: 'Taj Mahal',          icon: '🕌', tag: 'FLAGSHIP · Wonder', flagship: 1 },
  { id: 'colosseum',   name: 'Roman Colosseum',    icon: '🏟️', tag: 'FLAGSHIP · Arcade', flagship: 1 },
  { id: 'liberty',     name: 'Statue of Liberty',  icon: '🗽', tag: 'FLAGSHIP · 47u tall', flagship: 1 },
  { id: 'bigben',      name: 'Big Ben & Parliament',icon: '🕰️', tag: 'FLAGSHIP · London', flagship: 1 },
  { id: 'pagoda',      name: 'Himeji Pagoda',      icon: '⛩️', tag: 'FLAGSHIP · 5 Stories', flagship: 1 },
  { id: 'towerbridge', name: 'Tower Bridge',       icon: '🌉', tag: 'FLAGSHIP · Animated', flagship: 1 },
  { id: 'titanic',     name: 'RMS Titanic',        icon: '🚢', tag: 'FLAGSHIP · 56u ship', flagship: 1 },
  { id: 'ferris',      name: 'Grand Ferris Wheel', icon: '🎡', tag: 'FLAGSHIP · Animated', flagship: 1 },
  { id: 'pyramid',     name: 'Pyramid & Sphinx',   icon: '🏔️', tag: 'FLAGSHIP · Giza', flagship: 1 },
  { id: 'villa',       name: 'Cliffside Villa',    icon: '🏡', tag: 'FLAGSHIP · Modern', flagship: 1 },
  { id: 'parthenon',   name: 'Greek Parthenon',    icon: '🏛️', tag: 'FLAGSHIP · Acropolis', flagship: 1 },
  { id: 'trex',        name: 'T-Rex Museum Hall',  icon: '🦖', tag: 'FLAGSHIP · Fossil', flagship: 1 },
  { id: 'coaster',     name: 'Roller Coaster Park',icon: '🎢', tag: 'FLAGSHIP · Animated', flagship: 1 },
  { id: 'saturnv',     name: 'Saturn V Gantry',    icon: '🚀', tag: 'FLAGSHIP · 51u pad', flagship: 1 },
  { id: 'venice',      name: 'Venice Grand Canal', icon: '🏘️', tag: 'FLAGSHIP · Diorama', flagship: 1 },
  { id: 'freighter',   name: 'Star Freighter Bay', icon: '🌌', tag: 'FLAGSHIP · Sci-Fi', flagship: 1 },
  // Classic Vehicles, Creatures & Structures
  { id: 'car',         name: 'Supercar',           icon: '🏎️', tag: '28 pcs' },
  { id: 'castle',      name: 'Castle',             icon: '🏰', tag: '130 pcs' },
  { id: 'ship',        name: 'Spaceship',          icon: '🛸', tag: '35 pcs' },
  { id: 'robot',       name: 'Giant Robot',        icon: '🤖', tag: '42 pcs' },
  { id: 'plane',       name: 'Prop Plane',         icon: '✈️', tag: '34 pcs' },
  { id: 'heli',        name: 'Helicopter',         icon: '🚁', tag: '24 pcs' },
  { id: 'dragon',      name: 'Dragon',             icon: '🐉', tag: '36 pcs' },
  { id: 'pirate',      name: 'Pirate Ship',        icon: '🏴‍☠️', tag: '54 pcs' },
  { id: 'train',       name: 'Express Train',      icon: '🚂', tag: '40 pcs' },
  { id: 'lighthouse',  name: 'Lighthouse',         icon: '🚨', tag: '30 pcs' },
  { id: 'rocket',      name: 'Moon Rocket',        icon: '🚀', tag: '28 pcs' },
  { id: 'station',     name: 'Space Station',      icon: '🛰️', tag: '56 pcs' },
  { id: 'grand',       name: 'Grand Castle',       icon: '🏯', tag: '1,200+ pcs' },
  { id: 'tower',       name: 'Mega Skyscraper',    icon: '🏙️', tag: '1,400+ pcs' },
  { id: 'metro',       name: 'Mega Metropolis',    icon: '🌆', tag: '100k+ instanced' }
];

export const KN = Object.fromEntries([...MODELS.map(m => [m.id, m.name]), ['crown', 'Brick Crown']]);
const BIGK = {
  grand: 1, tower: 1, eiffel: 1, greatwall: 1, man: 1, building: 1, taj: 1,
  colosseum: 1, liberty: 1, bigben: 1, pagoda: 1, towerbridge: 1,
  titanic: 1, ferris: 1, pyramid: 1, villa: 1, parthenon: 1,
  trex: 1, coaster: 1, saturnv: 1, venice: 1, freighter: 1
};
export const trFor = k => (
  k === 'metro' ? 300 :
  k === 'tower' ? 128 :
  k === 'grand' ? 84 :
  k === 'eiffel' || k === 'saturnv' || k === 'liberty' ? 92 :
  k === 'titanic' || k === 'towerbridge' || k === 'coaster' ? 84 :
  k === 'colosseum' || k === 'pyramid' || k === 'freighter' || k === 'greatwall' ? 78 :
  k === 'bigben' || k === 'pagoda' || k === 'ferris' || k === 'parthenon' || k === 'venice' || k === 'taj' ? 72 :
  k === 'trex' || k === 'villa' ? 68 :
  k === 'building' ? 58 :
  k === 'man' ? 56 :
  k === 'station' ? 46 :
  k === 'car' ? 28 : 42
);

export let parts = [];
export let asm = null;
export let built = false;
export let exploded = false;
export let stp = -1;
export let lvls = [];
let lastP = -1;
let nbf = 0;

export const MET = { n: 0, boxes: [], H: 1, parkSpawn: [-56, -56] };

function segs(a, b, l, cuts, u) {
  const o = [];
  const pat = u ? [u] : [4, 6, 2, 4, 2, 6];
  const cu = [a, ...cuts.filter(c => c > a && c < b), b];
  let k = l;
  for (let q = 0; q < cu.length - 1; q++) {
    let s = cu[q];
    while (s < cu[q + 1]) {
      const L = Math.min(pat[k++ % pat.length], cu[q + 1] - s);
      o.push([s, L]);
      s += L;
    }
  }
  return o;
}

function ring(P, hs, y, c, fn, ox = 0, oz = 0, cuts = [], u) {
  let n = 0;
  const l = Math.round(y / 1.2);
  const add = (x, z, w, d) => {
    const e = fn ? fn(x, z, n++, w, d) : {};
    if (e) P.push({ x: x + ox, z: z + oz, y, w, d, c: shade(c, (x * 7 + z * 13 + l * 5) | 0), h: 1.2, n: 1, ...e });
  };
  for (const s of [-1, 1]) {
    segs(-hs, hs, l, cuts, u).forEach(([a, L]) => add(a + L / 2, s * (hs - 1), L, 2));
    segs(-hs + 2, hs - 2, l + 1, cuts, u).forEach(([a, L]) => add(s * (hs - 1), a + L / 2, 2, L));
  }
}

function stairs(P, x, z, dx, dz, n, rs, wd, run, y0 = 0) {
  for (let i = 0; i < n; i++) {
    P.push({ x: x + dx * (i * run + run / 2), z: z + dz * (i * run + run / 2), y: y0, w: dx ? run : wd, d: dz ? run : wd, c: 0x9e9e9e, h: (i + 1) * rs, n: i < n - 1 ? 1 : 0 });
  }
}

function fill(P, hs, y, c, h = 1.2, ox = 0, oz = 0) {
  for (let i = -hs + 1; i < hs; i += 2) {
    for (let j = -hs + 1; j < hs; j += 2) {
      P.push({ x: i + ox, z: j + oz, y, w: 2, d: 2, c, h });
    }
  }
}

/* ---------- 16 MODEL RECIPES ---------- */
function carRecipe() {
  const P = [], f = (x0, z0, nx, nz, y, w, d, c, h, t) => {
    for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) P.push({ x: x0 + i * w + w / 2, z: z0 + j * d + d / 2, y, w, d, c, h, t });
  };
  f(-6, -3, 6, 3, 0.9, 2, 2, RED, 1.2, 1);
  f(-6, -3, 2, 3, 2.1, 2, 2, RED, 1.2, 1);
  f(2, -3, 2, 3, 2.1, 2, 2, RED, 0.4, 1);
  for (const x of [-1, 1]) for (const z of [-2, 0, 2]) {
    P.push(z ? { x, z, y: 2.1, w: 2, d: 2, c: 0x81d4fa, h: 1.2, t: 2 } : { x, z, y: 2.1, w: 2, d: 2, c: 0x37474f, h: 1.2 });
  }
  f(-2, -3, 2, 3, 3.3, 2, 2, RED, 0.4, 1);
  P.push(
    { x: 6.5, z: 0, y: 0.9, w: 1, d: 2, c: 0x222222, h: 1.2 },
    { x: 6.5, z: 2, y: 0.9, w: 1, d: 2, c: 0xfdd835, h: 1.2, t: 3 },
    { x: 6.5, z: -2, y: 0.9, w: 1, d: 2, c: 0xfdd835, h: 1.2, t: 3 },
    { x: -5.5, z: 2.5, y: 3.3, w: 1, d: 1, c: 0x222222, h: 1.2 },
    { x: -5.5, z: -2.5, y: 3.3, w: 1, d: 1, c: 0x222222, h: 1.2 },
    { x: -5.5, z: 0, y: 4.5, w: 2, d: 6, c: 0x222222, h: 0.4 }
  );
  [[4, 3.6], [4, -3.6], [-4, 3.6], [-4, -3.6]].forEach(p => P.push({ x: p[0], z: p[1], y: 0.9, wh: 1 }));
  return P;
}

function shipRecipe() {
  const P = [], f = (x0, z0, nx, nz, y, c, h, t) => {
    for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) P.push({ x: x0 + i * 2 + 1, z: z0 + j * 2 + 1, y, w: 2, d: 2, c, h, t });
  };
  f(-6, -2, 6, 2, 1.2, 0xeeeeee, 1.2, 1);
  f(-4, -2, 4, 2, 2.4, 0x90caf9, 1.2, 1);
  P.push({ x: 7, z: 0, y: 1.2, w: 2, d: 2, c: RED, h: 1.2 }, { x: 8.5, z: 0, y: 1.2, w: 1, d: 1, c: RED, h: 1.2 }, { x: 2, z: 0, y: 3.6, w: 2, d: 2, c: 0x81d4fa, h: 1.2, t: 2 }, { x: 2, z: 0, y: 4.8, w: 2, d: 2, c: RED, h: 0.4 });
  for (const s of [-1, 1]) P.push({ x: -2, z: 4 * s, y: 1.6, w: 4, d: 4, c: RED, h: 0.4 }, { x: -5, z: 6.5 * s, y: 1.6, w: 2, d: 2, c: RED, h: 0.4 }, { x: -5, z: 7.2 * s, y: 2, w: 1, d: 1, c: 0xfdd835, h: 0.6, t: 3 });
  for (const z of [-1, 0, 1]) P.push({ x: -7, z, y: 1.2, w: 2, d: 1, c: 0xff9800, h: 1.2, t: 3 });
  for (const [x, z] of [[4, 1.5], [4, -1.5], [-4, 1.5], [-4, -1.5]]) P.push({ x, z, y: 0, w: 1, d: 1, c: 0x757575, h: 1.2 });
  return P;
}

function robotRecipe() {
  const P = [];
  for (const s of [-1, 1]) {
    P.push({ x: 0, z: 2.5 * s, y: 0, w: 3, d: 4, c: 0x37474f, h: 1.2 }, { x: 0, z: 5 * s, y: 3.6, w: 2, d: 2, c: 0xfdd835, h: 1.2 }, { x: 0, z: 5 * s, y: 10.8, w: 2, d: 2, c: RED, h: 0.4 });
    for (let l = 0; l < 4; l++) P.push({ x: 0, z: 2.5 * s, y: 1.2 + l * 1.2, w: 2, d: 2, c: l % 2 ? 0x90a4ae : 0xcfd8dc, h: 1.2 });
    for (let l = 0; l < 5; l++) P.push({ x: 0, z: 5 * s, y: 4.8 + l * 1.2, w: 2, d: 2, c: l % 2 ? 0x1e88e5 : 0x42a5f5, h: 1.2 });
  }
  P.push({ x: 0, z: -2, y: 6, w: 4, d: 4, c: RED, h: 1.2 }, { x: 0, z: 2, y: 6, w: 4, d: 4, c: RED, h: 1.2 });
  for (let l = 0; l < 3; l++) for (const z of [-3, -1, 1, 3]) P.push({ x: 0, z, y: 7.2 + l * 1.2, w: 4, d: 2, c: l % 2 ? 0xeeeeee : 0x1e88e5, h: 1.2, t: 1 });
  P.push({ x: 0, z: 0, y: 10.8, w: 4, d: 4, c: 0xfdd835, h: 1.2 }, { x: 0, z: 0, y: 12, w: 4, d: 4, c: RED, h: 0.4 }, { x: 0, z: 0, y: 12.4, w: 1, d: 1, c: RED, h: 1.2, t: 3 }, { x: 2.5, z: -1, y: 11.4, w: 1, d: 1, c: 0xfdd835, h: 0.6, t: 3 }, { x: 2.5, z: 1, y: 11.4, w: 1, d: 1, c: 0xfdd835, h: 0.6, t: 3 });
  return P;
}

function planeRecipe() {
  const P = [];
  for (let i = 0; i < 8; i++) P.push({ x: -7 + i * 2, z: 0, y: 1.2, w: 2, d: 2, c: 0xeeeeee, h: 1.2, t: 1 });
  for (let i = 0; i < 6; i++) P.push({ x: -5 + i * 2, z: 0, y: 2.4, w: 2, d: 2, c: i % 2 ? 0x81d4fa : 0xeeeeee, h: 1.2, t: i % 2 ? 2 : 1 });
  P.push({ x: 9, z: 0, y: 1.2, w: 2, d: 2, c: RED, h: 1.2 }, { x: 7, z: 0, y: 2.4, w: 2, d: 2, c: 0x81d4fa, h: 1.2, t: 2 }, { x: 10.4, z: 0, y: 1.1, w: 1, d: 5, c: 0x212121, h: 0.4, sp: 'x' }, { x: 10.4, z: 0, y: 1.4, w: 1, d: 1, c: 0xfdd835, h: 0.8 });
  for (const s of [-1, 1]) P.push({ x: -1, z: 3.5 * s, y: 1.6, w: 6, d: 5, c: RED, h: 0.4 }, { x: -3, z: 7 * s, y: 1.6, w: 2, d: 2, c: 0xfdd835, h: 0.4, t: 3 }, { x: 0, z: 4 * s, y: 0.4, w: 2, d: 2, c: 0x9e9e9e, h: 1.2, t: 3 }, { x: -7, z: 2.5 * s, y: 2.4, w: 2, d: 3, c: RED, h: 0.4 });
  for (let l = 0; l < 3; l++) P.push({ x: -7, z: 0, y: 2.4 + l * 1.2, w: 2, d: 1, c: RED, h: 1.2 });
  for (const [x, z] of [[5, 0], [-2, 1.6], [-2, -1.6]]) P.push({ x, z, y: 0, w: 1, d: 1, c: 0x424242, h: 1.2 });
  return P;
}

function heliRecipe() {
  const P = [];
  for (const s of [-1, 1]) P.push({ x: 0, z: 2.5 * s, y: 0, w: 8, d: 1, c: 0x424242, h: 0.4 }, { x: 2, z: 2.5 * s, y: 0.4, w: 1, d: 1, c: 0x757575, h: 1.2 }, { x: -2, z: 2.5 * s, y: 0.4, w: 1, d: 1, c: 0x757575, h: 1.2 });
  for (const x of [-1, 1]) for (const z of [-1, 1]) P.push({ x, z, y: 1.6, w: 2, d: 2, c: RED, h: 1.2, t: 1 }, { x, z, y: 2.8, w: 2, d: 2, c: x > 0 ? 0x81d4fa : RED, h: 1.2, t: x > 0 ? 2 : 1 });
  P.push({ x: 0, z: 0, y: 4, w: 4, d: 4, c: RED, h: 0.4, t: 1 }, { x: 0, z: 0, y: 4.4, w: 1, d: 1, c: 0x757575, h: 1.2 }, { x: -9.5, z: 0, y: 4, w: 1, d: 1, c: RED, h: 1.2, t: 1 }, { x: 0, z: 0, y: 5.6, w: 1, d: 10, c: 0x212121, h: 0.3, sp: 'y' }, { x: 0, z: 0, y: 5.9, w: 10, d: 1, c: 0x212121, h: 0.3, sp: 'y' });
  for (let i = 0; i < 4; i++) P.push({ x: -3 - i * 2, z: 0, y: 2.8, w: 2, d: 1, c: RED, h: 1.2, t: 1 });
  return P;
}

function dragonRecipe() {
  const P = [], G = 0x43a047;
  for (const x of [-4, 3]) for (const z of [-0.5, 0.5]) P.push({ x, z, y: 0, w: 1, d: 1, c: 0x2e7d32, h: 1.2 });
  for (let i = 0; i < 5; i++) P.push({ x: -5 + i * 2, z: 0, y: 1.2, w: 2, d: 2, c: G, h: 1.2, t: 1 }, { x: -5 + i * 2, z: 0, y: 2.4, w: 1, d: 1, c: RED, h: 0.8 });
  P.push({ x: 5, z: 0, y: 1.2, w: 2, d: 2, c: G, h: 1.2, t: 1 }, { x: 6, z: 0, y: 2.4, w: 2, d: 2, c: G, h: 1.2, t: 1 }, { x: 7, z: 0, y: 3.6, w: 2, d: 2, c: G, h: 1.2, t: 1 }, { x: 9.5, z: 0, y: 3.6, w: 3, d: 2, c: G, h: 1.2, t: 1 }, { x: 8.5, z: -0.5, y: 4.8, w: 1, d: 1, c: RED, h: 1.2 }, { x: 8.5, z: 0.5, y: 4.8, w: 1, d: 1, c: RED, h: 1.2 }, { x: 10.5, z: -0.5, y: 4.8, w: 1, d: 1, c: 0xfdd835, h: 0.6, t: 3 }, { x: 10.5, z: 0.5, y: 4.8, w: 1, d: 1, c: 0xfdd835, h: 0.6, t: 3 }, { x: 11.5, z: 0, y: 3.6, w: 1, d: 1, c: 0xff9800, h: 1.2, t: 3 }, { x: -7, z: 0, y: 1.2, w: 2, d: 2, c: G, h: 1.2, t: 1 }, { x: -9, z: 0, y: 1.2, w: 2, d: 1, c: G, h: 0.8, t: 1 }, { x: -10.5, z: 0, y: 1.2, w: 1, d: 1, c: RED, h: 0.6 });
  for (const s of [-1, 1]) P.push({ x: -1, z: 3 * s, y: 2.4, w: 5, d: 4, c: RED, h: 0.4 }, { x: -2, z: 6 * s, y: 2.4, w: 3, d: 2, c: 0xff7043, h: 0.4 });
  return P;
}

function pirateRecipe() {
  const P = [];
  for (let i = 0; i < 6; i++) for (const z of [-1, 1]) P.push({ x: -5 + i * 2, z, y: 0, w: 2, d: 2, c: 0x6d4c41, h: 1.2, t: 1 }, { x: -5 + i * 2, z, y: 1.2, w: 2, d: 2, c: 0x8d6e63, h: 1.2, t: 1 }, { x: -5 + i * 2, z, y: 2.4, w: 2, d: 2, c: 0xffcc80, h: 0.4 });
  P.push({ x: 7, z: 0, y: 1.2, w: 2, d: 2, c: 0x8d6e63, h: 1.2 }, { x: 8.5, z: 0, y: 2.4, w: 1, d: 1, c: RED, h: 1.2 });
  for (let l = 0; l < 6; l++) P.push({ x: 0, z: 0, y: 2.8 + l * 1.2, w: 1, d: 1, c: 0x5d4037, h: 1.2 });
  for (const x of [-3, 3]) for (const z of [-1.5, 1.5]) P.push({ x, z, y: 2.8, w: 1, d: 1, c: 0x212121, h: 0.8 });
  for (const y of [4.6, 6.6, 8.6]) P.push({ x: 0, z: 0, y, fl: 1, c: 0xffffff });
  P.push({ x: 0, z: 0, y: 10.2, fl: 1, c: 0x212121 });
  return P;
}

function trainRecipe() {
  const P = [{ x: 0, z: 0, y: 0.8, w: 12, d: 4, c: 0x212121, h: 0.4 }];
  for (const x of [-4, 0, 4]) for (const z of [-2.6, 2.6]) P.push({ x, z, y: 0.9, wh: 1 });
  for (const x of [-1, 1, 3, 5]) for (const z of [-1, 1]) P.push({ x, z, y: 1.2, w: 2, d: 2, c: 0x1b5e20, h: 1.2, t: 1 }, { x, z, y: 2.4, w: 2, d: 2, c: 0x2e7d32, h: 1.2, t: 1 });
  P.push({ x: 5, z: 0, y: 3.6, w: 1, d: 1, c: 0x212121, h: 1.6 }, { x: 5, z: 0, y: 5.2, w: 2, d: 2, c: 0x212121, h: 0.4 }, { x: 1, z: 0, y: 3.6, w: 2, d: 2, c: 0xfdd835, h: 0.8 }, { x: 6.5, z: 0, y: 2.4, w: 1, d: 1, c: 0xfdd835, h: 0.8, t: 3 }, { x: 7.5, z: 0, y: 0.4, w: 2, d: 4, c: RED, h: 0.8 }, { x: -4, z: 0, y: 4.8, w: 6, d: 6, c: 0x37474f, h: 0.4 });
  for (const x of [-3, -5]) for (const z of [-1, 1]) for (let l = 0; l < 3; l++) P.push({ x, z, y: 1.2 + l * 1.2, w: 2, d: 2, c: l === 1 ? 0x81d4fa : RED, h: 1.2, t: l === 1 ? 2 : 1 });
  return P;
}

function lightRecipe() {
  const P = [];
  for (let l = 0; l < 14; l++) {
    const w = l < 5 ? 8 : l < 10 ? 6 : 4;
    P.push({ x: 0, z: 0, y: l * 1.2, w, d: w, k: 'round', c: l % 2 ? 0xeeeeee : RED, h: 1.2, n: l < 13 ? 1 : 0, t: 1 });
  }
  P.push({ x: 0, z: 0, y: 16.8, w: 8, d: 8, k: 'round', c: 0x424242, h: 0.4 }, { x: 0, z: 0, y: 17.2, w: 4, d: 4, k: 'round', c: 0x81d4fa, h: 2.4, t: 2 }, { x: 0, z: 0, y: 17.6, w: 2, d: 2, k: 'round', c: 0xfff176, h: 1.6, t: 3 }, { x: 0, z: 0, y: 19.6, w: 5, d: 5, k: 'round', c: RED, h: 0.6 }, { x: 0, z: 0, y: 20.2, w: 3, d: 3, k: 'round', c: RED, h: 0.6 }, { x: 0, z: 0, y: 20.8, w: 1, d: 1, c: 0x9e9e9e, h: 1.2 }, { x: 0, z: 0, y: 22, fl: 1, c: 0xfdd835 }, { x: 0, z: 4.3, y: 0, w: 2, d: 1, k: 'arch', c: 0x5d4037, h: 2.4 });
  for (let i = 0; i < 8; i++) { const a = i * 0.785; P.push({ x: Math.cos(a) * 6.5, z: Math.sin(a) * 6.5, y: 0, w: 2, d: 2, c: 0x757575, h: 0.8 + (i % 3) * 0.4 }); }
  return P;
}

function rocketRecipe() {
  const P = [];
  for (let l = 0; l < 10; l++) P.push({ x: 0, z: 0, y: 2.4 + l * 1.2, w: 6, d: 6, k: 'round', c: l % 4 === 2 ? RED : 0xeeeeee, h: 1.2, n: 1, t: 1 });
  [5, 4, 3, 2, 1].forEach((w, i) => P.push({ x: 0, z: 0, y: 14.4 + i * 1.2, w, d: w, k: 'round', c: RED, h: 1.2 }));
  P.push({ x: 0, z: 3.1, y: 9.6, w: 2, d: 1, c: 0x81d4fa, h: 1.2, t: 2 }, { x: 0, z: -3.1, y: 9.6, w: 2, d: 1, c: 0x81d4fa, h: 1.2, t: 2 }, { x: 4.2, z: 0, y: 2.4, w: 3, d: 1, c: RED, h: 2.4 }, { x: -4.2, z: 0, y: 2.4, w: 3, d: 1, c: RED, h: 2.4 }, { x: 0, z: 4.2, y: 2.4, w: 1, d: 3, c: RED, h: 2.4 }, { x: 0, z: -4.2, y: 2.4, w: 1, d: 3, c: RED, h: 2.4 });
  for (const [x, z] of [[2.2, 2.2], [-2.2, 2.2], [2.2, -2.2], [-2.2, -2.2]]) P.push({ x, z, y: 0, w: 2, d: 2, k: 'round', c: 0x9e9e9e, h: 2.4, t: 3 });
  return P;
}

// NEW #16: Orbital Brick Space Station!
function stationRecipe() {
  const P = [];
  // Central docking core
  for (let l = 0; l < 6; l++) {
    P.push({ x: 0, z: 0, y: 4.0 + l * 1.2, w: 4, d: 4, k: 'round', c: l === 2 ? 0x00e5ff : (l % 2 ? 0xeceff1 : 0x90a4ae), h: 1.2, t: l === 2 ? 3 : 1 });
  }
  // Cupola dome + antenna
  P.push({ x: 0, z: 0, y: 11.2, w: 3, d: 3, k: 'round', c: 0x81d4fa, h: 1.2, t: 2 });
  P.push({ x: 0, z: 0, y: 12.4, w: 1, d: 1, c: 0xfdd835, h: 2.6, t: 3 });
  // Cross truss arms
  for (const i of [-8, -6, -4, -2, 2, 4, 6, 8]) {
    P.push({ x: i, z: 0, y: 6.4, w: 2, d: 2, c: 0xcfd8dc, h: 1.2, t: 1 });
    P.push({ x: 0, z: i, y: 6.4, w: 2, d: 2, c: 0xeeeeee, h: 1.2, t: 1 });
  }
  // Giant glowing solar wing arrays!
  for (const s of [-1, 1]) {
    for (const x of [-8, -6, 6, 8]) {
      P.push({ x, z: 3 * s, y: 6.8, w: 2, d: 4, c: 0x1565c0, h: 0.35, t: 2 });
      P.push({ x, z: 7 * s, y: 6.8, w: 2, d: 4, c: 0x1e88e5, h: 0.35, t: 2 });
    }
    // Airlock modules on Z axis
    P.push({ x: 0, z: 10 * s, y: 5.8, w: 3, d: 2, c: 0xff9800, h: 2.2, t: 1 });
    P.push({ x: 0, z: 11.6 * s, y: 6.4, w: 1.4, d: 1.2, c: 0x00e5ff, h: 1.2, t: 3 });
  }
  // Rotating energy ring!
  P.push({ x: 0, z: 0, y: 8.8, w: 9, d: 1, c: 0xfdd835, h: 0.4, sp: 'y', t: 3 });
  P.push({ x: 0, z: 0, y: 8.8, w: 1, d: 9, c: 0xfdd835, h: 0.4, sp: 'y', t: 3 });
  return P;
}

function castleRecipe() {
  const P = [];
  for (let l = 0; l < 4; l++) {
    const c = l % 2 ? 0xeeeeee : 0xbdbdbd, y = l * 1.2;
    for (const x of [-6, -2, 2, 6]) P.push({ x, z: -5, y, w: 4, d: 2, c, h: 1.2, t: 1 });
    for (const x of [-7, -5, -3, 3, 5, 7]) P.push({ x, z: 5, y, w: 2, d: 2, c, h: 1.2, t: 1 });
    for (const x of [-7, 7]) for (const z of [-2, 2]) P.push({ x, z, y, w: 2, d: 4, c, h: 1.2, t: 1 });
  }
  P.push({ x: 0, z: 5, y: 0, w: 4, d: 1, c: 0x5d4037, h: 3.6 }, { x: -1, z: 5, y: 3.6, w: 2, d: 2, c: 0x9e9e9e, h: 1.2, t: 1 }, { x: 1, z: 5, y: 3.6, w: 2, d: 2, c: 0x9e9e9e, h: 1.2, t: 1 });
  for (const [x, z] of [[-8, -6], [8, -6], [-8, 6], [8, 6]]) {
    for (let l = 0; l < 7; l++) P.push({ x, z, y: l * 1.2, w: 3, d: 3, c: l % 2 ? 0xeeeeee : RED, h: 1.2 });
    P.push({ x, z, y: 8.4, w: 3, d: 3, c: 0x1e88e5, h: 0.6 }, { x, z, y: 9, w: 2, d: 2, c: 0x1565c0, h: 0.6 }, { x, z, y: 9.6, w: 1, d: 1, c: 0x9e9e9e, h: 1.2 }, { x, z, y: 10.8, w: 1, d: 1, c: 0x9e9e9e, h: 1.2 }, { x, z, y: 11, fl: 1, c: 0xfdd835 });
  }
  for (let l = 0; l < 6; l++) P.push({ x: 0, z: 0, y: l * 1.2, w: 6, d: 6, c: l % 2 ? 0xeeeeee : 0xbdbdbd, h: 1.2, t: 1 });
  P.push({ x: 0, z: 0, y: 7.2, w: 6, d: 6, c: 0x1e88e5, h: 0.6 }, { x: 0, z: 0, y: 7.8, w: 4, d: 4, c: 0x1565c0, h: 0.6 }, { x: 0, z: 0, y: 8.4, w: 1, d: 1, c: 0x9e9e9e, h: 1.2 }, { x: 0, z: 0, y: 9.6, w: 1, d: 1, c: 0x9e9e9e, h: 1.2 }, { x: 0, z: 0, y: 10.2, fl: 1, c: RED });
  return P;
}

function grandRecipe() {
  const P = [], W = 0xcfd8dc, St = 0x90a4ae, R = 0xc62828;
  const cn = (x, z) => Math.abs(x) >= 16 && Math.abs(z) >= 16;
  const K2 = [-16, -4, 4, 16];
  for (let l = 0; l < 9; l++) ring(P, 20, l * 1.2, l % 2 ? W : St, (x, z, n) => cn(x, z) || (z > 18 && Math.abs(x) < 4 && l < 4) ? null : l === 4 && n % 4 === 0 ? { c: 0x263238, t: 0 } : { t: 1, n: l === 8 ? 0 : 1 }, 0, 0, K2);
  ring(P, 20, 10.8, W, (x, z, n) => { if (n % 2 || cn(x, z)) return null; return Math.abs(x) > Math.abs(z) ? { w: 0.6, x: x + (x > 0 ? 0.7 : -0.7), n: 1, t: 1 } : { d: 0.6, z: z + (z > 0 ? 0.7 : -0.7), n: 1, t: 1 }; }, 0, 0, K2, 2);
  for (const [ox, oz] of [[-20, -20], [20, -20], [-20, 20], [20, 20]]) {
    for (let l = 0; l < 14; l++) ring(P, 4, l * 1.2, l % 2 ? W : St, (x, z, n) => l % 5 === 3 && n % 2 === 0 ? { c: 0x81d4fa, t: 2 } : { t: 1, n: l === 13 ? 0 : 1 }, ox, oz);
    ring(P, 5, 16.8, R, () => ({ n: 0 }), ox, oz);
    fill(P, 4, 18, R, 1.2, ox, oz);
    fill(P, 2, 19.2, 0xb71c1c, 1.2, ox, oz);
    P.push({ x: ox, z: oz, y: 20.4, w: 1, d: 1, c: 0x9e9e9e, h: 1.2 }, { x: ox, z: oz, y: 21.6, w: 1, d: 1, c: 0x9e9e9e, h: 1.2 }, { x: ox, z: oz, y: 22.8, fl: 1, c: 0xfdd835 });
  }
  for (let l = 0; l < 11; l++) ring(P, 8, l * 1.2, l % 2 ? W : St, (x, z, n) => z > 6 && Math.abs(x) < 2 && l < 3 ? null : l % 4 === 2 && n % 2 === 0 ? { c: 0x81d4fa, t: 2 } : { t: 1, n: l === 10 ? 0 : 1 }, 0, 0, [-2, 2]);
  [8, 6, 4, 2].forEach((hs, i) => fill(P, hs, 13.2 + i * 1.2, i % 2 ? R : 0xb71c1c, 1.2));
  P.push({ x: 0, z: 0, y: 18, w: 1, d: 1, c: 0x9e9e9e, h: 1.2 }, { x: 0, z: 0, y: 19.2, w: 1, d: 1, c: 0x9e9e9e, h: 1.2 }, { x: 0, z: 0, y: 20.4, fl: 1, c: RED });
  for (const x of [-3, -1, 1, 3]) { P.push({ x, z: 19, y: 3.6, w: 2, d: 1, c: 0x3e2723, h: 1.2, n: 0 }); for (const z of [21, 23, 25, 27]) P.push({ x, z, y: 0, w: 2, d: 2, c: 0x8d6e63, h: 0.4 }); }
  for (const x of [-6, 6]) P.push({ x, z: 20.5, y: 2.4, w: 1, d: 1, c: 0xff9800, h: 0.8, t: 3 });
  stairs(P, -5, -4.5, 1, 0, 10, 0.6, 3, 1);
  P.push({ x: 0, z: 1.5, y: 5.6, w: 12, d: 9, c: 0xbcaaa4, h: 0.4, n: 1 });
  stairs(P, -16.5, -10.8, 0, 1, 18, 0.6, 3, 1.2);
  for (let l = 0; l < 2; l++) ring(P, 2, l * 1.2, 0x9e9e9e, () => ({ n: l ? 0 : 1 }), 12, 12);
  return P;
}

function towerRecipe() {
  const P = [];
  let y = 0;
  [[16, 0xb0bec5], [14, 0xa1b0b8], [12, 0x90a4ae], [10, 0x78909c], [8, 0x607d8b], [6, 0x546e7a]].forEach(([hs, c], s) => {
    for (let l = 0; l < 8; l++) {
      const tp = l === 7;
      ring(P, hs, y, c, (x, z, n) => s === 0 && l < 3 && z > hs - 3 && Math.abs(x) < 2 ? null : l % 2 && n % 2 === 0 ? { c: 0x81d4fa, t: 2 } : { t: 1, n: tp ? 0 : 1 }, 0, 0, [-2, 2]);
      y += 1.2;
    }
  });
  fill(P, 3, y, 0x455a64); y += 1.2;
  fill(P, 2, y, 0x37474f); y += 1.2;
  fill(P, 1, y, 0xb71c1c); y += 1.2;
  for (let l = 0; l < 10; l++) P.push({ x: 0, z: 0, y: y + l * 1.2, w: 1, d: 1, c: l % 2 ? 0xeeeeee : RED, h: 1.2 });
  P.push({ x: 0, z: -7, y: 4.4, w: 28, d: 14, c: 0xbcaaa4, h: 0.4, n: 1 });
  stairs(P, -12.5, 12, 0, -1, 8, 0.6, 3, 1.5);
  for (const px of [-4, 4]) for (let l = 0; l < 3; l++) segs(-14, 0, l, [-7, -5]).forEach(([a, L]) => { if (a >= -7 && a + L <= -5) return; P.push({ x: px, z: a + L / 2, y: 4.8 + l * 1.2, w: 2, d: L, c: 0xeeeeee, h: 1.2, n: l < 2 ? 1 : 0, t: 1 }); });
  for (const [x, z] of [[-8, -4], [8, -4], [-8, -10], [8, -10]]) P.push({ x, z, y: 0, w: 2, d: 2, k: 'round', c: 0xffc107, h: 4.4 });
  P.push({ x: 0, z: 0, y: y + 12, w: 1, d: 1, c: 0xff1744, h: 0.8, t: 3 });
  return P;
}

function crownRecipe() {
  const P = [], G = 0xffc107;
  for (let l = 0; l < 3; l++) ring(P, 8, l * 1.2, l === 1 ? 0xffb300 : G, () => ({ t: 1, n: l === 2 ? 0 : 1 }));
  [[-7, -7], [0, -7], [7, -7], [-7, 0], [7, 0], [-7, 7], [0, 7], [7, 7]].forEach(([x, z], i) => {
    for (let l = 3; l < 7; l++) P.push({ x, z, y: l * 1.2, w: 2, d: 2, c: G, h: 1.2, n: l < 6 ? 1 : 0, t: 1 });
    P.push({ x, z, y: 8.4, w: 2, d: 2, k: 'round', c: [RED, 0x1e88e5, 0x43a047, 0xfdd835, 0xab47bc, 0x00e5ff, 0xff7043, 0xffffff][i], h: 1.8, t: 3 });
  });
  return P;
}

export const RECIPES = {
  eiffel: eiffelRecipe, greatwall: greatWallRecipe, man: manRecipe, building: buildingRecipe, taj: tajRecipe,
  colosseum: colosseumRecipe, liberty: libertyRecipe, bigben: bigBenRecipe, pagoda: pagodaRecipe, towerbridge: towerBridgeRecipe,
  titanic: titanicRecipe, ferris: ferrisRecipe, pyramid: pyramidRecipe, villa: villaRecipe, parthenon: parthenonRecipe,
  trex: trexRecipe, coaster: coasterRecipe, saturnv: saturnVRecipe, venice: veniceRecipe, freighter: freighterRecipe,
  car: carRecipe, castle: castleRecipe, ship: shipRecipe, robot: robotRecipe,
  plane: planeRecipe, heli: heliRecipe, dragon: dragonRecipe, pirate: pirateRecipe,
  train: trainRecipe, grand: grandRecipe, tower: towerRecipe, metro: () => [],
  lighthouse: lightRecipe, rocket: rocketRecipe, station: stationRecipe, crown: crownRecipe
};

export function buildMegaGroup(modelId, scale = 1) {
  const fn = RECIPES[modelId];
  if (!fn || modelId === 'metro') return new THREE.Group();
  const grp = new THREE.Group();
  fn().forEach(p => {
    const g = p.wh ? wheel() : p.fl ? flag(p.c) : brick(p.w, p.d, p.c, p.h, p.n, p.k);
    if (p.t > 1) {
      g.traverse(o => {
        if (o.isMesh) {
          o.material = o.material.clone();
          if (p.t === 2) { o.material.transparent = true; o.material.opacity = 0.62; }
          else { o.material.emissive.setHex(0xffcc00); o.material.emissiveIntensity = 0.55; }
        }
      });
    }
    g.position.set(p.x, p.y, p.z);
    g.rotation.set(p.rx || 0, p.ry || 0, p.rz || 0);
    grp.add(g);
  });
  grp.scale.setScalar(scale);
  return grp;
}

export function buildMegaStage(scene) {
  plate(24, 16, 0x546e7a, -70, 0, 0, scene);
  // Dedicated Studio Showroom Stage (92x92) with glowing turntable ring & dramatic lights!
  plate(92, 92, 0x263238, -125, 0, -125, scene);
  const ringGeo = new THREE.TorusGeometry(35, 0.45, 10, 64);
  const ringMesh = new THREE.Mesh(ringGeo, new THREE.MeshBasicMaterial({ color: 0xfdd835, transparent: true, opacity: 0.6 }));
  ringMesh.rotation.x = Math.PI / 2;
  ringMesh.position.set(-125, 0.25, -125);
  scene.add(ringMesh);
  const outerRing = new THREE.Mesh(new THREE.TorusGeometry(42, 0.25, 8, 64), new THREE.MeshBasicMaterial({ color: 0x00e5ff, transparent: true, opacity: 0.35 }));
  outerRing.rotation.x = Math.PI / 2;
  outerRing.position.set(-125, 0.25, -125);
  scene.add(outerRing);
  // Soft studio rim & fill spotlights for crisp flagship showcase (decay=0 for wide stage coverage in Three r188)
  const rimLight = new THREE.PointLight(0x80d8ff, 0.95, 180, 0);
  rimLight.position.set(-165, 42, -165);
  const warmKey = new THREE.PointLight(0xffe0b2, 0.85, 180, 0);
  warmKey.position.set(-85, 36, -90);
  scene.add(rimLight, warmKey);

  const mg = new THREE.Group();
  mg.position.set(-70, 0, 0);
  scene.add(mg);
  ctx.mg = mg;
}

// Optimized & leak-free Mega Metropolis builder with dynamic parkSpawn!
function metroBuild(anim) {
  const G = S.lo ? 9 : 14;
  const sp = 16;
  const off = -((G - 1) * sp) / 2;
  const pal = [0xe53935, 0x1e88e5, 0xfdd835, 0x43a047, 0xff9800, 0xeceff1, 0x8e24aa, 0x00acc1];
  const Bd = [];
  const pk = [];
  MET.boxes = [];

  for (let i = 0; i < G; i++) {
    for (let j = 0; j < G; j++) {
      const cx = off + i * sp;
      const cz = off + j * sp;
      if (i % 7 === 3 && j % 7 === 3) { pk.push([cx, cz]); continue; }
      const d = Math.hypot(i - (G - 1) / 2, j - (G - 1) / 2);
      const hs = 5 + ((i * 5 + j * 3) % 3);
      const H = Math.round(25 + ((i * 37 + j * 91) % 27) + Math.max(0, 20 - d * 3.2) * 2);
      Bd.push({ cx, cz, hs, H, c: pal[(i * 3 + j * 5) % 8] });
      MET.boxes.push([cx - hs, cx + hs, cz - hs, cz + hs, 0, H * 1.2]);
    }
  }
  MET.parkSpawn = pk.length ? pk[0] : [0, 0];

  const MH = Math.max(...Bd.map(b => b.H));
  const lg = c => [((c >> 16) & 255) / 255, ((c >> 8) & 255) / 255, (c & 255) / 255];
  const GL = lg(0x81d4fa);
  const bArr = [], gArr = [], sArr = [];
  const c1 = [], c2 = [], c3 = [];

  for (let l = 0; l < MH; l++) {
    for (const b of Bd) {
      if (l >= b.H) continue;
      const y = l * 1.2 + 0.6;
      const top = l === b.H - 1;
      const pcs = [];
      segs(-b.hs, b.hs, l, []).forEach(([a, L]) => { for (const s of [-1, 1]) pcs.push([b.cx + a + L / 2, b.cz + s * (b.hs - 1), L, 2]); });
      segs(-b.hs + 2, b.hs - 2, l + 1, []).forEach(([a, L]) => { for (const s of [-1, 1]) pcs.push([b.cx + s * (b.hs - 1), b.cz + a + L / 2, 2, L]); });
      pcs.forEach(([x, z, w, d], q) => {
        if (l % 4 === 2 && l > 2 && q % 2 === 0) {
          gArr.push([x, y, z, w - 0.04, 1.2, d - 0.04, GL]);
        } else {
          const co = lg(shade(b.c, (x * 7 + z * 13 + l * 5) | 0));
          bArr.push([x, y, z, w - 0.04, 1.2, d - 0.04, co]);
          if (top) {
            for (let a = 0; a < w; a++) for (let e = 0; e < d; e++) {
              sArr.push([x - (w - 1) / 2 + a, y + 0.7, z - (d - 1) / 2 + e, co]);
            }
          }
        }
      });
    }
    c1[l] = bArr.length;
    c2[l] = gArr.length;
    c3[l] = sArr.length;
  }

  const dm = new THREE.Object3D();
  const tmpC = new THREE.Color();
  const mkBox = (arr, mtl) => {
    const im = new THREE.InstancedMesh(box(1, 1, 1), mtl, arr.length);
    arr.forEach(([x, y, z, sx, sy, sz, col], i) => {
      dm.position.set(x, y, z); dm.scale.set(sx, sy, sz); dm.rotation.set(0, 0, 0); dm.updateMatrix();
      im.setMatrixAt(i, dm.matrix);
      im.setColorAt(i, tmpC.setRGB(col[0], col[1], col[2], THREE.SRGBColorSpace));
    });
    im.frustumCulled = false;
    ctx.mg.add(im);
    return im;
  };
  const studGeo = new THREE.CylinderGeometry(0.3, 0.3, 0.2, 8);
  const stIm = new THREE.InstancedMesh(studGeo, new THREE.MeshStandardMaterial({ roughness: 0.45 }), sArr.length);
  sArr.forEach(([x, y, z, col], i) => {
    dm.position.set(x, y, z); dm.scale.set(1, 1, 1); dm.rotation.set(0, 0, 0); dm.updateMatrix();
    stIm.setMatrixAt(i, dm.matrix);
    stIm.setColorAt(i, tmpC.setRGB(col[0], col[1], col[2], THREE.SRGBColorSpace));
  });
  stIm.frustumCulled = false;
  ctx.mg.add(stIm);

  MET.bd = mkBox(bArr, new THREE.MeshStandardMaterial({ roughness: 0.48 }));
  MET.gl = mkBox(gArr, new THREE.MeshStandardMaterial({ roughness: 0.1, transparent: true, opacity: 0.55, depthWrite: false }));
  MET.st = stIm;
  MET.c1 = c1; MET.c2 = c2; MET.c3 = c3; MET.H = MH; MET.n = bArr.length + gArr.length; MET.st_n = sArr.length;
  if (anim) { MET.bd.count = 0; MET.gl.count = 0; MET.st.count = 0; }
  bx(G * sp + 10, 0.5, G * sp + 10, 0x37474f, 0, -0.25, 0, ctx.mg);
  pk.forEach(([x, z]) => [[-3, -3], [3, 3], [-3, 3], [3, -3], [0, 0]].forEach(([a, b]) => at(brick(3, 3, 0x2e7d32, 2.4, false, 'round'), x + a, 0, z + b, ctx.mg)));
}

export function assemble(anim, modelId = null) {
  if (modelId) ctx.kind = modelId;
  const kind = ctx.kind;
  disposeGroup(ctx.mg);
  exploded = false;
  stp = -1;

  const recipeFn = RECIPES[kind] || carRecipe;
  parts = recipeFn().map(p => {
    const g = p.wh ? wheel() : p.fl ? flag(p.c) : brick(p.w, p.d, p.c, p.h, p.n, p.k);
    if (p.t > 1) {
      g.traverse(o => {
        if (o.isMesh) {
          o.material = o.material.clone();
          if (p.t === 2) { o.material.transparent = true; o.material.opacity = 0.62; }
          else { o.material.emissive.setHex(0xffcc00); o.material.emissiveIntensity = 0.65; }
        }
      });
    }
    p.g = g;
    p.baseRot = [p.rx || 0, p.ry || 0, p.rz || 0];
    g.position.set(p.x, p.y, p.z);
    g.rotation.set(p.baseRot[0], p.baseRot[1], p.baseRot[2]);
    ctx.mg.add(g);
    return p;
  }).sort((a, b) => a.y - b.y || a.x - b.x);

  parts.forEach((p, i) => {
    p.tp = p.g.position.clone();
    p.at = i * Math.min(0.14, 9 / Math.max(1, parts.length));
    p.s = 0;
    p.r = [Math.random() * 6, Math.random() * 6, Math.random() * 6];
    p.st = new THREE.Vector3(p.tp.x + (Math.random() - 0.5) * 30, p.tp.y + 14 + Math.random() * 12, p.tp.z + (Math.random() - 0.5) * 30);
    if (anim) { p.g.position.copy(p.st); p.g.visible = false; }
  });

  ctx.mg.rotation.set(0, 0, 0);
  const mt = kind === 'metro';
  const bg = !!BIGK[kind];
  const px = mt ? 330 : bg ? -125 : -70;
  const pz = mt ? 0 : bg ? -125 : 0;
  const ty = mt ? 26 :
    kind === 'tower' ? 30 :
    kind === 'eiffel' || kind === 'saturnv' ? 22 :
    kind === 'liberty' ? 20 :
    kind === 'bigben' ? 18 :
    kind === 'ferris' ? 16 :
    kind === 'building' || kind === 'man' || kind === 'pagoda' ? 15 :
    kind === 'taj' || kind === 'villa' || kind === 'towerbridge' ? 11 :
    kind === 'trex' || kind === 'coaster' || kind === 'freighter' || kind === 'grand' ? 10 :
    kind === 'colosseum' || kind === 'parthenon' || kind === 'venice' || kind === 'greatwall' || kind === 'pyramid' ? 8 :
    kind === 'titanic' ? 9 : 4;
  ctx.mg.position.set(px, 0, pz);
  cam.tT.set(px, ty, pz);
  if (mt) metroBuild(anim);
  else MET.boxes = [];

  nbf = 0;
  built = !anim;
  asm = anim ? { t: 0 } : null;
  lastP = -1;
  ctx.auto = 1;
  cam.tr = trFor(kind);
  if (anim) {
    cam.ph = 0.95;
    const c = $('#cine');
    c.textContent = 'BUILDING ' + (KN[kind] || kind).toUpperCase();
    c.hidden = false;
    setTimeout(() => { c.hidden = true; }, 2500);
  }
  ctx.bar();
}

export function skipAssembly() {
  if (!asm) return;
  if (ctx.kind === 'metro') {
    MET.bd.count = MET.c1[MET.H - 1];
    MET.gl.count = MET.c2[MET.H - 1];
    MET.st.count = MET.c3[MET.H - 1];
  } else {
    parts.forEach(p => {
      p.g.visible = true;
      p.g.position.copy(p.tp);
      p.g.rotation.set(p.baseRot[0], p.baseRot[1], p.baseRot[2]);
      p.s = 1;
    });
  }
  completeAssembly();
}

function completeAssembly() {
  const kind = ctx.kind;
  asm = null;
  built = true;
  S.mega = 1;
  S.done.mega = 1;
  S.kind = kind;
  const isMetro = kind === 'metro';
  S.score += isMetro ? 500 : 200;
  S.studs += isMetro ? 10 : 5;
  save();
  ctx.hud();
  ctx.bar();
  sfxFanfare();
  fireworks(ctx.mg.position.x, isMetro ? 45 : 8, ctx.mg.position.z, 3);
  ctx.say(`Your ${KN[kind]} is complete! Try Exploded View, Build Guide, Walk Inside, or recolor it.`, 7000);
  if (kind === 'crown' && !S.won) {
    S.won = 1;
    S.score += 1000;
    S.studs += 30;
    save();
    ctx.hud();
    ctx.panel(`
      <h3>👑 The Brick Crown is whole!</h3>
      <p>You restored the Crown and united BRICKVERSE! Brix, Bo, Pip, Rae, Nina, and Max celebrate your masterpiece!</p>
      <p><b>+1000 ★ · +30 🪙</b> — Visit the Trophy Room to see your floating Crown!</p>
      <button class="bt" data-a="close" style="--c:#43a047">Celebrate &amp; continue</button>
    `);
  }
}

export function stepMega(dt, t) {
  if (asm) {
    asm.t += dt;
    if (ctx.kind === 'metro') {
      const f = Math.min(1, asm.t / 12);
      const c = Math.min(MET.H - 1, Math.floor(f * MET.H));
      MET.bd.count = MET.c1[c];
      MET.gl.count = MET.c2[c];
      MET.st.count = MET.c3[c];
      const e = $('#pg');
      if (e) e.textContent = Math.round(f * 100) + '%';
      if (f >= 1) completeAssembly();
      return;
    }
    let n = 0;
    parts.forEach((p, q) => {
      const k = clamp((asm.t - p.at) / 0.8, 0, 1);
      const e = 1 - Math.pow(1 - k, 3);
      p.g.visible = k > 0;
      p.g.position.lerpVectors(p.st, p.tp, e);
      p.g.rotation.set(
        p.baseRot[0] + p.r[0] * (1 - e),
        p.baseRot[1] + p.r[1] * (1 - e),
        p.baseRot[2] + p.r[2] * (1 - e)
      );
      if (k >= 1) {
        n++;
        if (!p.s) {
          p.s = 1;
          if (q % Math.max(1, Math.ceil(parts.length / 40)) === 0) tone(380 + Math.random() * 320, 0.05);
        }
      }
    });
    const pct = Math.round((n / Math.max(1, parts.length)) * 100);
    if (pct !== lastP) {
      lastP = pct;
      const e = $('#pg');
      if (e) e.textContent = pct + '%';
    }
    if (n === parts.length) completeAssembly();
  } else if (built && !exploded && stp < 0) {
    const kind = ctx.kind;
    if (kind === 'robot' || kind === 'dragon') ctx.mg.rotation.y = 0.35 * Math.sin(t * 1.5);
    if (kind === 'pirate') ctx.mg.rotation.z = 0.08 * Math.sin(t * 1.6);
    if (kind === 'ship' || kind === 'plane' || kind === 'heli' || kind === 'rocket' || kind === 'station') {
      ctx.mg.position.y = 0.6 + 0.4 * Math.sin(t * 2);
    }
    parts.forEach(p => {
      if (p.wh) p.g.rotation.z -= dt * 8;
      else if (p.fl) p.g.rotation.y = 0.55 * Math.sin(t * 4 + p.x);
      else if (p.sp) p.g.rotation[p.sp] += dt * (kind === 'station' ? 1.8 : 16);
      else if (p.t === 3) p.g.traverse(o => { if (o.isMesh && o.material.emissiveIntensity !== undefined) o.material.emissiveIntensity = 0.55 + 0.45 * Math.sin(t * 5); });
    });
    // Live Flagship Set Animations!
    if (kind === 'towerbridge') {
      const ang = Math.max(0, Math.sin(t * 0.55) * 0.65);
      parts.forEach(p => {
        if (p.animTag === 'basculeL') {
          p.g.rotation.z = ang;
          p.g.position.set(-7.3 + Math.cos(ang) * 3.6, 3.4 + Math.sin(ang) * 3.6, 0);
        } else if (p.animTag === 'basculeR') {
          p.g.rotation.z = -ang;
          p.g.position.set(7.3 - Math.cos(ang) * 3.6, 3.4 + Math.sin(ang) * 3.6, 0);
        }
      });
    } else if (kind === 'ferris') {
      const spin = t * 0.35;
      parts.forEach(p => {
        if (p.animTag === 'fw') {
          const dx = p.tp.x;
          const dy = p.tp.y - 18.5;
          const cs = Math.cos(spin), sn = Math.sin(spin);
          p.g.position.set(dx * cs - dy * sn, 18.5 + dx * sn + dy * cs, p.tp.z);
          if (p.w > 10) p.g.rotation.z = p.baseRot[2] + spin;
        }
      });
    } else if (kind === 'coaster') {
      parts.forEach(p => {
        if (p.animTag === 'coaster') {
          const a = t * 0.72 - p.idx * 0.19;
          const x = Math.cos(a) * 16.5;
          const z = Math.sin(a) * 10.5 - 1.5;
          const y = 3.9 + (Math.sin(a * 2 + 0.5) * 0.5 + 0.5) * 12.5;
          const na = a + 0.08;
          p.g.position.set(x, y, z);
          p.g.rotation.y = Math.atan2(-(Math.sin(na) * 10.5 - 1.5 - z), Math.cos(na) * 16.5 - x);
        }
      });
    }
  }
}

export function toggleExploded() {
  if (!parts.length) return ctx.say('Exploded view works for part-by-part models.', 3000);
  exploded = !exploded;
  const cx = 0, cy = 4, cz = 0;
  parts.forEach(p => {
    if (!exploded) {
      p.g.position.copy(p.tp);
    } else {
      const dx = p.tp.x - cx, dy = p.tp.y - cy, dz = p.tp.z - cz;
      p.g.position.set(p.tp.x + dx * 0.75, Math.max(0, p.tp.y + Math.max(0, dy) * 0.9 + 1.0), p.tp.z + dz * 0.75);
    }
  });
  tone(exploded ? 560 : 340, 0.1, 'triangle');
  ctx.bar();
}

export function recolorBody(c) {
  parts.forEach(p => {
    if (p.t === 1) p.g.traverse(o => { if (o.isMesh) o.material = mat(c); });
  });
  tone(500, 0.06);
}

export function startBuildGuide() {
  if (!parts.length) return ctx.say('Build guide works for part-by-part models, not the instanced Metropolis.', 4000);
  exploded = false;
  lvls = [...new Set(parts.map(p => p.y))].sort((a, b) => a - b);
  stp = 0;
  showGuideStep();
}

export function stepBuildGuide(delta) {
  if (delta === null) stp = -1;
  else stp = clamp(stp + delta, 0, lvls.length - 1);
  showGuideStep();
}

export function setBuildGuideStep(idx) {
  if (!lvls.length) return;
  stp = clamp(idx | 0, 0, lvls.length - 1);
  showGuideStep();
}

function showGuideStep() {
  const curY = stp >= 0 ? lvls[stp] : -999;
  parts.forEach(p => {
    p.g.visible = stp < 0 || p.y <= curY;
    if (stp >= 0) {
      p.g.position.copy(p.tp);
      p.g.rotation.set(p.baseRot[0], p.baseRot[1], p.baseRot[2]);
    }
  });
  if (stp >= 0) {
    const cn = {};
    parts.filter(p => p.y === curY).forEach(p => {
      const k = p.fl ? 'flag' : p.wh ? 'wheel' : `${p.w}×${p.d}${p.k ? ' ' + p.k : ''}`;
      cn[k] = (cn[k] || 0) + 1;
    });
    ctx.say(`Step ${stp + 1}/${lvls.length}: add ` + Object.entries(cn).slice(0, 6).map(([k, v]) => `${v}× ${k}`).join(', '), 8000);
    tone(500, 0.05);
  }
  ctx.bar();
}

export function walkInMega() {
  const ox = ctx.mg.position.x, oz = ctx.mg.position.z;
  const kind = ctx.kind;
  const boxes = kind === 'metro'
    ? MET.boxes.map(b => [b[0] + ox, b[1] + ox, b[2] + oz, b[3] + oz, b[4], b[5]])
    : parts.filter(p => !p.fl && !p.wh).map(p => [p.x + ox - p.w / 2, p.x + ox + p.w / 2, p.z + oz - p.d / 2, p.z + oz + p.d / 2, p.y, p.y + p.h]);
  const spawnX = ox + (kind === 'metro' ? MET.parkSpawn[0] : kind === 'greatwall' ? 24 : 0);
  const spawnZ = oz + (
    kind === 'metro' ? MET.parkSpawn[1] :
    kind === 'grand' || kind === 'colosseum' || kind === 'pyramid' ? 27 :
    kind === 'tower' ? 19 :
    kind === 'taj' || kind === 'venice' || kind === 'parthenon' ? 24 :
    kind === 'eiffel' || kind === 'liberty' || kind === 'saturnv' || kind === 'ferris' || kind === 'coaster' ? 22 :
    kind === 'building' || kind === 'villa' || kind === 'trex' ? 18 :
    kind === 'man' || kind === 'bigben' || kind === 'pagoda' || kind === 'towerbridge' || kind === 'titanic' || kind === 'freighter' ? 20 : 14
  );
  fpWalkIn(boxes, spawnX, spawnZ);
}

export function enterMega() {
  if (S.mega && !parts.length && !nbf) {
    assemble(false);
    ctx.auto = 0;
  }
  if (!built && !asm) openModelPicker();
  else ctx.say('Inspect, explode, recolor, walk inside, or choose a new model!', 4500);
}

export function openModelPicker() {
  nbf = 1;
  const flagship = MODELS.filter(m => m.flagship).map(m =>
    `<button class="model-card mc-crown" data-a="bm" data-b="${m.id}"><span class="mc-ico">${m.icon}</span><span class="mc-name">${m.name}</span><span class="mc-meta">${m.tag}</span></button>`
  ).join('');
  const classic = MODELS.filter(m => !m.flagship).map(m =>
    `<button class="model-card" data-a="bm" data-b="${m.id}"><span class="mc-ico">${m.icon}</span><span class="mc-name">${m.name}</span><span class="mc-meta">${m.tag}</span></button>`
  ).join('');
  const crownCard = (S.sp || 0) >= 6
    ? `<button class="model-card mc-crown" data-a="bm" data-b="crown"><span class="mc-ico">👑</span><span class="mc-name">BRICK CROWN</span><span class="mc-meta">Story Finale!</span></button>`
    : '';
  ctx.panel(`
    <h3>🏭 Mega Build Workshop</h3>
    <p>Pick one of ${MODELS.length + ((S.sp || 0) >= 6 ? 1 : 0)} pure-brick models to assemble!</p>
    <h4>⭐ 20 Ultra-Flagship LEGO-Style Collector Sets</h4>
    <div class="panel-grid">${crownCard}${flagship}</div>
    <h4>Classic Vehicles, Creatures &amp; Mega Builds</h4>
    <div class="panel-grid">${classic}</div>
    <button class="bt" data-a="close" style="--c:#546e7a">Close</button>
  `, true);
}
