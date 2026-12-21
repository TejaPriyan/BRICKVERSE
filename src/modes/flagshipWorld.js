import { RED, shade } from '../state.js';

const B = (P, x, y, z, w, d, c, h = 1.2, opts = {}) => {
  P.push({ x, y, z, w, d, c, h, ...opts });
};

/* ---------- 6. ROMAN COLOSSEUM ---------- */
export function colosseumRecipe() {
  const P = [];
  const TRAV = 0xe6dac3;
  const SAND = 0xdcc49a;
  const DARK = 0x5d5346;
  const GRASS = 0x558b2f;

  // Oval plaza base + cypress trees + Roman lamps
  B(P, 0, 0, 0, 44, 38, 0x90a4ae, 0.6, { n: 1 });
  B(P, 0, 0.6, 0, 38, 32, 0xcfd8dc, 0.4, { k: 'round', n: 1 });
  for (const [tx, tz] of [[-19, -15], [19, -15], [-19, 15], [19, 15], [-20, 0], [20, 0]]) {
    B(P, tx, 0.6, tz, 2.0, 2.0, GRASS, 3.6, { k: 'cone', n: 1 });
    B(P, tx, 0.6, tz, 0.8, 0.8, 0x6d4c41, 0.9, { n: 1 });
  }
  for (const [lx, lz] of [[-16, 16.5], [16, 16.5], [-16, -16.5], [16, -16.5]]) {
    B(P, lx, 0.6, lz, 1, 1, 0x455a64, 3.0, { k: 'lamp' });
  }

  // Arena sandy floor + hypogeum underground wall maze grid
  B(P, 0, 0.6, 0, 22, 17, DARK, 0.6, { k: 'round', n: 1 });
  B(P, 0, 1.2, 0, 20, 15, SAND, 0.4, { k: 'round', n: 1 });
  for (let gx = -6; gx <= 6; gx += 4) {
    B(P, gx, 1.2, 0, 0.6, 10, 0x8d6e63, 0.8, { n: 1 });
  }
  for (let gz = -3; gz <= 3; gz += 3) {
    B(P, 0, 1.2, gz, 14, 0.6, 0x8d6e63, 0.8, { n: 1 });
  }

  // Stepped inner seating bowl (cavea)
  for (let ring = 0; ring < 3; ring++) {
    const rx = 11.2 + ring * 1.4;
    const rz = 8.8 + ring * 1.3;
    const count = 20 + ring * 4;
    for (let i = 0; i < count; i++) {
      const a = (i / count) * Math.PI * 2;
      const ruined = a > 0.25 && a < 2.25 && ring === 2;
      if (ruined) continue;
      B(P, Math.cos(a) * rx, 1.0 + ring * 1.3, Math.sin(a) * rz, 2.2, 1.5, ring % 2 ? 0xcfc2aa : TRAV, 1.3, { ry: -a + Math.PI / 2, n: 1 });
    }
  }

  // Outer 3-tier Roman arcade of arches + dramatic stepped half-ruined wall!
  const tiers = 4;
  const outerCount = 24;
  for (let t = 0; t < tiers; t++) {
    const y = 1.0 + t * 3.1;
    const rx = 16.0;
    const rz = 13.0;
    for (let i = 0; i < outerCount; i++) {
      const a = (i / outerCount) * Math.PI * 2;
      // Stepped ruined profile on the front-south side so you see inside the arena!
      if (t === 3 && a > 0.15 && a < 2.55) continue;
      if (t === 2 && a > 0.5 && a < 2.05) continue;
      const x = Math.cos(a) * rx;
      const z = Math.sin(a) * rz;
      const ry = -a + Math.PI / 2;
      const col = shade(TRAV, t + i);
      if (t < 3) {
        B(P, x, y, z, 3.8, 1.8, col, 2.7, { k: 'arch', ry, t: 1, n: 1 });
        B(P, x, y + 2.7, z, 4.1, 2.0, 0xd8cbb2, 0.4, { ry, n: 1 });
      } else {
        // Attic top story with recessed dark pilasters
        B(P, x, y, z, 3.8, 1.6, col, 2.6, { t: 1, n: 1, ry });
        B(P, x, y + 0.8, z, 1.0, 1.8, DARK, 1.0, { ry, n: 1 });
        B(P, x, y + 2.6, z, 4.2, 1.9, 0xf0e6d2, 0.45, { ry, n: 1 });
      }
    }
  }
  return P;
}

/* ---------- 7. STATUE OF LIBERTY ---------- */
export function libertyRecipe() {
  const P = [];
  const COPPER = 0x5ab8a8;  // Iconic oxidized verdigris green
  const COPPER_D = 0x459a8c;
  const STONE = 0xb0a999;
  const GRANITE = 0x8d877a;
  const SEA = 0x1e88e5;
  const GOLD = 0xffca28;

  // Water base + Star-shaped Fort Wood island ramparts
  B(P, 0, 0, 0, 30, 30, SEA, 0.5, { k: 'glass', t: 2 });
  B(P, 0, 0.4, 0, 22, 22, 0x43a047, 0.7, { k: 'plate' });
  // 11-point star wall illusion (rotated squares!)
  B(P, 0, 0.8, 0, 16, 16, GRANITE, 2.2, { n: 1 });
  B(P, 0, 0.8, 0, 16, 16, STONE, 2.2, { ry: Math.PI / 4, n: 1 });
  B(P, 0, 3.0, 0, 14, 14, GRANITE, 0.6, { n: 1 });
  // Trees on Fort Wood courtyard corners
  for (const [tx, tz] of [[-8.5, 8.5], [8.5, 8.5], [-8.5, -8.5], [8.5, -8.5]]) {
    B(P, tx, 1.1, tz, 1.8, 1.8, 0x2e7d32, 3.2, { k: 'tree' });
  }

  // Tiered Granite Pedestal with arched observation colonnade
  B(P, 0, 3.6, 0, 10.6, 10.6, STONE, 3.8, { n: 1 });
  B(P, 0, 7.4, 0, 9.6, 9.6, GRANITE, 1.2, { n: 1 });
  B(P, 0, 8.6, 0, 8.4, 8.4, STONE, 7.2, { n: 1 });
  // Arched recessed galleries on all 4 sides
  for (let side = 0; side < 4; side++) {
    const ry = (side * Math.PI) / 2;
    const dx = Math.sin(ry) * 4.3;
    const dz = Math.cos(ry) * 4.3;
    B(P, dx, 9.4, dz, 3.2, 0.6, 0x37474f, 4.6, { k: 'arch', ry, n: 1 });
    B(P, dx, 14.4, dz, 4.8, 0.8, 0xcfd8dc, 1.0, { ry, n: 1 });
  }
  B(P, 0, 15.8, 0, 9.8, 9.8, 0xd8d0c0, 0.7, { n: 1 });
  // Observation balcony fence
  for (const s of [-1, 1]) {
    B(P, 0, 16.5, s * 4.6, 9.0, 0.35, 0x455a64, 0.9, { k: 'fence' });
    B(P, s * 4.6, 16.5, 0, 9.0, 0.35, 0x455a64, 0.9, { k: 'fence', ry: Math.PI / 2 });
  }

  // Lady Liberty Pedestal Plinth + Flowing Draped Verdigris Robe!
  B(P, 0, 16.5, 0, 7.4, 7.4, COPPER_D, 1.0, { t: 1, n: 1 });
  const robeLayers = [
    [6.6, 6.2, 2.2], [6.0, 5.6, 2.2], [5.4, 5.0, 2.2], [4.9, 4.4, 2.4],
    [4.4, 3.9, 2.4], [4.6, 3.8, 2.2], [4.9, 3.8, 2.0], [4.2, 3.4, 1.6]
  ];
  let ryY = 17.5;
  robeLayers.forEach(([w, d, h], i) => {
    B(P, 0, ryY, 0, w, d, i % 2 ? COPPER : COPPER_D, h, { k: 'round', t: 1, n: 1 });
    // Sculpted vertical drape fold slopes
    if (i < 5) {
      B(P, 2.2 - i * 0.2, ryY, d / 2 + 0.1, 1.2, 0.7, COPPER, h, { k: 'slope', ry: 0, t: 1, n: 1 });
      B(P, -2.0 + i * 0.15, ryY, d / 2 + 0.1, 1.1, 0.65, COPPER_D, h, { k: 'slope', ry: 0, t: 1, n: 1 });
    }
    ryY += h;
  });

  // Left arm cradling Declaration Tablet!
  B(P, 2.9, 29.0, 0.6, 1.8, 2.2, COPPER, 4.0, { t: 1, n: 1 });
  B(P, 2.8, 27.6, 1.8, 1.7, 2.2, 0x80cbc4, 2.9, { rz: -0.25, n: 1 });
  B(P, 2.8, 28.0, 2.2, 0.9, 0.3, GOLD, 1.8, { t: 3, n: 1 });

  // Right arm soaring skyward holding the Glowing Golden Torch!
  B(P, -2.8, 31.4, 0, 2.1, 2.1, COPPER, 3.6, { k: 'round', t: 1, n: 1 });
  B(P, -3.2, 34.8, 0.3, 1.7, 1.7, COPPER_D, 4.2, { k: 'round', t: 1, n: 1 });
  B(P, -3.3, 39.0, 0.4, 1.4, 1.4, COPPER, 3.0, { k: 'round', t: 1, n: 1 });
  // Torch balcony & blazing flame!
  B(P, -3.3, 42.0, 0.4, 2.5, 2.5, COPPER_D, 0.9, { k: 'round', n: 1 });
  B(P, -3.3, 42.9, 0.4, 1.5, 1.5, GOLD, 1.6, { k: 'round', t: 3 });
  B(P, -3.3, 44.5, 0.4, 1.3, 1.3, 0xff9800, 2.2, { k: 'cone', t: 3 });

  // Neck, Sculpted Face & Iconic 7-Spiked Liberty Crown!
  B(P, 0, 34.5, 0, 2.4, 2.4, COPPER_D, 1.2, { k: 'round', n: 1 });
  B(P, 0, 35.7, 0, 3.6, 3.6, COPPER, 3.5, { k: 'round', t: 1, n: 1 });
  B(P, 0, 37.3, 1.9, 0.6, 0.5, COPPER_D, 1.0, { n: 1 }); // Nose profile
  B(P, 0, 39.2, 0, 4.0, 4.0, COPPER_D, 1.0, { k: 'round', n: 1 });
  // 7 Crown rays!
  for (let k = -3; k <= 3; k++) {
    const a = k * 0.42;
    B(P, Math.sin(a) * 2.5, 39.8, Math.cos(a) * 2.5 - 0.1, 0.45, 0.45, COPPER, 2.2, { k: 'cone', rx: Math.cos(a) * 0.7, rz: -Math.sin(a) * 0.7, n: 1 });
  }
  return P;
}

/* ---------- 8. BIG BEN & PARLIAMENT ---------- */
export function bigBenRecipe() {
  const P = [];
  const SAND = 0xdcc49a;
  const SAND_D = 0xb89f72;
  const ROOF = 0x37474f;
  const GOLD = 0xffca28;

  // Riverfront Thames base + Westminster bridge + tiny red double-decker bus!
  B(P, 0, 0, 0, 40, 22, 0x1976d2, 0.6, { k: 'glass', t: 2 });
  B(P, -4, 0.4, -3, 30, 14, 0x78909c, 1.4, { n: 1 });
  // Bridge spanning right side + red bus
  B(P, 11, 1.2, 4, 16, 4.8, 0x546e7a, 0.9, { n: 1 });
  B(P, 10, 0.4, 4, 3.6, 4.6, 0x455a64, 1.2, { k: 'arch', n: 1 });
  B(P, 15, 0.4, 4, 3.6, 4.6, 0x455a64, 1.2, { k: 'arch', n: 1 });
  // Cute double-decker London bus on bridge!
  B(P, 11.5, 2.1, 4.0, 4.8, 1.8, RED, 2.5, { n: 1 });
  B(P, 11.5, 3.4, 4.92, 3.8, 0.2, 0x81d4fa, 0.75, { k: 'glass', t: 2 });
  B(P, 11.5, 2.4, 4.92, 3.8, 0.2, 0x81d4fa, 0.65, { k: 'glass', t: 2 });

  // Attached Parliament Gothic Wing (left of clock tower)
  const WX = -8, WZ = -3;
  B(P, WX, 1.8, WZ, 18, 9, SAND, 9.6, { t: 1, n: 1 });
  for (let i = 0; i < 4; i++) {
    const px = WX - 6.5 + i * 4.3;
    B(P, px, 2.8, WZ + 4.6, 1.8, 0.4, 0x263238, 3.0, { k: 'arch', n: 1 });
    B(P, px, 6.6, WZ + 4.6, 1.8, 0.4, 0x81d4fa, 3.0, { k: 'glass', t: 2 });
    B(P, px + 2.1, 1.8, WZ + 4.6, 0.9, 0.7, SAND_D, 10.6, { n: 1 });
  }
  B(P, WX, 11.4, WZ, 18.6, 9.4, ROOF, 2.2, { n: 1 });
  B(P, WX, 13.6, WZ, 17.6, 6.4, ROOF, 1.8, { n: 1 });
  B(P, WX, 15.4, WZ, 18, 0.8, GOLD, 0.6, { t: 3, n: 1 });

  // Iconic Elizabeth Tower ("Big Ben") at x = 4, z = -3!
  const TX = 4, TZ = -3;
  for (let l = 0; l < 18; l++) {
    const y = 1.8 + l * 1.2;
    B(P, TX, y, TZ, 6.4, 6.4, l % 2 ? SAND : SAND_D, 1.2, { t: 1, n: 1 });
    // Gothic vertical rib stripes
    for (const sx of [-1, 1]) {
      B(P, TX + sx * 3.15, y, TZ + 3.15, 0.6, 0.6, GOLD, 1.2, { n: 1 });
      B(P, TX + sx * 3.15, y, TZ - 3.15, 0.6, 0.6, GOLD, 1.2, { n: 1 });
    }
    if (l % 3 === 1 && l < 16) {
      B(P, TX, y + 0.2, TZ + 3.28, 3.2, 0.25, 0x37474f, 0.9, { n: 1 });
      B(P, TX, y + 0.2, TZ - 3.28, 3.2, 0.25, 0x37474f, 0.9, { n: 1 });
      B(P, TX + 3.28, y + 0.2, TZ, 0.25, 3.2, 0x37474f, 0.9, { n: 1 });
    }
  }
  // Ornate Belfry Clock Section (y = 23.4..30.6)
  B(P, TX, 23.4, TZ, 7.6, 7.6, SAND_D, 1.0, { n: 1 });
  B(P, TX, 24.4, TZ, 7.2, 7.2, SAND, 5.8, { t: 1, n: 1 });
  // Four Glowing Clock Faces with dark clock hands!
  for (let side = 0; side < 4; side++) {
    const ry = (side * Math.PI) / 2;
    const fx = TX + Math.sin(ry) * 3.72;
    const fz = TZ + Math.cos(ry) * 3.72;
    // Flat illuminated clock dial aligned flush with tower face + hands
    B(P, fx, 25.2, fz, 4.2, 0.3, 0xfff59d, 4.2, { ry, t: 3, n: 1 });
    // Clock rim & hands
    B(P, TX + Math.sin(ry) * 3.9, 27.1, TZ + Math.cos(ry) * 3.9, 0.35, 0.2, 0x111111, 1.5, { ry, n: 1 });
    B(P, TX + Math.sin(ry) * 3.9 + Math.cos(ry) * 0.55, 27.0, TZ + Math.cos(ry) * 3.9 - Math.sin(ry) * 0.55, 1.2, 0.2, 0x111111, 0.32, { ry, n: 1 });
  }
  B(P, TX, 30.2, TZ, 7.8, 7.8, GOLD, 0.7, { t: 3, n: 1 });
  // Steeply Pitched Gothic Spire + Lantern + Finial!
  B(P, TX, 30.9, TZ, 6.2, 6.2, ROOF, 4.2, { k: 'cone', n: 1 });
  B(P, TX, 35.1, TZ, 3.0, 3.0, GOLD, 2.2, { k: 'round', t: 3, n: 1 });
  B(P, TX, 37.3, TZ, 2.8, 2.8, ROOF, 5.2, { k: 'cone', n: 1 });
  B(P, TX, 42.5, TZ, 0.8, 0.8, GOLD, 2.4, { k: 'cone', t: 3 });

  return P;
}

/* ---------- 9. JAPANESE HIMEJI PAGODA TEMPLE ---------- */
export function pagodaRecipe() {
  const P = [];
  const RED_L = 0xc62828;
  const WALL = 0xfff8e1;
  const ROOF = 0x263238;
  const GOLD = 0xffca28;
  const SAKURA = 0xf48fb1;
  const POND = 0x4dd0e1;

  // Lush Japanese garden island + koi pond + arched wooden bridge + Torii gate!
  B(P, 0, 0, 0, 34, 34, 0x43a047, 0.8, { k: 'plate' });
  B(P, 0, 0.8, 10.5, 22, 8, POND, 0.35, { k: 'glass', t: 2 });
  // Tiny orange koi dots in pond
  B(P, -4.5, 1.0, 10.2, 0.8, 0.4, 0xff5722, 0.25, { n: 1 });
  B(P, 5.0, 1.0, 11.4, 0.8, 0.4, 0xffffff, 0.25, { n: 1 });
  // Arched red footbridge over koi pond
  B(P, 0, 1.1, 10.5, 3.8, 8.6, RED_L, 0.65, { n: 1 });
  B(P, -1.7, 1.75, 10.5, 8.4, 0.3, RED_L, 1.0, { k: 'fence', ry: Math.PI / 2 });
  B(P, 1.7, 1.75, 10.5, 8.4, 0.3, RED_L, 1.0, { k: 'fence', ry: Math.PI / 2 });
  // Iconic red Torii gate at front!
  B(P, -3.4, 0.8, 15.6, 1.1, 1.1, RED_L, 6.2, { k: 'round', n: 1 });
  B(P, 3.4, 0.8, 15.6, 1.1, 1.1, RED_L, 6.2, { k: 'round', n: 1 });
  B(P, 0, 5.8, 15.6, 8.8, 0.8, RED_L, 0.8, { n: 1 });
  B(P, 0, 7.0, 15.6, 10.4, 1.2, 0x212121, 0.75, { n: 1 });
  // Pink cherry blossom (sakura) brick trees!
  for (const [tx, tz] of [[-12, 10], [12, 10], [-13, -8], [13, -8], [-11, -14], [11, -14]]) {
    B(P, tx, 0.8, tz, 1.1, 1.1, 0x5d4037, 3.4, { n: 1 });
    B(P, tx, 4.2, tz, 4.6, 4.6, SAKURA, 2.0, { k: 'dome', n: 1 });
    B(P, tx + 0.6, 5.6, tz - 0.5, 2.6, 2.6, 0xf8bbd0, 1.4, { k: 'dome', n: 1 });
  }
  // Stone garden lanterns
  for (const [lx, lz] of [[-6.5, 4.5], [6.5, 4.5]]) {
    B(P, lx, 0.8, lz, 1.1, 1.1, 0x90a4ae, 1.8, { n: 1 });
    B(P, lx, 2.6, lz, 0.9, 0.9, 0xffe082, 0.9, { t: 3, n: 1 });
    B(P, lx, 3.5, lz, 1.6, 1.6, 0x78909c, 0.7, { k: 'cone', n: 1 });
  }

  // Stone foundation platform for the 5-Story Pagoda (centered at z = -4)
  const PZ = -4;
  B(P, 0, 0.8, PZ, 18, 18, 0x90a4ae, 2.2, { n: 1 });
  B(P, 0, 3.0, PZ, 16, 16, 0xcfd8dc, 0.6, { k: 'tile' });

  // Five Stacked Stories with wide overhanging upturned clay roofs!
  let y = 3.6;
  for (let tier = 0; tier < 5; tier++) {
    const cw = 11.4 - tier * 1.6;
    const ch = 4.0 - tier * 0.25;
    B(P, 0, y, PZ, cw, cw, WALL, ch, { t: 1, n: 1 });
    // Red corner columns & dark wood doors/windows
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
      B(P, sx * (cw / 2 + 0.05), y, PZ + sz * (cw / 2 + 0.05), 0.7, 0.7, RED_L, ch, { n: 1 });
    }
    B(P, 0, y + 0.4, PZ + cw / 2 + 0.08, cw * 0.35, 0.25, tier === 0 ? 0x3e2723 : 0xffe082, ch * 0.65, { t: tier === 0 ? 0 : 3, n: 1 });
    // Deep overhanging sweeping slate roof on all 4 sides!
    const rw = cw + 4.4;
    const rY = y + ch;
    B(P, 0, rY, PZ, rw, rw, ROOF, 0.65, { n: 1 });
    for (const s of [-1, 1]) {
      B(P, 0, rY + 0.65, PZ + s * (cw / 2 + 1.3), rw - 0.6, 1.8, ROOF, 1.0, { k: 'slope', ry: s > 0 ? 0 : Math.PI, n: 1 });
      B(P, s * (cw / 2 + 1.3), rY + 0.65, PZ, rw - 0.6, 1.8, ROOF, 1.0, { k: 'slope', ry: s > 0 ? Math.PI / 2 : -Math.PI / 2, n: 1 });
      // Upturned golden corner bells!
      for (const lz of [-1, 1]) {
        B(P, s * (rw / 2 - 0.1), rY - 0.4, PZ + lz * (rw / 2 - 0.1), 0.55, 0.55, GOLD, 0.7, { k: 'round', t: 3 });
      }
    }
    y = rY + 1.65;
  }
  // Ornate Golden Sorin Spire Finial!
  B(P, 0, y, PZ, 1.8, 1.8, GOLD, 1.2, { k: 'round', t: 3 });
  B(P, 0, y + 1.2, PZ, 0.9, 0.9, GOLD, 5.2, { k: 'cone', t: 3 });
  for (let r = 0; r < 4; r++) {
    B(P, 0, y + 1.8 + r * 0.85, PZ, 1.5 - r * 0.15, 1.5 - r * 0.15, 0xffd54f, 0.25, { k: 'round', t: 3 });
  }
  return P;
}

/* ---------- 10. TOWER BRIDGE (LONDON) — Animated Drawbridge! ---------- */
export function towerBridgeRecipe() {
  const P = [];
  const STONE = 0xd8cbb2;
  const BLUE = 0x1e88e5;
  const ROOF = 0x37474f;
  const SEA = 0x1565c0;

  // River Thames base + micro tugboat!
  B(P, 0, 0, 0, 48, 22, SEA, 0.6, { k: 'glass', t: 2 });
  B(P, 0, 0.6, 7.6, 4.6, 1.8, 0x263238, 0.9, { n: 1 });
  B(P, 0, 1.5, 7.6, 2.0, 1.2, 0xffffff, 1.2, { n: 1 });
  B(P, 0.3, 2.7, 7.6, 0.55, 0.55, RED, 1.1, { k: 'round', n: 1 });

  // Outer Approach Deck Segments + Bridge Piers
  for (const s of [-1, 1]) {
    B(P, s * 19, 3.2, 0, 10, 6.2, 0x546e7a, 1.0, { n: 1 });
    B(P, s * 19, 4.2, 2.8, 10, 0.3, BLUE, 0.9, { k: 'fence' });
    B(P, s * 19, 4.2, -2.8, 10, 0.3, BLUE, 0.9, { k: 'fence' });
    // Suspension chain sloped decks
    B(P, s * 16.5, 4.2, 0, 7, 1.0, BLUE, 9.6, { k: 'slope', ry: s > 0 ? Math.PI / 2 : -Math.PI / 2, n: 1 });

    // Iconic Twin Gothic Limestone Towers (at x = ±10!)
    const tx = s * 10;
    B(P, tx, 0.6, 0, 6.6, 8.6, 0x90a4ae, 3.2, { n: 1 });
    B(P, tx, 3.8, 0, 5.4, 7.6, STONE, 16.5, { t: 1, n: 1 });
    // Ground road arch tunnel through tower
    B(P, tx, 3.8, 0, 5.6, 4.6, 0x37474f, 4.8, { k: 'arch', ry: Math.PI / 2, n: 1 });
    // Tall Gothic blue-framed windows
    for (const wy of [9.6, 14.0]) {
      B(P, tx, wy, 3.88, 2.8, 0.25, 0x81d4fa, 3.0, { k: 'glass', t: 2 });
      B(P, tx, wy, -3.88, 2.8, 0.25, 0x81d4fa, 3.0, { k: 'glass', t: 2 });
    }
    // 4 Corner Turrets & Steep Slate Cones
    for (const cx of [-2.4, 2.4]) for (const cz of [-3.4, 3.4]) {
      B(P, tx + cx, 19.6, cz, 1.6, 1.6, STONE, 4.2, { k: 'round', n: 1 });
      B(P, tx + cx, 23.8, cz, 2.0, 2.0, ROOF, 3.6, { k: 'cone', n: 1 });
      B(P, tx + cx, 27.4, cz, 0.4, 0.4, 0xffca28, 1.0, { k: 'cone', t: 3 });
    }
    B(P, tx, 20.3, 0, 5.8, 7.8, ROOF, 3.2, { n: 1 });
    B(P, tx, 23.5, 0, 4.8, 6.2, ROOF, 2.6, { k: 'cone', n: 1 });
    B(P, tx + 0.1, 26.2, 0, 1, 1, 0x1e88e5, 1.0, { fl: 1 });
  }

  // Twin High-Level Glass Pedestrian Walkways!
  for (const wz of [-2.6, 2.6]) {
    B(P, 0, 18.2, wz, 15.0, 1.8, 0x81d4fa, 2.2, { k: 'glass', t: 2 });
    B(P, 0, 17.8, wz, 15.0, 2.0, BLUE, 0.5, { n: 1 });
    B(P, 0, 20.4, wz, 15.0, 2.0, BLUE, 0.5, { n: 1 });
  }

  // Animated Bascule Drawbridge Leaves (pivot smoothly open & closed!)
  B(P, -3.7, 3.4, 0, 7.2, 5.8, 0x455a64, 0.85, { animTag: 'basculeL', n: 1 });
  B(P, 3.7, 3.4, 0, 7.2, 5.8, 0x455a64, 0.85, { animTag: 'basculeR', n: 1 });
  // Red double-decker bus on left approach!
  B(P, -19.5, 4.2, 0, 4.2, 1.8, RED, 2.4, { n: 1 });

  return P;
}
