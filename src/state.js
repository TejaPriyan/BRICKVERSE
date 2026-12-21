import * as THREE from 'three';

export const $ = s => document.querySelector(s);
export const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
export const sleep = ms => new Promise(r => setTimeout(r, ms));
export const hx = c => '#' + (c >>> 0).toString(16).padStart(6, '0');
export const lc = h => new THREE.Color(h);
export const shade = (c, k) => {
  const f = [1, 0.92, 0.84][((k % 3) + 3) % 3];
  return ((((c >> 16) & 255) * f) << 16) | ((((c >> 8) & 255) * f) << 8) | ((c & 255) * f);
};

export const NEED = 10;
export const RED = 0xe53935;
export const CL = [RED, 0x1e88e5, 0xfdd835, 0x43a047, 0xff9800];

// Free Build extended color palette (12 glossy ABS colors)
export const FC = [
  0xe53935, // Red
  0x1e88e5, // Blue
  0xfdd835, // Yellow
  0x43a047, // Green
  0xff9800, // Orange
  0xffffff, // White
  0x222222, // Black
  0x8e24aa, // Purple
  0xec407a, // Pink
  0x00acc1, // Cyan
  0x8d6e63, // Brown
  0x90a4ae  // Stone Grey
];

export const DEFAULT_STATE = {
  score: 0,
  bricks: 0,
  studs: 0,
  done: {},
  best: 0,
  mega: 0,
  free: [],
  slots: [null, null, null],
  slotIdx: 0,
  snd: 1,
  mus: 0,
  df: 1,
  tod: 'auto', // 'auto' | 'day' | 'sunset' | 'night'
  weather: 'clear', // 'clear' | 'golden' | 'rain' | 'snow'
  unlockAll: 0,
  vehicle: 'supercar', // 'supercar' | 'kart' | 'monster'
  avatar: { skin: 0xfdd835, shirt: 0x1e88e5, pants: 0x37474f, hat: 0xe53935 },
  museum: [null, null, null, null],
  ghost: null,
  kitsDone: {},
  daily: null,
  stats: { placed: 0, studsEarned: 0, racesWon: 0, fares: 0, playSec: 0 },
  lo: undefined,
  loManual: 0,
  ac: {},
  owned: {},
  upgrades: {},
  sp: 0,
  won: 0,
  jobs: 0,
  ci: 0,
  ct: null,
  bpl: 0,
  bbl: 0,
  scl: 0,
  stkb: 0,
  bs: 0,
  bt: 0,
  th: 0,
  cp: 0,
  kind: 'car',
  bayStuds: {}
};

export const S = { ...DEFAULT_STATE };
try {
  const raw = JSON.parse(localStorage.getItem('bv1') || '{}');
  if (raw && typeof raw === 'object') {
    Object.assign(S, raw);
    if (!S.done || typeof S.done !== 'object') S.done = {};
    if (!S.ac || typeof S.ac !== 'object') S.ac = {};
    if (!S.owned || typeof S.owned !== 'object') S.owned = {};
    if (!S.upgrades || typeof S.upgrades !== 'object') S.upgrades = {};
    if (!S.bayStuds || typeof S.bayStuds !== 'object') S.bayStuds = {};
    if (!Array.isArray(S.free)) S.free = [];
    if (!Array.isArray(S.slots) || S.slots.length !== 3) S.slots = [null, null, null];
    if (!Array.isArray(S.museum) || S.museum.length !== 4) S.museum = [null, null, null, null];
    if (!S.kitsDone || typeof S.kitsDone !== 'object') S.kitsDone = {};
    if (!S.avatar || typeof S.avatar !== 'object') S.avatar = { skin: 0xfdd835, shirt: 0x1e88e5, pants: 0x37474f, hat: 0xe53935 };
    if (!S.stats || typeof S.stats !== 'object') S.stats = { placed: 0, studsEarned: 0, racesWon: 0, fares: 0, playSec: 0 };
    if (!S.weather) S.weather = 'clear';
    if (!S.vehicle) S.vehicle = 'supercar';
    if (S.cp) S.owned['paint_' + S.cp] = 1;
    if (!S.tod) S.tod = 'auto';
  }
} catch (_) {
  // Ignore storage errors
}

if (S.lo === undefined) {
  S.lo = typeof innerWidth !== 'undefined' && innerWidth < 700 ? 1 : 0;
}

export function save() {
  try {
    localStorage.setItem('bv1', JSON.stringify(S));
  } catch (_) {
    // Ignore quota/privacy errors
  }
}

export function resetAll() {
  try {
    localStorage.removeItem('bv1');
  } catch (_) {}
  location.reload();
}

// 10 Missions (matches all 10 Trophy Room pedestals!)
export const MISSIONS = [
  ['mem',   'Memory Garden',   'Clear 5 rounds in Memory Garden'],
  ['free',  'Free Build Yard', 'Place 10 bricks in Free Build'],
  ['race',  'Grand Prix',      'Finish a 3-lap race'],
  ['sort',  'Brick Sorter',    'Score 100+ in Brick Sorter'],
  ['bp',    'Blueprint Master','Complete any Blueprint'],
  ['mb',    'Missing Brick',   'Solve 5 Missing Brick holes'],
  ['bb',    'Bridge Builder',  'Pass any Bridge test'],
  ['sc',    'Shape Challenge', 'Complete any Shape puzzle'],
  ['stack', 'Tower Stacker',   'Reach height 12 in Tower Stacker'],
  ['mega',  'Mega Build',      'Assemble any Mega model']
];
export const TRK = MISSIONS.map(m => m[0]);

// 8 Achievements
export const ACH = [
  [() => S.bricks >= 10,                'a1', 'Workshop Unlocked!',       'Collect 10 bricks'],
  [() => S.score >= 100,                'a2', 'Rising Builder!',          'Reach 100 score'],
  [() => Object.keys(S.done).length>=3, 'a3', 'Triple Threat!',           'Complete 3 missions'],
  [() => Object.keys(S.done).length>=10,'a8', 'Grand Champion!',          'Complete all 10 missions'],
  [() => S.studs >= 10,                 'a4', 'Golden Pocket!',           'Hold/collect 10 studs'],
  [() => !!S.mega,                      'a5', 'First Mega Build!',        'Finish a Mega model'],
  [() => S.bricks >= 50,                'a6', 'Master Builder: 50!',      'Collect 50 bricks'],
  [() => (S.stkb || 0) >= 20,           'a7', 'Sky-High Stacker!',        'Reach 20 in Tower Stacker']
];

// Story: The Brick Crown (6 Jewels)
export const ST = [
  ['Brix',       'Wake the Memory Garden: clear 5 rounds.',              'The Memory Garden is awake. Jewel one glows!',          () => !!S.done.mem],
  ['Builder Bo', 'Beat Brick Sorter in Puzzle Park (100 pts).',          'Neat piles! Jewel two is yours.',                       () => !!S.done.sort],
  ['Puzzle Pip', 'Solve Blueprint Master and Missing Brick.',            'Brilliant! Jewel three shines!',                        () => !!(S.done.bp && S.done.mb)],
  ['Racer Rae',  'Finish a 3-lap race on the big track.',                'Blazing fast! Jewel four is yours!',                    () => !!S.done.race],
  ['Neon Nina',  'Deliver 3 taxi fares in Neon Bay, then visit Nina.',   'Smooth rides! Jewel five sparkles!',                    () => (S.jobs || 0) >= 3],
  ['Mayor Max',  'Build any Mega model in the Workshop.',                'A masterpiece! The final jewel is restored!',           () => !!S.mega]
];

export const CN = [5, 0, 2, 1, 6, 3];
export const STL = [
  'The Brick Crown shattered into six jewels, hero! First, wake the Memory Garden: clear 5 rounds.',
  'Jewel two is buried in sorting chaos. Score 100 in the Brick Sorter in Puzzle Park.',
  'Jewel three hides in the blueprints. Beat Blueprint Master and Missing Brick.',
  'Jewel four awaits on the big circuit. Finish a 3-lap Grand Prix race!',
  'Jewel five sparkles in Neon Bay. Deliver 3 taxi fares, then come back to me.',
  'The last jewel needs a masterpiece. Build any Mega model in the Workshop!'
];

export const CQ = [
  ['Collect 6 golden studs',         () => S.studs,      6],
  ['Deliver 2 taxi fares (Neon Bay)',() => S.jobs || 0,  2],
  ['Earn 150 score',                 () => S.score,    150],
  ['Earn 4 bricks',                  () => S.bricks,     4]
];

export const INVT = [
  ['1×1, 1×2, 2×2, 2×4 bricks', 0,  0xe53935],
  ['Plates & Flat Tiles',       3,  0xfdd835],
  ['Slopes',                   10,  0x1e88e5],
  ['Wheels',                   15,  0x424242],
  ['Round bricks',             20,  0x43a047],
  ['Translucent glass',        25,  0x81d4fa],
  ['Arches & Trees',           30,  0xff9800],
  ['Golden decor & Lamps',     40,  0xffc107]
];

// Shop Sam catalog (owned paints can be re-equipped free anytime!)
export const SHOP_PAINTS = [
  { id: 'paint_default', label: 'Classic Red',     cost: 0,  color: RED,      type: 'paint' },
  { id: 'paint_0xffc107',label: 'Gold Metallic',   cost: 12, color: 0xffc107, type: 'paint' },
  { id: 'paint_0x00b0ff',label: 'Neon Blue',       cost: 8,  color: 0x00b0ff, type: 'paint' },
  { id: 'paint_0x00e676',label: 'Emerald Flash',   cost: 10, color: 0x00e676, type: 'paint' },
  { id: 'paint_0xff4081',label: 'Cyber Pink',      cost: 10, color: 0xff4081, type: 'paint' },
  { id: 'paint_0x9c27b0',label: 'Galaxy Purple',   cost: 14, color: 0x9c27b0, type: 'paint' }
];
export const SHOP_ITEMS = [
  { id: 'bricks_6',      label: 'Brick Pack +6',   cost: 6,  desc: 'Instant +6 bricks',          type: 'pack', amount: 6 },
  { id: 'upg_magnet',    label: 'Stud Magnet',     cost: 15, desc: 'Pull nearby studs to you!',  type: 'upgrade' },
  { id: 'upg_jump',      label: 'Spring Boots',    cost: 12, desc: 'Higher jumps in Explore',    type: 'upgrade' },
  { id: 'upg_turbo',     label: 'Turbo Charger',   cost: 18, desc: '+30% longer boost duration', type: 'upgrade' }
];

// Hub attraction buildings
export const A = [
  { id: 'mem',  n: 'Memory Garden',        c: 0x43a047, d: 'Watch the brick pattern light up, then repeat it. Every cleared round earns bricks and a golden stud.' },
  { id: 'free', n: 'Free Build Yard',      c: 0x1e88e5, d: '3D sandbox with live ghost preview, 12 piece types, 12 colors, save slots, presets, export/import, and Tower Test.' },
  { id: 'puz',  n: 'Puzzle Park',          c: 0xfdd835, d: 'Six puzzles: Blueprint Master, Missing Brick, Brick Sorter, Bridge Builder, Shape Challenge & Tower Stacker.' },
  { id: 'eng',  n: 'Trophy Room',          c: 0xff9800, d: 'Grand illuminated hall displaying all 10 trophies, 8 achievements, and the Brick Crown pedestal.' },
  { id: 'race', n: 'Racing Track',         c: 0xe53935, d: 'Race 3 laps with countdown, glowing gates, boost pads, ramps & rivals, then cruise to Neon Bay!' },
  { id: 'mega', n: 'Mega Build Workshop',  c: 0x8e24aa, d: 'Assemble 20+ brick models: Eiffel Tower, Great Wall of China, Brick Man, Modular Café Building, Taj Mahal, Grand Castle, Metropolis & more!' }
];

// Island camera stages [x, y, z, radius]
export const STG = {
  hub:   [0, 3, 0, 48],
  mem:   [0, 1.5, -70, 18],
  free:  [70, 2.5, 0, 24],
  mega:  [-70, 3.5, 0, 30],
  sort:  [0, 1.5, 70, 22],
  bp:    [70, 1.5, 70, 24],
  room:  [-70, 3.2, 70, 22],
  bb:    [70, 2.2, -70, 21],
  stack: [-70, 4.0, -70, 24]
};

// Shared runtime context (avoids circular imports cleanly)
export const ctx = {
  mode: 'splash',
  auto: 0,
  tour: 0,
  tok: 0,
  kind: S.kind || 'car',
  mmT: '',
  fpW: null,
  bayOn: false,
  scene: null,
  camera: null,
  renderer: null,
  sun: null,
  sunTarget: null,
  clouds: [],
  stars: null,
  sea: null,
  skyObjs: [],
  car: null,
  hubTowerCrystal: null,
  guide: null,
  mg: null,
  NP: [],
  OB: [],
  SD: [],
  BAY_SD: [],
  GT: [[52, -52], [0, -52], [-52, -52], [-52, 0], [-52, 52], [0, 52], [52, 52], [52, 0]],
  BPD: [[52, -30], [52, 22], [-52, 30], [-52, -22], [30, -52], [-22, -52], [30, 52], [-22, 52]],
  RMP: [[52, -14, 0, 1], [-52, 14, 0, -1], [-14, -52, 1, -1], [14, 52, 1, 1]],
  TR: [],
  RV: [],
  K: {},
  TC: {},
  // Callbacks wired in main.js
  hud: () => {},
  bar: () => {},
  say: () => {},
  toast: () => {},
  panel: () => {},
  closePanel: () => {},
  setMsg: () => {},
  home: () => {},
  openBuilding: () => {},
  enter: () => {},
  talk: () => {},
  setTarget: () => {},
  goStage: () => {},
  burst: () => {},
  shake: () => {},
  driveState: () => null,
  fpState: () => null,
  bayJobTarget: () => null,
  wp: () => null
};
