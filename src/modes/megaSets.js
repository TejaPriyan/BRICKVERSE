import { RED, shade } from '../state.js';

// Helper to push a brick neatly
const B = (P, x, y, z, w, d, c, h = 1.2, opts = {}) => {
  P.push({ x, y, z, w, d, c, h, ...opts });
};

/* =========================================================================
 * 1. EIFFEL TOWER — Iconic multi-tier Parisian wrought-iron landmark
 *    Uses: plates, tiles, boxes, slopes, invslopes, arches, fences, rounds,
 *          cones, glass, trees, lamps, glowing beacons, French tricolor flag
 * ========================================================================= */
export function eiffelRecipe() {
  const P = [];
  const IRON1 = 0x8d6e63; // Warm bronze-iron base tone
  const IRON2 = 0x795548; // Darker wrought-iron contrast
  const IRON3 = 0xa1887f; // Lighter highlight iron
  const GRASS = 0x43a047;
  const STONE = 0xcfd8dc;
  const PATH = 0xe0e0e0;

  // Base Plaza Platform (34x34 layered plates + manicured gardens + walkways)
  B(P, 0, 0, 0, 34, 34, 0x546e7a, 0.5, { n: 1 });
  // Cross promenade stone tiles
  B(P, 0, 0.5, 0, 32, 8, PATH, 0.4, { k: 'tile' });
  B(P, 0, 0.5, 0, 8, 32, PATH, 0.4, { k: 'tile' });
  // Four manicured green lawn quadrants with flower borders
  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
      B(P, sx * 10.5, 0.5, sz * 10.5, 11, 11, GRASS, 0.4, { k: 'plate' });
      // Corner hedges & brick trees
      B(P, sx * 14, 0.9, sz * 14, 2, 2, 0x2e7d32, 3.6, { k: 'tree' });
      // Tiny colorful flower beds along walkways
      B(P, sx * 6.2, 0.9, sz * 12, 1.2, 3.2, 0x2e7d32, 0.4, { k: 'plate' });
      B(P, sx * 6.2, 1.3, sz * 11, 0.8, 0.8, RED, 0.45, { k: 'round' });
      B(P, sx * 6.2, 1.3, sz * 13, 0.8, 0.8, 0xfdd835, 0.45, { k: 'round' });
      // Parisian streetlamps
      B(P, sx * 14.5, 0.9, sz * 5.2, 1, 1, 0x455a64, 3.0, { k: 'lamp' });
      // Stone pedestal bases for the 4 Eiffel piers
      B(P, sx * 8.2, 0.5, sz * 8.2, 5.4, 5.4, STONE, 1.2, { n: 1 });
      B(P, sx * 8.2, 1.7, sz * 8.2, 4.6, 4.6, 0x90a4ae, 0.8, { n: 1 });
    }
  }
  // Center courtyard circular fountain
  B(P, 0, 0.9, 0, 5.2, 5.2, STONE, 0.6, { k: 'round', n: 1 });
  B(P, 0, 1.15, 0, 4.0, 4.0, 0x4fc3f7, 0.45, { k: 'round', t: 2, n: 1 });
  B(P, 0, 1.5, 0, 1.1, 1.1, STONE, 1.4, { k: 'round', n: 1 });
  B(P, 0, 2.9, 0, 1.2, 1.2, 0x81d4fa, 0.8, { k: 'cone', t: 2 });

  // Tier 1: Four Sweeping Curved Piers (y = 2.5 to 14.5, inward taper!)
  const t1Steps = 10;
  for (let i = 0; i < t1Steps; i++) {
    const f = i / (t1Steps - 1);
    const y = 2.5 + i * 1.2;
    const off = 8.2 - f * 3.8; // sweeps inward from 8.2 -> 4.4
    const sz = 3.4 - f * 1.0;  // pier narrows from 3.4 -> 2.4
    const col = i % 2 === 0 ? IRON1 : IRON2;
    for (const sx of [-1, 1]) {
      for (const szn of [-1, 1]) {
        B(P, sx * off, y, szn * off, sz, sz, col, 1.2, { t: 1, n: 1 });
        // Diagonal lattice buttress fins on outer corners
        if (i % 2 === 0 && i < t1Steps - 1) {
          B(P, sx * (off + sz * 0.45), y, szn * off, 0.8, 0.8, IRON3, 1.2, { k: 'slope', ry: sx > 0 ? Math.PI / 2 : -Math.PI / 2, n: 1 });
          B(P, sx * off, y, szn * (off + sz * 0.45), 0.8, 0.8, IRON3, 1.2, { k: 'slope', ry: szn > 0 ? 0 : Math.PI, n: 1 });
        }
      }
    }
    // Lower iconic curved decorative arch spans joining the 4 piers (y = 8.5..12.1)
    if (i >= 4 && i <= 6) {
      const archSpan = off * 2 - sz;
      if (archSpan > 1.5) {
        const yOff = i === 4 ? 0 : i === 5 ? 0 : 0;
        const inset = i === 4 ? 0.35 : i === 5 ? 0.18 : 0.0;
        for (const s of [-1, 1]) {
          // Horizontal iron lattice rim along each of the 4 sides
          if (i === 6) {
            B(P, 0, y + yOff, s * off, archSpan + sz, 1.0, IRON2, 1.2, { t: 1, n: 1 });
            B(P, s * off, y + yOff, 0, 1.0, archSpan + sz, IRON2, 1.2, { t: 1, n: 1 });
          } else {
            // Arch haunches using inverted slopes
            for (const end of [-1, 1]) {
              const hx = end * (off - sz * 0.8 - inset * 2.2);
              B(P, hx, y, s * off, 2.0, 1.1, IRON3, 1.2, { k: 'invslope', ry: end > 0 ? -Math.PI / 2 : Math.PI / 2, t: 1, n: 1 });
              B(P, s * off, y, hx, 1.1, 2.0, IRON3, 1.2, { k: 'invslope', ry: end > 0 ? Math.PI : 0, t: 1, n: 1 });
            }
          }
        }
      }
    }
  }

  // 1st Observation Deck (broad cantilevered platform at y = 14.5)
  B(P, 0, 14.5, 0, 12.6, 12.6, IRON2, 0.8, { t: 1, n: 1 });
  B(P, 0, 15.3, 0, 13.4, 13.4, IRON3, 0.5, { t: 1, n: 1 });
  // Railings on all 4 sides + warm glowing corner lights
  for (const s of [-1, 1]) {
    B(P, 0, 15.8, s * 6.4, 12.6, 0.4, 0x3e2723, 1.0, { k: 'fence' });
    B(P, s * 6.4, 15.8, 0, 12.6, 0.4, 0x3e2723, 1.0, { k: 'fence', ry: Math.PI / 2 });
  }
  for (const sx of [-1, 1]) for (const szn of [-1, 1]) {
    B(P, sx * 6.2, 15.8, szn * 6.2, 0.9, 0.9, 0xffe082, 0.9, { k: 'round', t: 3 });
  }
  // 1st Deck Café Pavilion (translucent glass windows!)
  B(P, 0, 15.8, 0, 9.2, 9.2, IRON1, 1.4, { t: 1, n: 1 });
  B(P, 0, 15.8, 4.7, 6.4, 0.4, 0xffe082, 1.1, { k: 'glass', t: 2 });
  B(P, 0, 15.8, -4.7, 6.4, 0.4, 0xffe082, 1.1, { k: 'glass', t: 2 });
  B(P, 4.7, 15.8, 0, 0.4, 6.4, 0xffe082, 1.1, { k: 'glass', t: 2 });
  B(P, -4.7, 15.8, 0, 0.4, 6.4, 0xffe082, 1.1, { k: 'glass', t: 2 });
  B(P, 0, 17.2, 0, 9.8, 9.8, IRON2, 0.5, { t: 1, n: 1 });

  // Tier 2: Tapered Mid Lattice (y = 17.7 to 28.5)
  const t2Steps = 9;
  for (let i = 0; i < t2Steps; i++) {
    const f = i / (t2Steps - 1);
    const y = 17.7 + i * 1.2;
    const off = 3.8 - f * 1.85; // 3.8 -> 1.95
    const sz = 2.0 - f * 0.55;  // 2.0 -> 1.45
    const col = i % 2 === 0 ? IRON1 : IRON2;
    for (const sx of [-1, 1]) for (const szn of [-1, 1]) {
      B(P, sx * off, y, szn * off, sz, sz, col, 1.2, { t: 1, n: 1 });
    }
    // Cross-bracing rings every 3 layers
    if (i % 3 === 1) {
      const span = off * 2;
      for (const s of [-1, 1]) {
        B(P, 0, y + 0.3, s * off, span, 0.55, IRON3, 0.6, { t: 1, n: 1 });
        B(P, s * off, y + 0.3, 0, 0.55, span, IRON3, 0.6, { t: 1, n: 1 });
      }
    }
  }

  // 2nd Observation Deck (y = 28.5)
  B(P, 0, 28.5, 0, 7.6, 7.6, IRON2, 0.7, { t: 1, n: 1 });
  B(P, 0, 29.2, 0, 8.2, 8.2, IRON3, 0.45, { t: 1, n: 1 });
  for (const s of [-1, 1]) {
    B(P, 0, 29.65, s * 3.85, 7.4, 0.35, 0x3e2723, 0.9, { k: 'fence' });
    B(P, s * 3.85, 29.65, 0, 7.4, 0.35, 0x3e2723, 0.9, { k: 'fence', ry: Math.PI / 2 });
  }
  for (const sx of [-1, 1]) for (const szn of [-1, 1]) {
    B(P, sx * 3.7, 29.7, szn * 3.7, 0.65, 0.65, 0xffe082, 0.75, { k: 'round', t: 3 });
  }

  // Tier 3: Slender Upper Shaft (y = 29.65 to 41.65)
  const t3Steps = 10;
  for (let i = 0; i < t3Steps; i++) {
    const f = i / (t3Steps - 1);
    const y = 29.65 + i * 1.2;
    const w = 3.6 - f * 1.65;
    const col = i % 2 ? IRON1 : IRON2;
    B(P, 0, y, 0, w, w, col, 1.2, { t: 1, n: 1 });
    if (i % 3 === 0) {
      // Sparkling golden Eiffel light accents!
      for (const s of [-1, 1]) {
        B(P, s * (w / 2 + 0.08), y + 0.6, 0, 0.25, 0.45, 0xffd54f, 0.35, { t: 3, n: 1 });
        B(P, 0, y + 0.6, s * (w / 2 + 0.08), 0.45, 0.25, 0xffd54f, 0.35, { t: 3, n: 1 });
      }
    }
  }

  // Summit Observation Room & Golden Dome Lantern (y = 41.65)
  B(P, 0, 41.65, 0, 3.6, 3.6, IRON3, 0.6, { t: 1, n: 1 });
  B(P, 0, 42.25, 0, 2.8, 2.8, 0x81d4fa, 1.8, { k: 'glass', t: 2 });
  B(P, 0, 42.4, 0, 1.4, 1.4, 0xfff176, 1.4, { k: 'round', t: 3 });
  B(P, 0, 44.05, 0, 3.1, 3.1, IRON2, 0.6, { k: 'round', n: 1 });
  B(P, 0, 44.65, 0, 2.6, 2.6, IRON3, 1.4, { k: 'dome', n: 1 });

  // Antenna Spire & Blinking Red Aviation Beacon
  B(P, 0, 46.0, 0, 1.4, 1.4, 0x90a4ae, 2.4, { k: 'cone', n: 1 });
  B(P, 0, 48.4, 0, 0.7, 0.7, 0xcfd8dc, 2.2, { k: 'cone', n: 1 });
  B(P, 0, 50.6, 0, 0.65, 0.65, 0xff1744, 0.7, { k: 'round', t: 3 });
  // Small French Tricolor Flag
  B(P, 0.1, 49.0, 0, 1, 1, 0x1e88e5, 0.7, { fl: 1 });
  B(P, 0.9, 49.0, 0, 1, 1, 0xffffff, 0.7, { fl: 1 });
  B(P, 1.7, 49.0, 0, 1, 1, RED, 0.7, { fl: 1 });

  return P;
}

/* =========================================================================
 * 2. GREAT WALL OF CHINA — Sweeping mountain-crest fortress wall
 *    Uses: terraced terrain boxes/plates, pine trees, stone-bond courses,
 *          stepped walkways, crenellated battlements, 3 authentic watchtowers
 *          with upturned layered slope eaves, red trims, lanterns & banners
 * ========================================================================= */
export function greatWallRecipe() {
  const P = [];
  const STONE1 = 0xb0a999; // Warm granite-tan stone
  const STONE2 = 0x958f82; // Shaded course stone
  const STONE3 = 0xc9c3b6; // Light capstone
  const ROOF = 0x455a64;   // Dark slate clay roof tiles
  const ROOF_TRIM = 0x78909c;
  const EARTH = 0x6d4c41;
  const GRASS1 = 0x4caf50;
  const GRASS2 = 0x2e7d32;

  // Compute mountain ridge elevation smoothly along X (-24..+24)
  const pathZ = x => Math.sin(x * 0.11) * 7.5;
  const hillH = x => Math.max(1.2, Math.round((3.5 + 2.8 * Math.sin((x + 12) * 0.14) + 1.8 * Math.cos(x * 0.23)) / 1.2) * 1.2);

  // Rich terraced mountain hillside base (48x30 footprint in 4x4 terrain chunks)
  for (let gx = -24; gx <= 24; gx += 4) {
    const ridgeZ = pathZ(gx);
    const peakY = hillH(gx);
    for (let gz = -14; gz <= 14; gz += 4) {
      const dist = Math.abs(gz - ridgeZ);
      const drop = Math.floor(dist / 3.2) * 1.2;
      const yTop = Math.max(0.8, peakY - drop);
      const rock = dist > 9 && (Math.abs(gx + gz) % 8 === 0);
      B(P, gx, 0, gz, 4, 4, rock ? 0x78909c : (yTop > 5.0 ? EARTH : GRASS2), yTop, { n: 1 });
      B(P, gx, yTop, gz, 4, 4, rock ? 0x90a4ae : ((gx + gz) % 8 === 0 ? GRASS1 : 0x388e3c), 0.4, { k: 'plate' });
      // Scattered lush pine trees on slopes away from the wall
      if (dist > 6.0 && dist < 13.5 && ((gx * 7 + gz * 13) % 5 === 0)) {
        B(P, gx + 0.5, yTop + 0.4, gz - 0.5, 2, 2, GRASS2, 3.6, { k: 'tree' });
      }
    }
  }

  // Sweeping S-Curve Stone Wall with stepped walkway & dual battlements
  const towerXs = [-18, 0, 18];
  for (let x = -22; x <= 22; x += 2) {
    const z = Math.round(pathZ(x) * 2) / 2;
    const zNext = Math.round(pathZ(x + 2) * 2) / 2;
    const yaw = Math.atan2(-(zNext - z), 2);
    const baseH = hillH(x) + 0.4;
    const wallTop = baseH + 3.6;

    // Wall foundation & staggered stone courses
    B(P, x, baseH - 1.2, z, 2.4, 4.4, STONE2, 2.4, { t: 1, n: 1, ry: yaw });
    B(P, x, baseH + 1.2, z, 2.4, 4.0, STONE1, 2.4, { t: 1, n: 1, ry: yaw });
    // Smooth stepped walkway surface
    B(P, x, wallTop, z, 2.4, 3.2, STONE3, 0.4, { k: 'tile', ry: yaw });

    // Skip battlements right inside watchtower footprints
    const inTower = towerXs.some(tx => Math.abs(x - tx) <= 2.4);
    if (!inTower) {
      const merlon = ((x / 2) | 0) % 2 === 0;
      for (const s of [-1, 1]) {
        const ox = x + Math.sin(yaw) * s * 1.75;
        const oz = z + Math.cos(yaw) * s * 1.75;
        // Continuous low parapet wall aligned flush with curved wall
        B(P, ox, wallTop + 0.4, oz, 2.2, 0.7, STONE1, 0.75, { t: 1, n: !merlon, ry: yaw });
        // Crenellated raised battlement blocks (merlons!)
        if (merlon) {
          B(P, ox, wallTop + 1.15, oz, 1.5, 0.75, STONE3, 0.9, { t: 1, n: 0, ry: yaw });
        }
      }
      // Subtle wall arrow-slit windows rotated flush with curved wall
      if (((x / 2) | 0) % 3 === 0) {
        const sxOff = Math.sin(yaw) * 2.08;
        const szOff = Math.cos(yaw) * 2.08;
        B(P, x + sxOff, baseH + 2.0, z + szOff, 0.55, 0.25, 0x263238, 0.9, { n: 1, ry: yaw });
        B(P, x - sxOff, baseH + 2.0, z - szOff, 0.55, 0.25, 0x263238, 0.9, { n: 1, ry: yaw });
      }
    }
  }

  // Three Authentic Imperial Watchtowers perched on ridge peaks!
  towerXs.forEach((tx, idx) => {
    const tz = Math.round(pathZ(tx) * 2) / 2;
    const baseY = hillH(tx) + 0.4;
    const isCenter = idx === 1;
    const tw = isCenter ? 8.2 : 6.8;
    const td = isCenter ? 8.2 : 6.8;

    // Lower battered fortress stone plinth
    B(P, tx, baseY - 1.2, tz, tw, td, STONE2, 4.8, { t: 1, n: 1 });
    // Recessed ground arched tunnels on E/W sides for the wall path!
    B(P, tx, baseY + 3.6, tz, tw + 0.5, td + 0.5, STONE3, 0.6, { t: 1, n: 1 });
    // Upper crenellated watch terrace
    for (const sx of [-1, 1]) {
      for (const szn of [-1, 1]) {
        B(P, tx + sx * (tw / 2 - 0.6), baseY + 4.2, tz + szn * (td / 2 - 0.6), 1.3, 1.3, STONE3, 1.1, { t: 1 });
      }
    }
    // Red imperial columns + dark arched observation chamber
    const chY = baseY + 4.2;
    const cw = tw - 2.0;
    const cd = td - 2.0;
    B(P, tx, chY, tz, cw, cd, STONE1, 2.8, { t: 1, n: 1 });
    // Dark recessed arrow windows + glowing golden interior core!
    for (const s of [-1, 1]) {
      B(P, tx, chY + 0.8, tz + s * (cd / 2 + 0.08), 1.4, 0.25, 0x263238, 1.4, { n: 1 });
      B(P, tx + s * (cw / 2 + 0.08), chY + 0.8, tz, 0.25, 1.4, 0x263238, 1.4, { n: 1 });
      // Red corner pillar accents
      B(P, tx + s * (cw / 2 + 0.05), chY, tz + (cd / 2 + 0.05), 0.7, 0.7, RED, 2.8, { n: 1 });
      B(P, tx + s * (cw / 2 + 0.05), chY, tz - (cd / 2 + 0.05), 0.7, 0.7, RED, 2.8, { n: 1 });
      // Hanging warm imperial golden lanterns under eaves (4 corners!)
      for (const lz of [-1, 1]) {
        B(P, tx + s * (cw / 2 + 0.65), chY + 2.1, tz + lz * (cd / 2 + 0.65), 0.65, 0.65, 0xffd54f, 0.85, { k: 'round', t: 3 });
      }
    }

    // Overhanging Upturned Chinese Clay-Tile Roof (layered invslope + slope + ridge!)
    const rY = chY + 2.8;
    B(P, tx, rY, tz, cw + 2.8, cd + 2.8, ROOF, 0.65, { n: 1 });
    for (const s of [-1, 1]) {
      // Sweeping sloped eaves sloping cleanly outward on all 4 sides
      B(P, tx, rY + 0.65, tz + s * (cd / 2 + 0.9), cw + 2.6, 1.4, ROOF, 0.95, { k: 'slope', ry: s > 0 ? 0 : Math.PI, n: 1 });
      B(P, tx + s * (cw / 2 + 0.9), rY + 0.65, tz, cd + 2.6, 1.4, ROOF, 0.95, { k: 'slope', ry: s > 0 ? Math.PI / 2 : -Math.PI / 2, n: 1 });
      // Upturned ornamental corner finials
      B(P, tx + s * (cw / 2 + 1.55), rY + 0.6, tz + (cd / 2 + 1.55), 0.9, 0.9, 0xfdd835, 0.7, { k: 'slope', ry: s > 0 ? -Math.PI / 2 : 0, n: 1 });
      B(P, tx + s * (cw / 2 + 1.55), rY + 0.6, tz - (cd / 2 + 1.55), 0.9, 0.9, 0xfdd835, 0.7, { k: 'slope', ry: s > 0 ? Math.PI : Math.PI / 2, n: 1 });
    }
    B(P, tx, rY + 1.6, tz, cw - 0.2, cd - 0.2, ROOF_TRIM, 0.85, { n: 1 });
    B(P, tx, rY + 2.45, tz, cw - 2.0, cd - 2.0, ROOF, 0.85, { n: 1 });
    // Center imperial ridge beam + golden spire on center tower
    B(P, tx, rY + 3.3, tz, cw - 1.6, 0.9, 0xfdd835, 0.65, { n: 1 });
    if (isCenter) {
      B(P, tx, rY + 3.95, tz, 1.2, 1.2, 0xffc107, 1.6, { k: 'cone', t: 3 });
      B(P, tx + 0.1, rY + 4.4, tz, 1, 1, RED, 0.9, { fl: 1 });
    } else {
      B(P, tx + 0.1, rY + 3.6, tz, 1, 1, 0xff9800, 0.9, { fl: 1 });
    }
  });

  // Grand Lower Gate Arch at east end (x = 22.5)
  const gzEnd = Math.round(pathZ(22) * 2) / 2;
  const gyEnd = hillH(22) + 0.4;
  B(P, 23.0, gyEnd, gzEnd, 2.2, 5.2, RED, 3.6, { k: 'arch', ry: Math.PI / 2 });
  B(P, 23.0, gyEnd + 3.6, gzEnd, 3.2, 6.2, ROOF, 0.7, { n: 1 });

  return P;
}

/* =========================================================================
 * 3. BRICK MAN — Collector Flagship Giant Minifigure Statue Set
 *    Uses: pedestal plinth, dual-molded shoes, cuffed pants, belt & buckle,
 *          collared jacket over shirt + tie + badge, backpack with bedroll,
 *          bent arms & C-grip hands holding brick coffee cup & wrench,
 *          cylindrical yellow head with 3D eyes/brows/smile, baseball cap!
 * ========================================================================= */
export function manRecipe() {
  const P = [];
  const SKIN = 0xfdd835;   // Classic bright brick yellow
  const JACKET = 0x1e88e5; // Royal blue builder jacket
  const SHIRT = 0xffffff;
  const PANTS = 0x37474f;  // Charcoal denim pants
  const SHOE = 0x263238;
  const CAP = RED;
  const BROWN = 0x6d4c41;
  const GOLD = 0xffc107;

  // Collector Display Pedestal Plinth (circular + square beveled base)
  B(P, 0, 0, 0, 14, 12, 0x212121, 0.8, { n: 1 });
  B(P, 0, 0.8, 0, 13, 11, 0x455a64, 0.6, { k: 'tile' });
  B(P, 0, 0.8, 0, 11.4, 9.4, 0x37474f, 0.4, { k: 'plate' });
  // Golden collector name-plaque tile on front slope
  B(P, 0, 0.45, 6.3, 4.4, 1.4, GOLD, 0.8, { k: 'slope', ry: 0, t: 3 });

  // Dual-Molded Shoes & Boots (left & right feet centered at z = 0.8 forward)
  for (const s of [-1, 1]) {
    const fx = s * 2.4;
    // White rubber sneaker sole plate
    B(P, fx, 1.2, 0.8, 3.6, 5.4, 0xffffff, 0.5, { n: 1 });
    // Main boot body
    B(P, fx, 1.7, 0.6, 3.6, 5.0, SHOE, 1.3, { n: 1 });
    // Rounded sloped toe box
    B(P, fx, 1.7, 3.1, 3.4, 1.2, 0x455a64, 1.0, { k: 'slope', ry: 0, n: 1 });
    // Lace detail strip
    B(P, fx, 2.55, 1.8, 1.8, 0.8, 0xffffff, 0.35, { k: 'tile' });
    // Denim leg cuffs
    B(P, fx, 3.0, 0, 3.7, 3.8, 0x546e7a, 0.7, { n: 1 });
    // Legs (stacked pants courses)
    for (let l = 0; l < 6; l++) {
      B(P, fx, 3.7 + l * 1.2, 0, 3.6, 3.6, shade(PANTS, l), 1.2, { n: 1 });
    }
    // Side pocket brick detail
    B(P, fx + s * 1.9, 8.2, 0, 0.4, 2.0, 0x455a64, 1.8, { n: 1 });
  }

  // Hips, Belt & Brass Buckle (y = 10.9..12.6)
  B(P, 0, 10.9, 0, 8.6, 3.8, PANTS, 1.2, { n: 1 });
  B(P, 0, 12.1, 0, 8.8, 4.0, BROWN, 0.65, { n: 1 });
  B(P, 0, 12.05, 2.05, 1.6, 0.4, GOLD, 0.8, { t: 3, n: 1 });

  // Detailed Torso — Layered Jacket, Shirt, Red Tie, Buttons & Badge (y = 12.75..21.15)
  for (let l = 0; l < 7; l++) {
    const y = 12.75 + l * 1.2;
    const tw = 8.6 + (l > 1 ? 0.4 : 0); // subtle tapered broad shoulders
    B(P, 0, y, 0, tw, 4.0, l % 2 ? JACKET : shade(JACKET, 1), 1.2, { t: 1, n: l < 6 });
  }
  // White button-down shirt V-front & lapel collars
  B(P, 0, 14.5, 2.06, 2.6, 0.35, SHIRT, 6.2, { n: 1 });
  // Red necktie!
  B(P, 0, 15.2, 2.28, 0.9, 0.25, RED, 4.8, { n: 1 });
  B(P, 0, 14.5, 2.28, 1.0, 0.28, RED, 0.75, { k: 'slope', ry: 0, n: 1 });
  // Jacket lapels on either side
  for (const s of [-1, 1]) {
    B(P, s * 1.8, 19.3, 2.15, 1.2, 0.35, 0x1565c0, 1.9, { n: 1 });
    // Front jacket buttons
    B(P, s * 1.8, 16.0, 2.18, 0.55, 0.25, GOLD, 0.55, { k: 'round', n: 1 });
    B(P, s * 1.8, 14.4, 2.18, 0.55, 0.25, GOLD, 0.55, { k: 'round', n: 1 });
  }
  // Golden chest builder badge
  B(P, 2.75, 18.2, 2.16, 1.2, 0.25, GOLD, 1.2, { t: 3, n: 1 });
  // Shoulder trim stripe
  B(P, 0, 21.15, 0, 9.2, 4.1, 0x1565c0, 0.45, { k: 'plate' });

  // Detailed Hiker/Builder Backpack on the back (z = -2.8)
  B(P, 0, 14.0, -3.1, 6.2, 2.4, 0xef6c00, 5.8, { n: 1 });
  B(P, 0, 19.8, -3.1, 6.4, 2.6, 0xe65100, 0.7, { k: 'slope', ry: Math.PI, n: 1 });
  // Backpack pocket & golden clasp
  B(P, 0, 14.8, -4.45, 4.2, 0.65, 0xfb8c00, 2.6, { n: 1 });
  B(P, 0, 16.8, -4.85, 0.9, 0.25, GOLD, 0.7, { n: 1 });
  // Rolled camping pad cylinder strapped horizontally across top of backpack
  B(P, 3.2, 21.55, -3.1, 1.8, 1.8, 0x43a047, 6.4, { k: 'round', rz: Math.PI / 2, n: 1 });

  // Arms & Classic Brick C-Hands (Right arm raised slightly holding a Wrench, Left arm holding a Coffee Mug!)
  // LEFT ARM (+X side) — holding a hot brick Coffee Mug
  B(P, 5.6, 19.6, 0, 2.4, 2.8, JACKET, 2.2, { t: 1, n: 1 });
  B(P, 5.8, 17.0, 0.5, 2.3, 2.6, JACKET, 2.7, { t: 1, n: 1 });
  B(P, 5.8, 15.8, 1.9, 2.2, 2.4, 0x1565c0, 1.4, { n: 1 }); // Wrist cuff
  B(P, 5.8, 15.6, 3.6, 2.0, 1.6, SKIN, 1.8, { k: 'round', n: 1 }); // Hand
  // Tiny White Coffee Cup with dark coffee top & steam puff!
  B(P, 5.8, 16.0, 4.9, 1.3, 1.3, 0xffffff, 1.5, { k: 'round', n: 1 });
  B(P, 5.8, 17.45, 4.9, 1.1, 1.1, 0x4e342e, 0.2, { k: 'round', n: 1 });
  B(P, 5.8, 18.0, 4.9, 0.55, 0.55, 0xeceff1, 0.5, { k: 'round', t: 2 });

  // RIGHT ARM (-X side) — waving & holding a Brick Wrench!
  B(P, -5.6, 19.6, 0, 2.4, 2.8, JACKET, 2.2, { t: 1, n: 1 });
  B(P, -6.0, 17.2, 0.8, 2.3, 2.6, JACKET, 2.8, { t: 1, n: 1 });
  B(P, -6.0, 16.6, 2.5, 2.1, 2.1, 0x1565c0, 1.4, { n: 1 }); // Wrist cuff
  B(P, -6.0, 16.5, 4.1, 2.0, 1.6, SKIN, 1.8, { k: 'round', n: 1 }); // Hand
  // Silver Brick Wrench held upright
  B(P, -6.0, 15.8, 5.2, 0.65, 0.45, 0xb0bec5, 4.8, { n: 1 });
  B(P, -6.0, 20.5, 5.2, 1.6, 0.6, 0x90a4ae, 1.1, { k: 'arch', n: 1 });

  // Neck Collar Cylinder
  B(P, 0, 21.6, 0, 3.8, 3.8, SKIN, 1.1, { k: 'round', n: 1 });

  // Classic Cylindrical Minifigure Head (with subtle ears, 3D face bricks!)
  B(P, 0, 22.7, 0, 6.2, 6.2, SKIN, 5.2, { k: 'round', n: 1 });
  // Top head stud (partially hidden under cap)
  B(P, 0, 27.9, 0, 3.0, 3.0, SKIN, 0.8, { k: 'round', n: 1 });
  // Ears
  B(P, -3.15, 25.0, 0, 0.6, 1.1, SKIN, 1.5, { n: 1 });
  B(P, 3.15, 25.0, 0, 0.6, 1.1, SKIN, 1.5, { n: 1 });
  // 3D Face features: expressive eyebrows, eyes with white glint, rosy cheeks & cheerful smile!
  for (const s of [-1, 1]) {
    B(P, s * 1.35, 26.6, 2.95, 1.3, 0.35, 0x3e2723, 0.35, { n: 1 }); // Brow
    B(P, s * 1.3, 25.25, 2.95, 0.9, 0.35, 0x111111, 1.0, { n: 1 });   // Eye
    B(P, s * 1.1, 25.8, 3.12, 0.32, 0.15, 0xffffff, 0.32, { n: 1 });  // Eye glint!
    B(P, s * 2.1, 24.45, 2.75, 0.65, 0.25, 0xffab91, 0.42, { n: 1 }); // Rosy cheek
  }
  // Happy curved smile made of 3 bricks
  B(P, 0, 23.65, 3.05, 1.9, 0.32, 0x111111, 0.38, { n: 1 });
  B(P, -1.25, 23.95, 2.88, 0.65, 0.32, 0x111111, 0.38, { n: 1 });
  B(P, 1.25, 23.95, 2.88, 0.65, 0.32, 0x111111, 0.38, { n: 1 });

  // Detailed Sculpted Baseball Cap + Back Hair + Button on top!
  B(P, 0, 27.6, -0.1, 6.8, 6.8, CAP, 1.4, { k: 'round', n: 1 });
  B(P, 0, 29.0, -0.1, 6.6, 6.6, CAP, 1.7, { k: 'dome', n: 1 });
  // White front embroidered cap panel
  B(P, 0, 27.9, 3.0, 2.8, 0.65, 0xffffff, 1.2, { n: 1 });
  B(P, 0, 28.2, 3.35, 0.9, 0.2, GOLD, 0.65, { t: 3, n: 1 });
  // Curved forward cap visor/brim
  B(P, 0, 27.45, 4.15, 5.4, 3.2, 0xc62828, 0.45, { k: 'tile' });
  // Top cap button
  B(P, 0, 30.6, -0.1, 0.9, 0.9, 0xffffff, 0.45, { k: 'round', n: 1 });
  // Back hair tufts under cap
  B(P, 0, 25.4, -3.0, 5.0, 0.7, BROWN, 2.1, { n: 1 });
  B(P, 0, 24.4, -2.9, 3.8, 0.6, BROWN, 1.1, { n: 1 });

  return P;
}

/* =========================================================================
 * 4. GRAND MODULAR DETAIL BUILDING — Creator Expert Corner Café & Loft
 *    Uses: tiled sidewalk, lamp, bench, hydrant, mailbox, umbrella table,
 *          striped awning, arched door, interior furniture, flower boxes,
 *          balcony fences, bay window corbels (invslope), mansard roof slopes,
 *          dormers, chimney smoke, rooftop garden, skylight dome & water tower!
 * ========================================================================= */
export function buildingRecipe() {
  const P = [];
  const SIDEWALK = 0xcfd8dc;
  const WALL1 = 0x546e7a;   // Ground floor stone café facade
  const WALL2 = 0xd77a61;   // 2nd floor warm terracotta brick
  const WALL3 = 0x80cbc4;   // 3rd floor sage mint loft
  const TRIM = 0xfff8e1;    // Cream architectural moldings
  const ROOF = 0x37474f;    // Slate mansard roof
  const WOOD = 0x6d4c41;

  // Street Sidewalk Baseplate (26x24 checkered paving!)
  B(P, 0, 0, 0, 26, 24, 0x90a4ae, 0.5, { n: 1 });
  for (let x = -11; x <= 11; x += 2) {
    for (let z = -10; z <= 10; z += 2) {
      B(P, x, 0.5, z, 2, 2, ((x + z) / 2) % 2 === 0 ? SIDEWALK : 0xb0bec5, 0.4, { k: 'tile' });
    }
  }
  // Street furniture on front sidewalk (z = 8..11)
  B(P, -9.5, 0.9, 9.8, 1, 1, 0x455a64, 3.0, { k: 'lamp' });
  B(P, 9.5, 0.9, 9.8, 1, 1, 0x455a64, 3.0, { k: 'lamp' });
  // Red fire hydrant
  B(P, -11.2, 0.9, 8.8, 0.8, 0.8, RED, 1.3, { k: 'round', n: 1 });
  B(P, -11.2, 2.2, 8.8, 0.95, 0.95, 0xc62828, 0.4, { k: 'dome', n: 1 });
  // Blue mailbox
  B(P, 11.2, 0.9, 8.6, 1.1, 1.0, 0x1e88e5, 2.0, { n: 1 });
  B(P, 11.2, 2.9, 8.6, 1.1, 1.0, 0x1565c0, 0.5, { k: 'dome', n: 1 });
  // Wooden park bench
  B(P, -7.2, 0.9, 8.6, 3.0, 1.1, WOOD, 0.65, { n: 1 });
  B(P, -7.2, 1.55, 8.2, 3.0, 0.35, 0x8d6e63, 1.1, { n: 1 });
  // Outdoor Café Table + Striped Umbrella Dome + 2 Chairs
  B(P, 6.2, 0.9, 8.8, 1.6, 1.6, 0xffffff, 1.3, { k: 'round', n: 1 });
  B(P, 6.2, 2.2, 8.8, 0.25, 0.25, 0x90a4ae, 2.2, { k: 'round', n: 1 });
  B(P, 6.2, 4.3, 8.8, 4.0, 4.0, RED, 1.0, { k: 'dome', n: 1 });
  B(P, 4.6, 0.9, 8.8, 0.9, 0.9, WOOD, 0.9, { n: 1 });
  B(P, 7.8, 0.9, 8.8, 0.9, 0.9, WOOD, 0.9, { n: 1 });
  // Potted sidewalk shrub
  B(P, -10.5, 0.9, 2.0, 2, 2, 0x43a047, 3.6, { k: 'tree' });
  B(P, 10.5, 0.9, 2.0, 2, 2, 0x43a047, 3.6, { k: 'tree' });

  // ---------- GROUND FLOOR: Parisian Bakery & Café (y = 0.9..8.1) ----------
  const BW = 16, BD = 14, FZ = -1.5;
  // Base plinth trim
  B(P, 0, 0.9, FZ, BW + 0.4, BD + 0.4, 0x37474f, 0.9, { n: 1 });
  // Interior hollow floor slab
  B(P, 0, 0.9, FZ, BW - 1, BD - 1, 0xffe0b2, 0.4, { k: 'tile' });
  // Side & back walls (with window cutouts!)
  for (let l = 0; l < 5; l++) {
    const y = 1.8 + l * 1.2;
    const c = l % 2 ? WALL1 : 0x455a64;
    // Back wall
    B(P, 0, y, FZ - BD / 2 + 0.5, BW, 1.2, c, 1.2, { t: 1, n: 1 });
    // Left & Right walls
    B(P, -BW / 2 + 0.5, y, FZ, 1.0, 1.2, c, 1.2, { t: 1, n: 1 });
    B(P, BW / 2 - 0.5, y, FZ, 1.0, 1.2, c, 1.2, { t: 1, n: 1 });
  }
  // Front Storefront Facade (z = FZ + BD/2 - 0.5 = 5.0)
  const frontZ = FZ + BD / 2 - 0.5;
  // Corner pillars
  B(P, -7.2, 1.8, frontZ, 1.6, 1.2, 0x37474f, 6.0, { n: 1 });
  B(P, 7.2, 1.8, frontZ, 1.6, 1.2, 0x37474f, 6.0, { n: 1 });
  B(P, 0, 1.8, frontZ, 1.4, 1.2, 0x37474f, 6.0, { n: 1 });
  // Wooden arched café entrance door (left side)
  B(P, -3.6, 1.8, frontZ, 3.6, 1.2, WOOD, 5.4, { k: 'arch', n: 1 });
  // Door brass knob
  B(P, -2.9, 3.6, frontZ + 0.65, 0.35, 0.25, 0xffc107, 0.35, { k: 'round', t: 3 });
  // Tall translucent storefront display window (right side)
  B(P, 3.6, 1.8, frontZ, 5.6, 0.5, 0x81d4fa, 4.6, { k: 'glass', t: 2 });
  B(P, 3.6, 1.8, frontZ + 0.25, 5.8, 0.9, TRIM, 0.8, { n: 1 });
  // Interior Bakery Counter & Bread/Espresso micro-bricks visible through window!
  B(P, 3.6, 1.3, FZ + 1.5, 5.0, 1.4, WOOD, 1.8, { n: 1 });
  B(P, 2.2, 3.1, FZ + 1.5, 1.1, 0.9, 0x212121, 1.1, { n: 1 }); // Espresso machine
  B(P, 4.6, 3.1, FZ + 1.5, 1.4, 0.8, 0xffb74d, 0.65, { k: 'round', n: 1 }); // Croissant tray
  // Red & White Striped Brick Awning sloping down toward street (+Z)
  for (let i = 0; i < 6; i++) {
    B(P, 1.2 + i * 0.95, 5.5, frontZ + 1.25, 0.92, 1.8, i % 2 === 0 ? RED : 0xffffff, 0.95, { k: 'slope', ry: 0, n: 1 });
  }
  // Golden hanging Café Sign above door
  B(P, -3.6, 6.2, frontZ + 1.35, 2.8, 0.4, 0xffc107, 1.2, { t: 3, n: 1 });
  // Cornice divider slab between Floor 1 & Floor 2
  B(P, 0, 7.8, FZ, BW + 1.0, BD + 1.0, TRIM, 0.8, { n: 1 });

  // ---------- 2ND FLOOR: Terracotta Brick Apartment (y = 8.6..15.8) ----------
  for (let l = 0; l < 6; l++) {
    const y = 8.6 + l * 1.2;
    const c = l % 2 ? WALL2 : shade(WALL2, 1);
    B(P, 0, y, FZ - BD / 2 + 0.5, BW, 1.2, c, 1.2, { t: 1, n: 1 });
    B(P, -BW / 2 + 0.5, y, FZ, 1.0, 1.2, c, 1.2, { t: 1, n: 1 });
    B(P, BW / 2 - 0.5, y, FZ, 1.0, 1.2, c, 1.2, { t: 1, n: 1 });
    // Front wall segments leaving 3 tall window openings at x = -4.6, 0, +4.6
    for (const px of [-7.0, -2.3, 2.3, 7.0]) {
      B(P, px, y, frontZ, 2.0, 1.2, c, 1.2, { t: 1, n: 1 });
    }
    if (l === 0 || l === 5) {
      B(P, 0, y, frontZ, BW, 1.2, c, 1.2, { t: 1, n: 1 });
    }
    // Corner stone quoin accents alternating
    if (l % 2 === 0) {
      for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
        B(P, sx * (BW / 2 - 0.1), y, FZ + sz * (BD / 2 - 0.1), 1.3, 1.3, TRIM, 1.2, { n: 1 });
      }
    }
  }
  // 2nd Floor Recessed Glass Windows + White Sills + Flower Boxes + Balcony!
  for (const wx of [-4.6, 0, 4.6]) {
    B(P, wx, 9.8, frontZ - 0.15, 2.6, 0.45, 0x81d4fa, 4.6, { k: 'glass', t: 2 });
    B(P, wx, 9.8, frontZ + 0.65, 2.9, 0.7, TRIM, 0.45, { n: 1 });
    // Colorful flower boxes on side windows
    if (wx !== 0) {
      B(P, wx, 10.25, frontZ + 0.75, 2.5, 0.6, WOOD, 0.55, { n: 1 });
      B(P, wx - 0.7, 10.8, frontZ + 0.75, 0.55, 0.55, 0xff4081, 0.45, { k: 'round' });
      B(P, wx, 10.8, frontZ + 0.75, 0.55, 0.55, 0xfdd835, 0.45, { k: 'round' });
      B(P, wx + 0.7, 10.8, frontZ + 0.75, 0.55, 0.55, 0x43a047, 0.45, { k: 'round' });
      // Side blue window shutters
      B(P, wx - 1.55, 10.1, frontZ + 0.62, 0.55, 0.25, 0x1e88e5, 4.0, { n: 1 });
      B(P, wx + 1.55, 10.1, frontZ + 0.62, 0.55, 0.25, 0x1e88e5, 4.0, { n: 1 });
    }
  }
  // Center wrought-iron balcony with invslope corbels projecting outward (+Z)
  B(P, 0, 8.6, frontZ + 1.3, 4.4, 1.8, TRIM, 0.55, { n: 1 });
  B(P, -1.6, 7.6, frontZ + 1.0, 0.8, 1.0, TRIM, 1.0, { k: 'invslope', ry: 0, n: 1 });
  B(P, 1.6, 7.6, frontZ + 1.0, 0.8, 1.0, TRIM, 1.0, { k: 'invslope', ry: 0, n: 1 });
  B(P, 0, 9.15, frontZ + 2.05, 4.4, 0.3, 0x263238, 1.3, { k: 'fence' });
  // Interior furniture glimpse on floor 2
  B(P, -4.0, 8.6, FZ - 1.0, 4.0, 2.4, 0xef5350, 1.1, { n: 1 }); // Cozy bed
  B(P, 4.2, 8.6, FZ - 1.5, 3.0, 1.2, WOOD, 3.6, { n: 1 });      // Bookshelf

  // Cornice divider slab between Floor 2 & Floor 3
  B(P, 0, 15.8, FZ, BW + 1.2, BD + 1.2, TRIM, 0.8, { n: 1 });

  // ---------- 3RD FLOOR: Sage Mint Loft Studio (y = 16.6..22.6) ----------
  for (let l = 0; l < 5; l++) {
    const y = 16.6 + l * 1.2;
    const c = l % 2 ? WALL3 : shade(WALL3, 1);
    B(P, 0, y, FZ - BD / 2 + 0.5, BW, 1.2, c, 1.2, { t: 1, n: 1 });
    B(P, -BW / 2 + 0.5, y, FZ, 1.0, 1.2, c, 1.2, { t: 1, n: 1 });
    B(P, BW / 2 - 0.5, y, FZ, 1.0, 1.2, c, 1.2, { t: 1, n: 1 });
    for (const px of [-6.8, 0, 6.8]) {
      B(P, px, y, frontZ, 2.4, 1.2, c, 1.2, { t: 1, n: 1 });
    }
    if (l === 0 || l === 4) B(P, 0, y, frontZ, BW, 1.2, c, 1.2, { t: 1, n: 1 });
  }
  // Dual tall arched studio bay windows
  for (const wx of [-3.4, 3.4]) {
    B(P, wx, 17.8, frontZ - 0.1, 3.8, 0.45, 0x81d4fa, 3.6, { k: 'glass', t: 2 });
    B(P, wx, 17.8, frontZ + 0.65, 4.0, 0.65, TRIM, 0.4, { n: 1 });
  }
  // Heavy rooftop cornice overhang
  B(P, 0, 22.6, FZ, BW + 1.6, BD + 1.6, TRIM, 0.9, { n: 1 });

  // ---------- MANSARD ROOF, DORMERS, CHIMNEY, SKYLIGHT & WATER TOWER ----------
  for (const s of [-1, 1]) {
    B(P, 0, 23.5, FZ + s * (BD / 2 - 0.2), BW + 0.6, 2.2, ROOF, 2.4, { k: 'slope', ry: s > 0 ? 0 : Math.PI, n: 1 });
    B(P, s * (BW / 2 - 0.2), 23.5, FZ, BD + 0.6, 2.2, ROOF, 2.4, { k: 'slope', ry: s > 0 ? Math.PI / 2 : -Math.PI / 2, n: 1 });
  }
  // Front Dormer Windows jutting from mansard roof!
  for (const dx of [-3.8, 3.8]) {
    B(P, dx, 23.5, frontZ + 0.35, 2.8, 2.0, TRIM, 2.2, { n: 1 });
    B(P, dx, 23.9, frontZ + 1.38, 1.6, 0.3, 0xffe082, 1.4, { k: 'glass', t: 2 });
    B(P, dx, 25.7, frontZ + 0.35, 3.2, 2.4, ROOF, 0.9, { k: 'cone', n: 1 });
  }
  // Flat Rooftop Terrace Deck (y = 25.9)
  B(P, 0, 25.9, FZ, BW - 2.6, BD - 2.6, 0x78909c, 0.6, { k: 'plate' });
  // Glass Skylight Dome!
  B(P, -1.5, 26.5, FZ - 0.5, 4.4, 4.4, 0x81d4fa, 1.9, { k: 'dome', t: 2 });
  // Rooftop Garden Tree & Terrace Chairs
  B(P, 4.5, 26.5, FZ + 2.8, 2, 2, 0x2e7d32, 3.6, { k: 'tree' });
  B(P, 4.2, 26.5, FZ - 1.5, 1.6, 1.6, 0xff9800, 0.85, { n: 1 });
  // Brick Chimney + Floating White Brick Smoke Puffs!
  B(P, -5.8, 25.9, FZ - 4.0, 2.2, 2.2, 0x8d6e63, 4.2, { n: 1 });
  B(P, -5.8, 30.1, FZ - 4.0, 2.6, 2.6, 0x6d4c41, 0.5, { n: 1 });
  B(P, -5.6, 31.3, FZ - 3.9, 1.3, 1.3, 0xffffff, 1.0, { k: 'round', t: 2 });
  B(P, -4.9, 32.6, FZ - 3.5, 1.6, 1.6, 0xeceff1, 1.1, { k: 'round', t: 2 });
  // Rooftop Wooden Water Tower on Legs!
  for (const lx of [-1, 1]) for (const lz of [-1, 1]) {
    B(P, 3.6 + lx * 1.1, 26.5, FZ - 4.0 + lz * 1.1, 0.45, 0.45, 0x455a64, 2.4, { n: 1 });
  }
  B(P, 3.6, 28.9, FZ - 4.0, 3.6, 3.6, WOOD, 3.0, { k: 'round', n: 1 });
  B(P, 3.6, 31.9, FZ - 4.0, 4.0, 4.0, 0x455a64, 1.6, { k: 'cone', n: 1 });

  return P;
}

/* =========================================================================
 * 5. ROYAL BRICK TAJ MAHAL — Best Flagship World Wonder Collector Set!
 *    Uses: wide marble plinth, turquoise glass reflection pool + lotus flowers,
 *          cypress trees, chamfered mausoleum with arched iwans, 4 minarets,
 *          layered concentric onion dome, golden finials & warm inner sanctum!
 * ========================================================================= */
export function tajRecipe() {
  const P = [];
  const MARBLE = 0xf5f5f5;
  const CREAM = 0xeee8d5;
  const GOLD = 0xffc107;
  const POOL = 0x26c6da;
  const GRASS = 0x43a047;

  // Vast Charbagh Garden Plinth (36x42)
  B(P, 0, 0, 0, 36, 42, 0xe0d6c2, 0.8, { n: 1 });
  // Front Garden Lawns & Turquoise Reflection Pool!
  for (const sx of [-1, 1]) {
    B(P, sx * 10.5, 0.8, 12.5, 13, 14, GRASS, 0.4, { k: 'plate' });
    // Slender Cypress trees lining reflection pool
    for (const cz of [8.5, 12.5, 16.5]) {
      B(P, sx * 5.0, 1.2, cz, 1.6, 1.6, 0x2e7d32, 3.6, { k: 'cone', n: 1 });
      B(P, sx * 5.0, 0.8, cz, 0.7, 0.7, 0x6d4c41, 0.8, { n: 1 });
    }
  }
  B(P, 0, 0.8, 12.5, 4.6, 14.4, POOL, 0.35, { k: 'glass', t: 2 });
  // Tiny pink lotus blossoms floating in the pool
  for (const lz of [9, 13, 17]) {
    B(P, (lz % 2 === 0 ? 0.8 : -0.7), 1.15, lz, 0.65, 0.65, 0xff80ab, 0.3, { k: 'round' });
  }
  // White marble walkway border
  B(P, 0, 0.8, 4.0, 32, 3.0, CREAM, 0.4, { k: 'tile' });

  // Elevated Square Marble Terrace (z = -6, 26x26!)
  const MZ = -6.0;
  B(P, 0, 0.8, MZ, 26, 26, MARBLE, 2.2, { t: 1, n: 1 });
  // Decorative marble edge cornice
  B(P, 0, 3.0, MZ, 26.6, 26.6, CREAM, 0.45, { t: 1, n: 1 });
  // Front grand stairs leading up to terrace
  for (let i = 0; i < 4; i++) {
    B(P, 0, 0.8, MZ + 13.0 + (3 - i) * 0.75, 6.2, 0.8, CREAM, 0.55 * (i + 1), { n: 1 });
  }

  // Four Slender Corner Minarets (white marble shafts, balconies, domed tops, gold spires!)
  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
      const mx = sx * 11.2, mz = MZ + sz * 11.2;
      B(P, mx, 3.45, mz, 3.0, 3.0, MARBLE, 1.0, { n: 1 });
      for (let tier = 0; tier < 3; tier++) {
        const y = 4.45 + tier * 4.2;
        const mw = 2.2 - tier * 0.25;
        B(P, mx, y, mz, mw, mw, MARBLE, 3.8, { k: 'round', t: 1, n: 1 });
        // Balcony ring
        B(P, mx, y + 3.8, mz, mw + 0.9, mw + 0.9, CREAM, 0.4, { k: 'round', n: 1 });
      }
      B(P, mx, 17.05, mz, 1.6, 1.6, 0x81d4fa, 1.2, { k: 'glass', t: 2 });
      B(P, mx, 18.25, mz, 1.9, 1.9, MARBLE, 1.4, { k: 'dome', n: 1 });
      B(P, mx, 19.65, mz, 0.45, 0.45, GOLD, 1.3, { k: 'cone', t: 3 });
    }
  }

  // Main Symmetrical White Marble Mausoleum (y = 3.45..13.85)
  B(P, 0, 3.45, MZ, 14.4, 14.4, MARBLE, 10.4, { t: 1, n: 1 });
  // Four prominent grand arched Iwans on N, S, E, W facades!
  for (let side = 0; side < 4; side++) {
    const ry = (side * Math.PI) / 2;
    const dx = Math.sin(ry) * 7.4;
    const dz = Math.cos(ry) * 7.4;
    // Tall pishtaq frame rising slightly above roofline
    B(P, dx, 3.45, MZ + dz, 6.2, 1.2, CREAM, 12.2, { t: 1, n: 1, ry });
    // Recessed dark archway + warm golden glowing inner sanctum!
    B(P, Math.sin(ry) * 7.85, 3.45, MZ + Math.cos(ry) * 7.85, 3.8, 0.5, 0x37474f, 6.8, { k: 'arch', ry, n: 1 });
    B(P, Math.sin(ry) * 7.55, 3.8, MZ + Math.cos(ry) * 7.55, 2.0, 0.25, 0xffe082, 4.4, { t: 3, ry, n: 1 });
    // Flanking dual arched niches
    for (const o of [-4.8, 4.8]) {
      const nx = Math.sin(ry) * 7.35 + Math.cos(ry) * o;
      const nz = Math.cos(ry) * 7.35 - Math.sin(ry) * o;
      B(P, nx, 4.4, MZ + nz, 1.8, 0.4, 0x455a64, 3.0, { k: 'arch', ry, n: 1 });
      B(P, nx, 8.6, MZ + nz, 1.8, 0.4, 0x455a64, 3.0, { k: 'arch', ry, n: 1 });
    }
  }

  // Four Corner Chhatri Cupolas flanking the central dome!
  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
      const cx = sx * 4.9, cz = MZ + sz * 4.9;
      B(P, cx, 13.85, cz, 3.6, 3.6, CREAM, 0.6, { k: 'round', n: 1 });
      B(P, cx, 14.45, cz, 2.6, 2.6, 0x81d4fa, 1.9, { k: 'glass', t: 2 });
      B(P, cx, 16.35, cz, 3.2, 3.2, MARBLE, 2.0, { k: 'dome', t: 1, n: 1 });
      B(P, cx, 18.35, cz, 0.55, 0.55, GOLD, 1.2, { k: 'cone', t: 3 });
    }
  }

  // Grand Iconic Central Onion Dome (layered cylindrical drum + bulb + dome + tall golden finial!)
  B(P, 0, 13.85, MZ, 8.4, 8.4, CREAM, 3.2, { k: 'round', t: 1, n: 1 });
  B(P, 0, 17.05, MZ, 9.2, 9.2, MARBLE, 1.8, { k: 'round', t: 1, n: 1 });
  B(P, 0, 18.85, MZ, 9.4, 9.4, MARBLE, 4.8, { k: 'dome', t: 1, n: 1 });
  // Inverted lotus cap & gleaming golden finial spire!
  B(P, 0, 23.6, MZ, 2.4, 2.4, GOLD, 1.0, { k: 'cone', t: 3 });
  B(P, 0, 24.6, MZ, 1.3, 1.3, GOLD, 1.1, { k: 'round', t: 3 });
  B(P, 0, 25.7, MZ, 0.75, 0.75, GOLD, 2.2, { k: 'cone', t: 3 });

  return P;
}
