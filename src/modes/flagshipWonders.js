import { RED } from '../state.js';

const B = (P, x, y, z, w, d, c, h = 1.2, opts = {}) => {
  P.push({ x, y, z, w, d, c, h, ...opts });
};

/* ---------- 11. RMS TITANIC (Collector Hull & 4 Raked Funnels) ---------- */
export function titanicRecipe() {
  const P = [];
  const SEA = 0x0d47a1;
  const HULL_R = 0xb71c1c;
  const HULL_B = 0x1b1b1b;
  const DECK = 0xffffff;
  const FUNNEL = 0xf9a825;

  // Ocean Wake Baseplate
  B(P, 0, 0, 0, 56, 18, SEA, 0.6, { k: 'glass', t: 2 });
  // White sea foam wake trail along sides
  for (const s of [-1, 1]) B(P, -2, 0.55, s * 5.2, 42, 1.1, 0xe3f2fd, 0.25, { k: 'tile' });

  // Lower red keel hull + upper black iron hull
  B(P, 0, 0.6, 0, 42, 7.4, HULL_R, 2.2, { n: 1 });
  B(P, 0, 2.8, 0, 46, 8.2, HULL_B, 3.8, { t: 1, n: 1 });
  // Tapered sloped bow (+X) and stern (-X)
  B(P, 24.5, 2.8, 0, 5.2, 6.2, HULL_B, 3.8, { k: 'slope', ry: Math.PI / 2, t: 1, n: 1 });
  B(P, 26.8, 2.8, 0, 3.0, 3.2, HULL_B, 3.2, { k: 'cone', n: 1 });
  B(P, -24.5, 2.8, 0, 4.4, 6.8, HULL_B, 3.4, { k: 'slope', ry: -Math.PI / 2, t: 1, n: 1 });
  // Gold waterline accent stripe + tiny glowing portholes!
  for (let px = -18; px <= 18; px += 3.0) {
    for (const s of [-1, 1]) {
      B(P, px, 4.8, s * 4.18, 0.7, 0.2, 0xfff59d, 0.55, { k: 'round', t: 3 });
    }
  }

  // Layered White Promenade & Bridge Superstructure Decks
  B(P, 0, 6.6, 0, 36, 7.4, DECK, 2.4, { n: 1 });
  B(P, 0, 9.0, 0, 30, 6.6, DECK, 2.2, { n: 1 });
  B(P, 1.5, 11.2, 0, 22, 5.6, DECK, 1.6, { n: 1 });
  // Wooden teak fore/aft decks & row of lifeboats!
  B(P, 19.5, 6.6, 0, 7.5, 6.8, 0xbcaaa4, 0.5, { k: 'tile' });
  B(P, -19.5, 6.6, 0, 7.5, 6.8, 0xbcaaa4, 0.5, { k: 'tile' });
  for (let lx = -9; lx <= 9; lx += 3.6) {
    for (const s of [-1, 1]) {
      B(P, lx, 9.3, s * 3.5, 2.2, 0.9, 0xeee8d5, 0.75, { k: 'round', n: 1 });
    }
  }
  // Glowing glass bridge windows
  B(P, 12.6, 9.6, 0, 0.3, 5.8, 0x81d4fa, 1.1, { k: 'glass', t: 2 });

  // Four Iconic Raked Ochre-Yellow & Black Funnels (with smoke puffs!)
  [-9, -3, 3, 9].forEach((fx, i) => {
    B(P, fx, 12.8, 0, 2.6, 2.6, FUNNEL, 5.2, { k: 'round', rz: 0.14, n: 1 });
    B(P, fx - 0.35, 17.5, 0, 2.7, 2.7, HULL_B, 1.6, { k: 'round', rz: 0.14, n: 1 });
    if (i < 3) {
      B(P, fx - 1.2, 19.8, 0, 1.9, 1.9, 0xffffff, 1.5, { k: 'round', t: 2 });
      B(P, fx - 2.6, 21.5, 0, 2.4, 2.4, 0xeceff1, 1.6, { k: 'round', t: 2 });
    }
  });

  // Tall Fore & Aft Masts + Flags
  for (const mx of [17.5, -17.5]) {
    B(P, mx, 7.1, 0, 0.65, 0.65, 0x8d6e63, 14.5, { k: 'round', n: 1 });
    B(P, mx + 0.1, 19.8, 0, 1, 1, RED, 0.9, { fl: 1 });
  }
  return P;
}

/* ---------- 12. GRAND BRICK FERRIS WHEEL (Animated!) ---------- */
export function ferrisRecipe() {
  const P = [];
  const WHITE = 0xf5f5f5;
  const STEEL = 0x90a4ae;
  const GCOLS = [RED, 0x1e88e5, 0xfdd835, 0x43a047, 0xff9800, 0xec407a];

  // Carnival Plaza Base + Ticket Booth + Trees + Lamps
  B(P, 0, 0, 0, 32, 26, 0x66bb6a, 0.6, { k: 'plate' });
  B(P, 0, 0.6, 0, 24, 16, 0xeceff1, 0.4, { k: 'tile' });
  // Striped carnival ticket booth
  B(P, -11, 0.6, 8.5, 4.2, 3.6, RED, 3.2, { n: 1 });
  B(P, -11, 3.8, 8.5, 4.8, 4.2, 0xfdd835, 1.6, { k: 'cone', n: 1 });
  // Trees & lamps
  for (const [tx, tz] of [[-13, -9], [13, -9], [13, 9]]) B(P, tx, 0.6, tz, 2.0, 2.0, 0x2e7d32, 3.6, { k: 'tree' });
  for (const [lx, lz] of [[-9, 9.5], [9, 9.5]]) B(P, lx, 0.6, lz, 1, 1, 0x455a64, 3.0, { k: 'lamp' });

  // Heavy A-Frame Support Legs holding axle at y = 18!
  for (const s of [-1, 1]) {
    B(P, -5.0, 0.6, s * 3.8, 1.4, 1.4, STEEL, 19.0, { rz: -0.26, n: 1 });
    B(P, 5.0, 0.6, s * 3.8, 1.4, 1.4, STEEL, 19.0, { rz: 0.26, n: 1 });
  }
  // Center hub bearing spanning z = [-4.7, +4.7] flush between A-frame supports
  B(P, 0, 18.5, -4.7, 2.4, 2.4, 0x455a64, 9.4, { k: 'round', rx: Math.PI / 2, n: 1 });
  B(P, 0, 18.5, 4.5, 2.2, 2.2, 0xffd54f, 0.6, { k: 'round', rx: Math.PI / 2, t: 3 });

  // Giant Animated Rotating Wheel Rim + 12 Spokes + 12 Colorful Gondolas!
  const R = 13.0;
  const N = 12;
  for (let i = 0; i < N; i++) {
    const a = (i / N) * Math.PI * 2;
    const gx = Math.cos(a) * R;
    const gy = 18.5 + Math.sin(a) * R;
    // Spoke radiating from hub
    B(P, Math.cos(a) * (R / 2), 18.5 + Math.sin(a) * (R / 2), 2.1, R, 0.35, WHITE, 0.35, { rz: a, animTag: 'fw', n: 1 });
    B(P, Math.cos(a) * (R / 2), 18.5 + Math.sin(a) * (R / 2), -2.1, R, 0.35, WHITE, 0.35, { rz: a, animTag: 'fw', n: 1 });
    // Rim glowing light bulb
    B(P, gx, gy, 2.3, 0.65, 0.65, 0xffe082, 0.65, { k: 'round', t: 3, animTag: 'fw' });
    // Passenger gondola hanging on rim
    B(P, gx, gy - 1.2, 0, 2.4, 3.0, GCOLS[i % GCOLS.length], 2.2, { animTag: 'fw', n: 1 });
    B(P, gx, gy + 1.0, 0, 2.6, 3.2, WHITE, 0.45, { animTag: 'fw', n: 1 });
  }
  return P;
}

/* ---------- 13. GREAT PYRAMID & SPHINX OF GIZA ---------- */
export function pyramidRecipe() {
  const P = [];
  const SAND = 0xe8c78a;
  const LIMESTONE = 0xdcc08e;
  const GOLD = 0xffca28;

  // Vast Desert Dunes Plinth + Palm Oasis!
  B(P, 0, 0, 0, 44, 42, SAND, 0.8, { n: 1 });
  B(P, -15, 0.8, 12, 9, 8, 0x26c6da, 0.35, { k: 'glass', t: 2 });
  for (const [px, pz] of [[-18, 9], [-12, 15], [-19, 15]]) {
    B(P, px, 0.8, pz, 0.9, 0.9, 0x6d4c41, 4.4, { k: 'round', n: 1 });
    B(P, px, 5.2, pz, 3.6, 3.6, 0x2e7d32, 1.4, { k: 'dome', n: 1 });
  }

  // Great Pyramid of Khufu (11 stepped limestone courses + golden pyramidion cap!)
  const PX = -4, PZ = -6;
  for (let l = 0; l < 11; l++) {
    const s = 24 - l * 2.0;
    B(P, PX, 0.8 + l * 1.4, PZ, s, s, l % 2 ? LIMESTONE : 0xcfb27e, 1.4, { t: 1, n: 1 });
  }
  // Gleaming golden capstone!
  B(P, PX, 16.2, PZ, 2.8, 2.8, GOLD, 2.4, { k: 'cone', t: 3 });
  // Cutaway secret entrance revealing warm glowing Pharaoh chamber!
  B(P, PX, 2.2, PZ + 11.2, 2.8, 2.2, 0x3e2723, 3.2, { k: 'arch', n: 1 });
  B(P, PX, 2.4, PZ + 10.2, 1.8, 0.6, 0xffd54f, 2.2, { t: 3, n: 1 });

  // Queen's Smaller Pyramid + Tall Golden-Tipped Obelisk
  for (let l = 0; l < 5; l++) {
    B(P, 13, 0.8 + l * 1.2, -12, 9 - l * 1.6, 9 - l * 1.6, LIMESTONE, 1.2, { n: 1 });
  }
  B(P, 13, 6.8, -12, 1.4, 1.4, GOLD, 1.2, { k: 'cone', t: 3 });
  B(P, 15, 0.8, 2, 1.8, 1.8, 0xb89f72, 11.0, { n: 1 });
  B(P, 15, 11.8, 2, 1.9, 1.9, GOLD, 2.0, { k: 'cone', t: 3 });

  // Sculpted Crouching Great Sphinx (front-right at x=5, z=12!)
  const SX = 5, SZ = 12;
  B(P, SX, 0.8, SZ, 11, 5.2, 0xcab082, 3.2, { n: 1 }); // Body
  // Outstretched front paws
  B(P, SX + 6.5, 0.8, SZ - 1.8, 4.6, 1.6, 0xd8be90, 1.2, { n: 1 });
  B(P, SX + 6.5, 0.8, SZ + 1.8, 4.6, 1.6, 0xd8be90, 1.2, { n: 1 });
  // Haunches & Nemes royal headdress + sculpted face!
  B(P, SX - 4.0, 4.0, SZ, 3.2, 4.4, LIMESTONE, 2.0, { k: 'slope', ry: -Math.PI / 2, n: 1 });
  B(P, SX + 3.2, 4.0, SZ, 4.4, 5.4, 0xd8be90, 4.4, { n: 1 });
  // Blue-and-gold Nemes headdress stripes
  B(P, SX + 2.8, 6.6, SZ, 4.8, 6.2, 0x1565c0, 0.9, { n: 1 });
  B(P, SX + 2.8, 7.5, SZ, 4.6, 5.6, GOLD, 1.1, { k: 'dome', n: 1 });
  // Face eyes & tiny nose
  for (const s of [-1, 1]) B(P, SX + 5.45, 6.0, SZ + s * 1.1, 0.3, 0.7, 0x263238, 0.65, { n: 1 });

  return P;
}

/* ---------- 14. LUXURY CLIFFSIDE MODERN VILLA ---------- */
export function villaRecipe() {
  const P = [];
  const ROCK = 0x78909c;
  const WHITE = 0xfafafa;
  const WOOD = 0x8d6e63;
  const GLASS = 0x81d4fa;
  const POOL = 0x00e5ff;

  // Stepped Ocean Cliff Base
  B(P, 0, 0, 0, 36, 30, 0x1565c0, 0.6, { k: 'glass', t: 2 });
  B(P, 0, 0.6, -4, 30, 20, 0x546e7a, 6.4, { n: 1 });
  B(P, -2, 7.0, -5, 26, 18, ROCK, 3.2, { n: 1 });
  // Coastal palm trees
  for (const [tx, tz] of [[-13, 2], [12, 1], [-12, -10]]) {
    B(P, tx, 7.0, tz, 0.85, 0.85, 0x6d4c41, 4.6, { k: 'round', n: 1 });
    B(P, tx, 11.6, tz, 3.8, 3.8, 0x2e7d32, 1.4, { k: 'dome', n: 1 });
  }

  // Cantilevered Infinity Glass Pool Overhanging the Ocean!
  B(P, 4, 9.2, 6.0, 14, 7.4, WHITE, 1.2, { n: 1 });
  B(P, 4, 9.6, 6.0, 12.6, 6.2, POOL, 0.9, { k: 'glass', t: 2 });
  B(P, 4, 9.2, 9.8, 12.8, 0.35, 0xb2ebf2, 1.4, { k: 'glass', t: 2 });

  // Ground Floor: Garage with Parked Micro-Supercar + Lounge!
  B(P, -7, 10.2, -3, 12, 10, 0x455a64, 4.8, { n: 1 });
  B(P, -7, 10.2, 2.2, 8.2, 0.5, 0x263238, 3.8, { k: 'arch', n: 1 });
  // Micro red supercar peeking out!
  B(P, -7, 10.4, 2.4, 3.6, 2.2, RED, 1.3, { n: 1 });
  B(P, -7, 11.7, 2.2, 1.8, 1.6, 0x81d4fa, 0.9, { k: 'glass', t: 2 });

  // Main Cantilevered Modern White & Wood Slab Floor (y = 15.0)
  B(P, 2, 15.0, -2, 26, 14, WHITE, 0.9, { t: 1, n: 1 });
  B(P, 2, 15.0, 5.1, 25.6, 0.4, 0x263238, 1.3, { k: 'fence' });
  // Wood-slat accent living room & full glass curtain walls!
  B(P, 4, 15.9, -4, 18, 10, WOOD, 5.2, { n: 1 });
  B(P, 4, 16.0, 1.1, 16.2, 0.4, GLASS, 4.8, { k: 'glass', t: 2 });
  B(P, 13.1, 16.0, -4, 0.4, 8.4, GLASS, 4.8, { k: 'glass', t: 2 });
  // Patio firepit & glowing outdoor sofa
  B(P, -7, 15.9, 1.0, 3.6, 1.4, 0xeeeeee, 1.1, { n: 1 });
  B(P, -7, 15.9, 3.2, 1.6, 1.6, 0xff9800, 0.9, { k: 'round', t: 3 });

  // Flat Dramatic Overhanging Upper Roof + Skylight + Rooftop Deck!
  B(P, 2, 21.1, -2, 28, 16, WHITE, 1.0, { t: 1, n: 1 });
  B(P, 4, 22.1, -4, 8, 6, GLASS, 1.2, { k: 'dome', t: 2 });
  // Glowing upper soffit downlights
  for (const lx of [-8, 0, 8]) B(P, lx, 20.9, 5.2, 0.9, 0.9, 0xffe082, 0.3, { k: 'round', t: 3 });

  return P;
}

/* ---------- 15. GREEK PARTHENON ACROPOLIS ---------- */
export function parthenonRecipe() {
  const P = [];
  const MARBLE = 0xf5f0e6;
  const MARBLE_D = 0xdad0be;
  const GOLD = 0xffca28;

  // Elevated Rocky Acropolis Hill + Olive Trees!
  B(P, 0, 0, 0, 42, 30, 0x78909c, 2.4, { n: 1 });
  B(P, 0, 2.4, 0, 38, 26, 0x90a4ae, 1.8, { n: 1 });
  B(P, 0, 4.2, 0, 36, 24, 0x558b2f, 0.5, { k: 'plate' });
  for (const [tx, tz] of [[-15, 9], [15, 9], [-15, -9], [15, -9]]) {
    B(P, tx, 4.7, tz, 1.8, 1.8, 0x689f38, 3.2, { k: 'tree' });
  }

  // 3-Tiered Stepped Marble Stylobate
  for (let i = 0; i < 3; i++) {
    B(P, 0, 4.7 + i * 0.7, 0, 28 - i * 1.4, 16 - i * 1.2, i % 2 ? MARBLE_D : MARBLE, 0.7, { n: 1 });
  }
  const baseY = 6.8;

  // Full Perimeter of Fluted Cylindrical Doric Columns! (8 across front/back, 12 along sides!)
  for (let i = 0; i < 8; i++) {
    const cz = -5.6 + i * 1.6;
    for (const sx of [-1, 1]) {
      B(P, sx * 11.4, baseY, cz, 1.1, 1.1, MARBLE, 7.2, { k: 'round', t: 1, n: 1 });
      B(P, sx * 11.4, baseY + 7.2, cz, 1.4, 1.4, MARBLE_D, 0.45, { n: 1 });
    }
  }
  for (let i = 1; i < 11; i++) {
    const cx = -11.4 + i * 2.28;
    for (const sz of [-1, 1]) {
      B(P, cx, baseY, sz * 5.6, 1.1, 1.1, MARBLE, 7.2, { k: 'round', t: 1, n: 1 });
      B(P, cx, baseY + 7.2, sz * 5.6, 1.4, 1.4, MARBLE_D, 0.45, { n: 1 });
    }
  }

  // Inner Cella Sanctuary + Gleaming Golden Athena Statue inside!
  B(P, -1.5, baseY, 0, 12, 6.8, MARBLE_D, 6.6, { n: 1 });
  B(P, 4.8, baseY, 0, 1.8, 1.8, GOLD, 5.2, { k: 'round', t: 3 });
  B(P, 4.8, baseY + 5.2, 0, 1.2, 1.2, 0xffe082, 1.1, { k: 'dome', t: 3 });

  // Entablature Architrave & Carved Frieze
  B(P, 0, baseY + 7.65, 0, 24.4, 12.8, MARBLE, 1.2, { t: 1, n: 1 });
  B(P, 0, baseY + 8.85, 0, 24.8, 13.2, MARBLE_D, 0.6, { n: 1 });

  // Iconic Triangular Classical Pediments on East & West Facades!
  for (const sx of [-1, 1]) {
    for (let step = 0; step < 5; step++) {
      const pw = 12.4 - step * 2.2;
      B(P, sx * 11.4, baseY + 9.45 + step * 0.6, 0, 1.6, pw, MARBLE, 0.6, { t: 1, n: 1 });
    }
  }
  // Sloped Gable Roof Plates
  for (const s of [-1, 1]) {
    B(P, 0, baseY + 9.45, s * 3.1, 24.6, 6.2, 0x8d6e63, 2.8, { k: 'slope', ry: s > 0 ? 0 : Math.PI, n: 1 });
  }
  return P;
}
