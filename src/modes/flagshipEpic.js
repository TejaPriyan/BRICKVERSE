import { RED } from '../state.js';

const B = (P, x, y, z, w, d, c, h = 1.2, opts = {}) => {
  P.push({ x, y, z, w, d, c, h, ...opts });
};

/* ---------- 16. T-REX MUSEUM FOSSIL & HALL ---------- */
export function trexRecipe() {
  const P = [];
  const IVORY = 0xf5f0e1;
  const BONE_D = 0xd7ccb5;
  const MARBLE = 0xeceff1;
  const GOLD = 0xffca28;

  // Grand Natural History Museum Hall Floor + Red Carpet + Velvet Ropes!
  B(P, 0, 0, 0, 36, 26, 0x546e7a, 0.7, { n: 1 });
  B(P, 0, 0.7, 0, 32, 22, MARBLE, 0.4, { k: 'tile' });
  B(P, 0, 0.75, 0, 26, 6, 0xb71c1c, 0.4, { k: 'tile' });
  // Rear vaulted stone & glass museum colonnade wall
  B(P, 0, 1.1, -11.5, 34, 1.6, 0xd8cbb2, 16.0, { t: 1, n: 1 });
  for (let wx = -12; wx <= 12; wx += 6) {
    B(P, wx, 2.2, -10.4, 3.6, 0.4, 0x81d4fa, 12.2, { k: 'glass', t: 2 });
    B(P, wx + 3, 1.1, -10.1, 1.4, 1.4, 0xbcaaa4, 16.0, { k: 'round', n: 1 });
  }
  // Curved Glass Museum Skylight Arch Roof
  B(P, 0, 17.1, -7.0, 34, 9.0, 0x81d4fa, 3.4, { k: 'dome', t: 2 });
  // Display plinth + glowing amber fossil cases + velvet rope posts!
  B(P, 0, 1.1, 0, 18, 9, 0x37474f, 1.6, { n: 1 });
  B(P, 0, 2.7, 0, 17, 8, 0x6d4c41, 0.5, { k: 'tile' });
  B(P, 0, 1.5, 4.9, 3.6, 0.6, GOLD, 0.9, { t: 3, n: 1 }); // Plaque
  for (const [cx, cz] of [[-13, 6], [13, 6]]) {
    B(P, cx, 1.1, cz, 2.6, 2.6, 0x455a64, 2.2, { n: 1 });
    B(P, cx, 3.3, cz, 2.2, 2.2, 0xffca28, 1.6, { k: 'glass', t: 2 });
    B(P, cx, 3.5, cz, 0.9, 0.9, 0xff9800, 0.9, { k: 'round', t: 3 });
  }
  for (const rx of [-9, -3, 3, 9]) {
    B(P, rx, 1.1, 5.8, 0.35, 0.35, GOLD, 1.8, { k: 'round', n: 1 });
  }

  // Dramatic Articulated Brick T-Rex Skeleton (facing +X!)
  // Rear legs + massive clawed feet planted on plinth (y=3.2)
  for (const sz of [-1.7, 1.7]) {
    B(P, -1.6, 3.2, sz, 3.2, 1.4, BONE_D, 0.8, { n: 1 });
    B(P, -2.4, 4.0, sz, 1.1, 1.1, IVORY, 5.2, { rz: -0.22, n: 1 });
    B(P, -1.0, 8.8, sz, 1.4, 1.4, IVORY, 4.2, { rz: 0.35, n: 1 });
  }
  // Pelvis hip bone
  B(P, -1.6, 12.2, 0, 4.0, 3.6, BONE_D, 2.2, { n: 1 });
  // Sweeping articulated tail vertebrae (-X)
  for (let i = 0; i < 6; i++) {
    const sz = 1.6 - i * 0.2;
    B(P, -4.4 - i * 1.9, 12.8 - i * 0.45, 0, 1.6, sz, i % 2 ? IVORY : BONE_D, sz, { n: 1 });
  }
  // Spine + Curved Rib Cage!
  for (let i = 0; i < 5; i++) {
    const rx = 0.2 + i * 1.45;
    const ry = 13.0 + i * 0.35;
    B(P, rx, ry, 0, 1.4, 1.2, IVORY, 1.1, { n: 1 });
    // Rib bone pairs dropping down
    const rh = 3.2 - Math.abs(i - 2) * 0.5;
    B(P, rx, ry - rh, -1.35, 0.55, 1.6, IVORY, rh, { n: 1 });
    B(P, rx, ry - rh, 1.35, 0.55, 1.6, IVORY, rh, { n: 1 });
  }
  // Tiny T-Rex arms
  for (const sz of [-1.8, 1.8]) {
    B(P, 5.8, 11.4, sz, 2.2, 0.55, IVORY, 0.6, { rz: -0.35, n: 1 });
  }
  // Neck & Fearsome Sculpted Skull with Open Jaw & Teeth!
  B(P, 7.6, 14.4, 0, 1.6, 1.5, BONE_D, 2.6, { rz: -0.32, n: 1 });
  B(P, 9.8, 15.6, 0, 5.2, 3.0, IVORY, 2.4, { n: 1 }); // Upper skull
  B(P, 11.2, 16.0, 0, 1.2, 3.15, 0x263238, 0.9, { n: 1 }); // Eye socket
  // Lower jaw angled open!
  B(P, 9.8, 13.8, 0, 4.6, 2.4, BONE_D, 1.0, { rz: -0.32, n: 1 });
  // Crisp white teeth spikes attached flush to upper jaw!
  for (let tx = 8.4; tx <= 11.8; tx += 0.95) {
    B(P, tx, 15.65, 1.05, 0.3, 0.25, 0xffffff, 0.65, { k: 'cone', rx: Math.PI, n: 1 });
    B(P, tx, 15.65, -1.05, 0.3, 0.25, 0xffffff, 0.65, { k: 'cone', rx: Math.PI, n: 1 });
  }
  // Support display brass rod under skull
  B(P, 9.0, 3.2, 0, 0.35, 0.35, GOLD, 10.6, { k: 'round', n: 1 });
  return P;
}

/* ---------- 17. BRICK ROLLER COASTER PARK (Animated Train!) ---------- */
export function coasterRecipe() {
  const P = [];
  const GRASS = 0x4caf50;
  const TRACK = RED;
  const SUP = 0xffffff;

  // Theme park baseplate + ticket arch + food stall + trees!
  B(P, 0, 0, 0, 44, 34, GRASS, 0.6, { k: 'plate' });
  B(P, 0, 0.6, 12, 16, 7, 0xeceff1, 0.4, { k: 'tile' });
  // Glowing Coaster Entrance Arch
  B(P, 0, 0.6, 15.2, 8.6, 1.8, 0x1e88e5, 4.6, { k: 'arch', n: 1 });
  B(P, 0, 5.2, 15.2, 9.4, 2.0, 0xfdd835, 0.85, { t: 3, n: 1 });
  // Popcorn & Cotton Candy Food Stall!
  B(P, -14, 0.6, 11, 5.4, 4.2, 0xff9800, 3.2, { n: 1 });
  B(P, -14, 3.8, 11, 6.0, 4.8, RED, 1.4, { k: 'cone', n: 1 });
  for (const [tx, tz] of [[-18, -11], [18, -11], [17, 12], [-18, 2]]) {
    B(P, tx, 0.6, tz, 2.0, 2.0, 0x2e7d32, 3.6, { k: 'tree' });
  }
  // Wooden Station Boarding Platform
  B(P, -8, 0.6, 7.5, 10, 4.6, 0x8d6e63, 2.2, { n: 1 });
  B(P, -8, 2.8, 7.5, 10.4, 5.2, 0x1e88e5, 0.8, { n: 1 });

  // Elevated Winding Oval Coaster Track + White Lattice Support Columns!
  const N = 28;
  for (let i = 0; i < N; i++) {
    const a = (i / N) * Math.PI * 2;
    const x = Math.cos(a) * 16.5;
    const z = Math.sin(a) * 10.5 - 1.5;
    const y = 3.2 + (Math.sin(a * 2 + 0.5) * 0.5 + 0.5) * 12.5;
    const nextA = ((i + 1) / N) * Math.PI * 2;
    const nx = Math.cos(nextA) * 16.5;
    const nz = Math.sin(nextA) * 10.5 - 1.5;
    const ry = Math.atan2(-(nz - z), nx - x);
    // Track tie & dual rails
    B(P, x, y, z, 4.2, 2.0, TRACK, 0.5, { ry, n: 1 });
    if (i % 2 === 0) {
      B(P, x, 0.6, z, 0.85, 0.85, SUP, Math.max(1, y - 0.6), { n: 1 });
    }
  }
  // Animated Glowing Coaster Car riding the track in stepMega!
  for (let c = 0; c < 3; c++) {
    B(P, 16.5, 4.0, -1.5, 2.6, 1.9, c === 0 ? 0xfdd835 : 0x00e5ff, 1.4, { animTag: 'coaster', idx: c, t: c === 0 ? 3 : 1, n: 1 });
  }
  return P;
}

/* ---------- 18. SATURN V LAUNCH TOWER ---------- */
export function saturnVRecipe() {
  const P = [];
  const WHITE = 0xf5f5f5;
  const BLACK = 0x212121;
  const GANTRY = 0xd32f2f;
  const PAD = 0x78909c;

  // Massive Concrete Crawlerway Launch Pad + Flame Trench!
  B(P, 0, 0, 0, 36, 30, PAD, 2.4, { n: 1 });
  B(P, 0, 2.4, 0, 12, 16, 0x37474f, 0.6, { k: 'tile' }); // Blast trench grate
  // Water deluge tanks & service truck!
  B(P, -13, 2.4, 9, 4.4, 4.4, 0xeceff1, 4.2, { k: 'round', n: 1 });
  B(P, -13, 6.6, 9, 4.4, 4.4, 0xcfd8dc, 1.6, { k: 'dome', n: 1 });
  B(P, 13, 2.4, 10, 4.0, 2.0, 0xfdd835, 1.8, { n: 1 });

  // Tall Red Lattice Umbilical Launch Gantry Tower (left side x = -6.5!)
  const GX = -6.5, GZ = -1;
  B(P, GX, 2.4, GZ, 7.6, 7.6, 0x455a64, 2.2, { n: 1 });
  for (let l = 0; l < 11; l++) {
    const y = 4.6 + l * 3.8;
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
      B(P, GX + sx * 2.8, y, GZ + sz * 2.8, 0.85, 0.85, GANTRY, 3.8, { n: 1 });
    }
    B(P, GX, y + 3.4, GZ, 6.4, 6.4, 0xb71c1c, 0.45, { n: 1 });
    // Swinging white/orange crew access arms reaching the rocket!
    if (l === 2 || l === 5 || l === 8) {
      B(P, GX + 5.2, y + 1.8, GZ, 5.2, 1.1, l === 8 ? 0xffffff : 0xff9800, 0.9, { n: 1 });
    }
  }
  B(P, GX, 46.4, GZ, 6.8, 6.8, GANTRY, 1.2, { n: 1 });
  B(P, GX, 47.6, GZ, 0.8, 0.8, 0xffd54f, 4.0, { k: 'cone', t: 3 });

  // Iconic Multi-Stage Saturn V Moon Rocket (right side x = 3.2!)
  const RX = 3.2, RZ = -1;
  // 5 F-1 Rocket Nozzle Bells + Billowing White Ignition Smoke Plumes!
  for (const [nx, nz] of [[0, 0], [-1.5, -1.5], [1.5, -1.5], [-1.5, 1.5], [1.5, 1.5]]) {
    B(P, RX + nx, 3.0, RZ + nz, 1.6, 1.6, 0x37474f, 1.8, { k: 'cone', n: 1 });
  }
  for (const [sx, sz, s] of [[-2, 3, 3.8], [2, 3, 3.4], [0, 4.8, 4.2], [5, 1, 3.6], [4, -4, 3.2]]) {
    B(P, RX + sx, 2.4, RZ + sz, s, s, 0xffffff, s * 0.65, { k: 'dome', t: 2 });
  }
  // Stage 1: Black/White Checker Roll Pattern
  B(P, RX, 4.8, RZ, 5.8, 5.8, WHITE, 11.0, { k: 'round', t: 1, n: 1 });
  B(P, RX, 15.8, RZ, 5.8, 5.8, BLACK, 3.0, { k: 'round', n: 1 });
  // Stage 1 tail fins
  for (const s of [-1, 1]) {
    B(P, RX + s * 3.8, 4.8, RZ, 2.2, 0.5, BLACK, 4.2, { k: 'slope', ry: s > 0 ? Math.PI / 2 : -Math.PI / 2, n: 1 });
    B(P, RX, 4.8, RZ + s * 3.8, 0.5, 2.2, BLACK, 4.2, { k: 'slope', ry: s > 0 ? 0 : Math.PI, n: 1 });
  }
  // Stage 2: White + Red USA accent
  B(P, RX, 18.8, RZ, 5.6, 5.6, WHITE, 10.2, { k: 'round', t: 1, n: 1 });
  B(P, RX, 22.8, RZ, 5.7, 5.7, RED, 1.4, { k: 'round', n: 1 });
  B(P, RX, 29.0, RZ, 5.2, 5.2, BLACK, 2.0, { k: 'round', n: 1 });
  // Stage 3: Tapered upper stage + Apollo Command Module + Launch Escape Tower!
  B(P, RX, 31.0, RZ, 4.0, 4.0, WHITE, 7.6, { k: 'round', t: 1, n: 1 });
  B(P, RX, 38.6, RZ, 3.8, 3.8, 0xcfd8dc, 2.6, { k: 'cone', n: 1 });
  B(P, RX, 41.2, RZ, 1.1, 1.1, WHITE, 4.8, { k: 'cone', n: 1 });
  B(P, RX, 46.0, RZ, 0.55, 0.55, 0xff1744, 0.7, { k: 'round', t: 3 });
  return P;
}

/* ---------- 19. VENICE GRAND CANAL DIORAMA ---------- */
export function veniceRecipe() {
  const P = [];
  const CANAL = 0x00acc1;
  const STONE = 0xeceff1;

  // Base + Winding Turquoise Grand Canal + Mooring Poles!
  B(P, 0, 0, 0, 40, 32, CANAL, 0.7, { k: 'glass', t: 2 });
  // Two gondolas floating in the canal!
  for (const [gx, gz, ry] of [[-11, 0.5, 0.12], [11.5, -0.4, -0.1]]) {
    B(P, gx, 0.65, gz, 5.4, 1.3, 0x111111, 0.7, { ry, n: 1 });
    B(P, gx + 2.5, 1.0, gz, 0.4, 0.4, 0xffca28, 1.1, { t: 3, n: 1 });
    B(P, gx - 0.5, 1.35, gz, 1.2, 0.9, RED, 0.7, { n: 1 });
  }
  // Striped Venetian barber mooring poles
  for (const [px, pz] of [[-7, 4.2], [-15, -4.2], [7, -4.2], [14, 4.2]]) {
    B(P, px, 0.7, pz, 0.55, 0.55, RED, 2.0, { k: 'round', n: 1 });
    B(P, px, 2.7, pz, 0.55, 0.55, 0xffffff, 1.2, { k: 'round', n: 1 });
    B(P, px, 3.9, pz, 0.55, 0.55, 0x1e88e5, 1.0, { k: 'round', n: 1 });
  }

  // Iconic Arched White Marble Rialto Footbridge crossing the center!
  B(P, 0, 0.6, 0, 7.6, 12.6, STONE, 3.6, { k: 'arch', ry: Math.PI / 2, n: 1 });
  B(P, 0, 4.2, 0, 7.8, 12.8, 0xcfd8dc, 0.7, { n: 1 });
  for (const s of [-1, 1]) B(P, s * 3.6, 4.9, 0, 12.4, 0.35, STONE, 1.2, { k: 'fence', ry: Math.PI / 2 });
  B(P, 0, 4.9, 0, 7.6, 4.0, STONE, 2.6, { k: 'arch', n: 1 });
  B(P, 0, 7.5, 0, 8.2, 4.6, 0x8d6e63, 1.2, { k: 'cone', n: 1 });

  // Pastel Venetian Palazzos along both banks (z = -10.5 and z = +10.5)!
  const palazzos = [
    { x: -13, z: -10.5, w: 11, c: 0xffab91, h: 12.6 }, // Coral pink
    { x: -1,  z: -10.5, w: 11, c: 0xffe082, h: 15.0 }, // Ochre gold
    { x: 11,  z: -10.5, w: 11, c: 0x80cbc4, h: 11.4 }, // Mint teal
    { x: -12, z: 10.5,  w: 12, c: 0xf48fb1, h: 13.8 }, // Rose
    { x: 1,   z: 10.5,  w: 11, c: 0xfff8e1, h: 11.4 }, // Cream Gelateria
    { x: 13,  z: 10.5,  w: 11, c: 0x90caf9, h: 14.4 }  // Sky blue
  ];
  palazzos.forEach(p => {
    const face = p.z < 0 ? 1 : -1;
    // Narrow paved quay sidewalk
    B(P, p.x, 0.6, p.z - face * 4.5, p.w + 1, 2.4, STONE, 0.8, { n: 1 });
    // Building shell
    B(P, p.x, 0.6, p.z, p.w, 8.4, p.c, p.h, { t: 1, n: 1 });
    // Terracotta pitched roof
    B(P, p.x, 0.6 + p.h, p.z, p.w + 0.6, 8.8, 0xc62828, 1.8, { k: 'cone', n: 1 });
    // Arched windows & green shutters facing the canal!
    for (const ox of [-2.8, 0, 2.8]) {
      for (const wy of [4.2, 8.2]) {
        if (wy + 2.8 > p.h) continue;
        B(P, p.x + ox, wy, p.z - face * 4.25, 1.6, 0.3, 0x37474f, 2.4, { k: 'arch', n: 1 });
      }
    }
    // Gelateria striped awning on cream palazzo!
    if (p.c === 0xfff8e1) {
      B(P, p.x, 3.6, p.z - face * 5.0, 6.2, 1.8, 0xff4081, 0.85, { k: 'slope', ry: face > 0 ? 0 : Math.PI, n: 1 });
    }
    // Tiny balcony railing
    B(P, p.x, 7.6, p.z - face * 4.7, 3.8, 0.3, 0x263238, 1.0, { k: 'fence' });
  });
  return P;
}

/* ---------- 20. STAR FREIGHTER & HANGAR BAY ---------- */
export function freighterRecipe() {
  const P = [];
  const DECK = 0x37474f;
  const HULL = 0xb0bec5;
  const HULL_D = 0x78909c;
  const GLOW = 0x00e5ff;

  // Sci-Fi Hangar Bay Landing Deck + Warning Stripes + Blast Door Wall!
  B(P, 0, 0, 0, 44, 34, DECK, 0.8, { n: 1 });
  for (let gx = -16; gx <= 16; gx += 4) {
    B(P, gx, 0.8, 13.5, 2.0, 1.4, gx % 8 === 0 ? 0xfdd835 : 0x212121, 0.25, { k: 'tile' });
  }
  // Massive rear Hangar Bulkhead & Blast Doors
  B(P, 0, 0.8, -15.5, 42, 2.6, 0x263238, 15.0, { n: 1 });
  B(P, 0, 0.8, -14.0, 16, 1.2, 0x455a64, 11.2, { k: 'arch', n: 1 });
  // Rotating overhead hangar floodlights
  for (const lx of [-14, 0, 14]) B(P, lx, 14.5, -13.5, 1.8, 1.0, 0xffe082, 0.8, { t: 3, n: 1 });
  // Hangar yellow cargo crane arm!
  B(P, -18, 0.8, 2, 2.2, 2.2, 0xf9a825, 12.0, { n: 1 });
  B(P, -13, 11.8, 2, 11.0, 1.4, 0xfdd835, 1.2, { n: 1 });
  // Parked micro-interceptor escort fighter!
  B(P, 15.5, 1.8, 8.5, 4.4, 1.4, 0xffffff, 0.9, { n: 1 });
  B(P, 15.5, 2.0, 8.5, 1.6, 5.2, RED, 0.3, { n: 1 });
  B(P, 15.5, 2.7, 8.5, 1.2, 0.9, GLOW, 0.5, { k: 'glass', t: 2 });

  // Massive Asymmetrical Saucer Star Freighter hovering on landing struts!
  const FY = 2.4;
  for (const [lx, lz] of [[-7, -5], [7, -5], [-7, 5], [7, 5]]) {
    B(P, lx, 0.8, lz, 1.2, 1.2, 0x212121, 1.8, { n: 1 });
  }
  // Core Saucer Hull Disk
  B(P, 0, FY, 0, 19, 19, HULL, 2.6, { k: 'round', t: 1, n: 1 });
  B(P, 0, FY + 2.6, 0, 15, 15, HULL_D, 1.4, { k: 'round', t: 1, n: 1 });
  // Forward Twin Split Beveled Mandibles (+X direction!)
  for (const s of [-1, 1]) {
    B(P, 11.5, FY + 0.3, s * 3.8, 10.5, 3.8, HULL, 1.8, { t: 1, n: 1 });
    B(P, 16.5, FY + 0.3, s * 3.2, 3.6, 2.2, HULL_D, 1.4, { k: 'slope', ry: Math.PI / 2, n: 1 });
  }
  // Signature Side-Mounted Cockpit Glass Tunnel (+Z side!)
  B(P, 5.2, FY + 0.5, 10.4, 8.0, 2.2, HULL, 1.6, { ry: -0.22, n: 1 });
  B(P, 9.5, FY + 1.3, 11.3, 2.4, 2.4, 0x81d4fa, 1.9, { k: 'cone', rz: -Math.PI / 2, t: 2 });
  // Rotating Dorsal Turret & Spinning Radar Dish!
  B(P, 0, FY + 4.0, 0, 3.4, 3.4, HULL_D, 1.4, { k: 'round', n: 1 });
  B(P, 0, FY + 5.4, 0, 3.6, 0.45, 0x263238, 0.45, { sp: 'y', n: 1 });
  B(P, -4.5, FY + 4.0, -4.5, 3.4, 3.4, 0xffffff, 1.2, { k: 'dome', rx: 0.65, sp: 'y', n: 1 });
  // Iconic Glowing Cyan Hyperdrive Rear Engine Bank!
  B(P, -9.8, FY + 0.4, 0, 1.6, 12.6, GLOW, 1.6, { t: 3, n: 1 });
  // Accent Red Hull Stripes
  B(P, 11.0, FY + 2.1, -3.8, 4.2, 1.4, RED, 0.28, { k: 'tile' });
  B(P, 11.0, FY + 2.1, 3.8, 4.2, 1.4, RED, 0.28, { k: 'tile' });
  return P;
}
