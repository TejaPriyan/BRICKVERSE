import * as THREE from 'three';
import { A, CL, RED, S, ctx, lc, shade } from './state.js';
import { at, box, brick, bx, label, mat, plate, wheel } from './bricks.js';

export const buildings = [];
export const boostPads = [];
export const ambientBoats = [];
export const bayState = { on: false, t: [], pd: [], ci: null, pi: null, n: 0 };

const dm = new THREE.Object3D();
let pim = null;
const pd = [];
let tcI = null;
let wb = null;
let wbBeam = null;
let gateRing = null;
let carBrakeLights = [];

const STUD_GEO = new THREE.CylinderGeometry(0.5, 0.5, 0.25, 16);
const STUD_MAT = new THREE.MeshStandardMaterial({
  color: 0xffd600,
  emissive: 0xff8f00,
  emissiveIntensity: 0.65,
  metalness: 0.65,
  roughness: 0.22
});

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

export function land(x, z) {
  const a = Math.abs(x);
  const b = Math.abs(z);
  const m = Math.max(a, b);
  const onMain = m < 56 && Math.abs(m - 55.5) > 0.5 && !(Math.abs(m - 48.5) < 0.5 && Math.min(a, b) > 3);
  if (onMain) return true;
  if (bayState.on) {
    const onBridge = Math.abs(x - 20) < 2.9 && z <= -54.5 && z > -171;
    const onBay = Math.abs(x - 20) < 58 && z <= -170 && z > -290;
    if (onBridge || onBay) return true;
  }
  return false;
}

export function paintCar(colorHex) {
  const c = colorHex || S.cp || RED;
  if (!ctx.car) return;
  ctx.car.userData.bodyMeshes.forEach(m => {
    m.material = mat(c);
  });
}

export function applyVehicleStyle(style = null) {
  const st = style || S.vehicle || 'supercar';
  if (!ctx.car) return;
  if (st === 'monster') {
    ctx.car.scale.set(1.22, 1.32, 1.28);
    ctx.car.userData.w.forEach(w => w.scale.set(1.55, 1.55, 1.35));
  } else if (st === 'kart') {
    ctx.car.scale.set(0.84, 0.82, 0.92);
    ctx.car.userData.w.forEach(w => w.scale.set(0.85, 0.85, 0.9));
  } else {
    ctx.car.scale.set(1, 1, 1);
    ctx.car.userData.w.forEach(w => w.scale.set(1, 1, 1));
  }
}

export function setBrakeLights(on) {
  carBrakeLights.forEach(m => {
    m.material.emissiveIntensity = on ? 2.2 : 0.45;
  });
}

export function setRaceGateMarker(pos, visible, isHorizontal = false) {
  if (!gateRing) return;
  gateRing.visible = !!visible;
  if (!visible || !pos) return;
  gateRing.position.set(pos[0], 3.2, pos[1]);
  gateRing.rotation.y = isHorizontal ? Math.PI / 2 : 0;
}

function makeNpc(scene, x, z, c, i, nm) {
  const g = new THREE.Group();
  // Legs
  bx(0.5, 0.7, 0.55, 0x37474f, -0.32, 0.35, 0, g);
  bx(0.5, 0.7, 0.55, 0x37474f, 0.32, 0.35, 0, g);
  // Torso
  bx(1.25, 1.15, 0.78, c, 0, 1.25, 0, g);
  // Arms
  bx(0.32, 0.95, 0.4, c, -0.82, 1.25, 0, g);
  bx(0.32, 0.95, 0.4, c, 0.82, 1.25, 0, g);
  // Head
  const hd = new THREE.Mesh(new THREE.CylinderGeometry(0.56, 0.56, 0.95, 14), mat(0xfdd835));
  hd.position.set(0, 2.3, 0);
  hd.castShadow = true;
  g.add(hd);
  const stud = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.28, 0.22, 12), mat(0xfdd835));
  stud.position.set(0, 2.88, 0);
  g.add(stud);
  // Eyes & smile
  [-0.2, 0.2].forEach(o => bx(0.14, 0.18, 0.08, 0x111111, o, 2.36, 0.53, g));
  bx(0.42, 0.1, 0.08, 0x111111, 0, 2.08, 0.53, g);

  const l = label(nm, 'rgba(13,27,61,0.88)', '#fdd835', 4.4, 0.82);
  at(l, 0, 3.85, 0, g);
  g.userData.n = i;
  g.userData.name = nm;
  g.userData.hx = x;
  g.userData.hz = z;
  g.userData.head = hd;
  g.rotation.y = Math.atan2(-x, -z);
  ctx.NP.push(at(g, x, 0, z, scene));
  return g;
}

export function buildWorld(scene) {
  ctx.nightLights = [];
  ctx.skyObjs = [];

  // Sea with subtle waves
  const sea = new THREE.Mesh(
    new THREE.PlaneGeometry(760, 760),
    new THREE.MeshStandardMaterial({ color: 0x1976d2, roughness: 0.16, metalness: 0.34 })
  );
  sea.rotation.x = -Math.PI / 2;
  sea.position.y = -0.25;
  sea.receiveShadow = true;
  scene.add(sea);
  ctx.sea = sea;

  // Bobbing colorful brick sailboats around the island ocean
  [[-75, -28], [88, 34], [-25, -92], [72, -135]].forEach(([bx0, bz0], i) => {
    const boat = new THREE.Group();
    at(brick(4, 2, 0x6d4c41, 0.8, true), 0, 0, 0, boat);
    at(brick(2, 2, 0xffffff, 0.6, true), -0.8, 0.8, 0, boat);
    const mast = new THREE.Mesh(box(0.25, 4.2, 0.25), mat(0x4e342e));
    mast.position.set(0.4, 2.7, 0);
    boat.add(mast);
    const sail = new THREE.Mesh(
      new THREE.PlaneGeometry(2.6, 2.8),
      new THREE.MeshStandardMaterial({ color: CL[i % CL.length], side: THREE.DoubleSide })
    );
    sail.position.set(1.5, 3.0, 0);
    sail.rotation.y = 0.25;
    boat.add(sail);
    boat.position.set(bx0, -0.1, bz0);
    boat.rotation.y = i * 1.4;
    scene.add(boat);
    ambientBoats.push(boat);
  });

  // Hub island baseplate & cross-roads
  plate(30, 30, 0x4caf50, 0, 0, 0, scene);
  [[30, 0.14, 2.6], [2.6, 0.14, 30]].forEach(s => {
    const m = new THREE.Mesh(box(...s), mat(0x546e7a));
    m.position.y = 0.07;
    m.receiveShadow = true;
    scene.add(m);
  });

  // Central Hub Brick Tower with glowing rotating crystal & halo ring
  for (let i = 0; i < 8; i++) {
    const s = i < 4 ? 4 : 2;
    at(brick(s, s, CL[i % 5]), 0, i * 1.2, 0, scene);
  }
  const twMat = new THREE.MeshStandardMaterial({
    color: 0xfff176,
    emissive: 0xffd600,
    emissiveIntensity: 1.0,
    roughness: 0.15
  });
  const tw = new THREE.Mesh(new THREE.OctahedronGeometry(1.05), twMat);
  at(tw, 0, 10.9, 0, scene);
  ctx.hubTowerCrystal = tw;
  ctx.nightLights.push(tw);
  const halo = new THREE.Mesh(
    new THREE.TorusGeometry(2.0, 0.16, 10, 28),
    new THREE.MeshBasicMaterial({ color: 0xffea00, transparent: true, opacity: 0.55 })
  );
  halo.rotation.x = Math.PI / 2;
  halo.position.set(0, 10.9, 0);
  scene.add(halo);
  ctx.hubTowerHalo = halo;

  // 6 Hub Attraction Buildings
  A.forEach((a, k) => {
    const g = new THREE.Group();
    const an = k * Math.PI / 3 + 0.26;
    a.x = Math.cos(an) * 11;
    a.z = Math.sin(an) * 11;

    for (let i = 0; i < 3; i++) {
      at(brick(5, 5, a.c), 0, i * 1.2, 0, g);
    }
    // Recessed doorway + warm glowing interior window
    bx(1.6, 2.2, 0.3, 0x263238, 0, 1.1, 2.48, g);
    const awning = at(brick(2.4, 1.0, 0xffffff, 0.35, true), 0, 2.35, 2.8, g);
    awning.rotation.x = 0.2;
    const winMat = new THREE.MeshStandardMaterial({
      color: 0xfff59d,
      emissive: 0xffb300,
      emissiveIntensity: 0.45
    });
    [-1.4, 1.4].forEach(wx => {
      const wm = new THREE.Mesh(box(0.85, 0.9, 0.18), winMat);
      wm.position.set(wx, 2.1, 2.5);
      g.add(wm);
      ctx.nightLights.push(wm);
    });
    // Roof cap & accent brick
    at(brick(6, 6, 0xffffff, 0.6), 0, 3.6, 0, g);
    at(brick(4, 4, a.c, 0.6), 0, 4.2, 0, g);
    at(label(a.n, 'rgba(13,27,61,0.9)', '#' + a.c.toString(16).padStart(6, '0'), 8.2, 1.48), 0, 6.4, 0, g);

    g.userData.a = a;
    g.position.set(a.x, 0, a.z);
    g.rotation.y = Math.atan2(-Math.cos(an), -Math.sin(an));
    scene.add(g);
    buildings.push(g);
  });

  // Hub trees & flowers
  for (let i = 0; i < 18; i++) {
    const x = Math.sin(i * 12.9) * 13;
    const z = Math.cos(i * 7.7) * 13;
    if (Math.hypot(x, z) < 5 || Math.abs(x) < 2.2 || Math.abs(z) < 2.2 || A.some(a => Math.hypot(x - a.x, z - a.z) < 5)) continue;
    const t = new THREE.Group();
    at(brick(1, 1, 0x6d4c41, 2.4, true), 0, 0, 0, t);
    at(brick(3, 3, 0x2e7d32), 0, 2.4, 0, t);
    at(brick(1, 1, 0x43a047), 0, 3.6, 0, t);
    at(t, x, 0, z, scene);
  }
  for (let i = 0; i < 10; i++) {
    const fx = Math.sin(i * 4.3 + 1.2) * 11.5;
    const fz = Math.cos(i * 6.1 + 0.5) * 11.5;
    if (Math.hypot(fx, fz) < 4 || Math.abs(fx) < 1.8 || Math.abs(fz) < 1.8 || A.some(a => Math.hypot(fx - a.x, fz - a.z) < 4.5)) continue;
    const f = new THREE.Mesh(box(0.55, 0.35, 0.55), mat([0xff4081, 0xffeb3b, 0xff9800, 0xffffff][i % 4]));
    f.position.set(fx, 0.25, fz);
    scene.add(f);
  }

  // Hub glowing streetlamps
  for (let i = 0; i < 4; i++) {
    const l = new THREE.Group();
    for (let j = 0; j < 3; j++) at(brick(1, 1, 0x757575, 1.2, true), 0, j * 1.2, 0, l);
    const bulbMat = new THREE.MeshStandardMaterial({
      color: 0xfff59d,
      emissive: 0xffd54f,
      emissiveIntensity: 0.6
    });
    const bulb = new THREE.Mesh(box(0.95, 0.75, 0.95), bulbMat);
    bulb.position.y = 3.95;
    l.add(bulb);
    ctx.nightLights.push(bulb);
    at(l, i < 2 ? -3.6 : 3.6, 0, i % 2 ? -3.6 : 3.6, scene);
  }

  // Clouds
  for (let i = 0; i < 9; i++) {
    const c = new THREE.Group();
    for (let j = 0; j < 4; j++) {
      at(brick(2 + (j % 2), 2, 0xffffff, 1, true), j * 2.1, (j === 1 || j === 2) ? 0.5 : 0, (j % 2) * 1.2, c);
    }
    ctx.clouds.push(at(c, -80 + i * 22, 22 + (i % 3) * 4, -40 + i * 11, scene));
  }

  // High sky circling miniature brick planes (living world!)
  for (let i = 0; i < 2; i++) {
    const pl = new THREE.Group();
    bx(2.6, 0.55, 0.7, i ? 0x1e88e5 : RED, 0, 0, 0, pl);
    bx(0.8, 0.18, 3.2, 0xffffff, 0.1, 0.08, 0, pl);
    bx(0.5, 0.7, 0.18, i ? 0xfdd835 : 0xffffff, -1.1, 0.35, 0, pl);
    pl.userData = { rad: 46 + i * 22, y: 26 + i * 8, sp: 0.22 + i * 0.08, off: i * 3.14 };
    scene.add(pl);
    ctx.skyObjs.push(pl);
  }

  // Player Supercar with headlights, taillights, brake lights & sporty spoiler
  const car = new THREE.Group();
  car.userData.w = [];
  car.userData.bodyMeshes = [];
  const bodyBrick = brick(4, 2, S.cp || RED, 0.95);
  bodyBrick.position.y = 0.55;
  bodyBrick.traverse(o => { if (o.isMesh) car.userData.bodyMeshes.push(o); });
  car.add(bodyBrick);
  const cabin = brick(2, 1.8, 0xffffff, 0.85, false, null);
  cabin.position.set(-0.45, 1.5, 0);
  car.add(cabin);
  const wind = new THREE.Mesh(box(0.18, 0.65, 1.6), mat(0x81d4fa));
  wind.position.set(0.55, 1.9, 0);
  car.add(wind);
  // Spoiler
  bx(0.45, 0.16, 1.9, 0x212121, -1.85, 1.82, 0, car);
  bx(0.25, 0.35, 0.18, 0x212121, -1.85, 1.6, -0.7, car);
  bx(0.25, 0.35, 0.18, 0x212121, -1.85, 1.6, 0.7, car);

  // Headlights + soft spotlight for night driving!
  const hlMat = new THREE.MeshStandardMaterial({ color: 0xfff9c4, emissive: 0xfff59d, emissiveIntensity: 0.9 });
  [-0.65, 0.65].forEach(z => {
    const hl = new THREE.Mesh(box(0.14, 0.32, 0.42), hlMat);
    hl.position.set(2.0, 0.95, z);
    car.add(hl);
    ctx.nightLights.push(hl);
  });
  const headSpot = new THREE.SpotLight(0xfff8e1, 0, 32, 0.65, 0.45, 1.2);
  headSpot.position.set(1.8, 1.1, 0);
  headSpot.target.position.set(14, 0.2, 0);
  headSpot.userData.maxInt = 2.6;
  car.add(headSpot, headSpot.target);
  ctx.nightLights.push(headSpot);

  // Brake / Taillights
  carBrakeLights = [];
  [-0.65, 0.65].forEach(z => {
    const tl = new THREE.Mesh(
      box(0.12, 0.28, 0.45),
      new THREE.MeshStandardMaterial({ color: 0xff1744, emissive: 0xff1744, emissiveIntensity: 0.45 })
    );
    tl.position.set(-2.0, 0.98, z);
    car.add(tl);
    carBrakeLights.push(tl);
  });

  [[1, 1], [-1, 1], [1, -1], [-1, -1]].forEach(p => {
    const w = wheel(0.52, 0.5);
    car.userData.w.push(w);
    at(w, p[0] * 1.25, 0.52, p[1] * 1.12, car);
  });
  scene.add(car);
  ctx.car = car;
  applyVehicleStyle();

  // Obstacle list
  ctx.OB = [[0, 0, 2.8]];
  A.forEach(a => ctx.OB.push([a.x, a.z, 2.5]));

  // Outer 4 village islands & bridges
  [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(([dx, dz], i) => {
    const cx = dx * 38;
    const cz = dz * 38;
    plate(14, 14, 0x66bb6a, cx, 0, cz, scene);
    bx(dx ? 16 : 3, 0.15, dz ? 16 : 3, 0x607d8b, dx * 23, 0.07, dz * 23, scene);
    [-1.7, 1.7].forEach(o => (dx ? bx(16, 0.8, 0.3, RED, dx * 23, 0.5, o, scene) : bx(0.3, 0.8, 16, RED, o, 0.5, dz * 23, scene)));
    for (let h = 0; h < 4; h++) {
      const hx = cx + (h & 1 ? 3.8 : -3.8);
      const hz = cz + (h & 2 ? 3.8 : -3.8);
      const g = new THREE.Group();
      for (let l = 0; l < 2; l++) at(brick(3, 3, CL[(h + i) % 5]), 0, l * 1.2, 0, g);
      at(brick(4, 4, 0xffffff, 0.6), 0, 2.4, 0, g);
      at(brick(2, 2, 0x5d4037, 0.6), 0, 3, 0, g);
      at(g, hx, 0, hz, scene);
      ctx.OB.push([hx, hz, 2.1]);
    }
  });

  // Distant voxel mountains
  for (let i = 0; i < 16; i++) {
    const an = (i / 16) * Math.PI * 2;
    const d = 124 + ((i * 37) % 15);
    const m = new THREE.Group();
    const n = 6 + (i % 4);
    for (let l = 0; l < n; l++) {
      const s = 2 * (n - l) + 1;
      bx(s, 2, s, l > n - 3 ? 0xffffff : l < 2 ? 0x558b2f : 0x8d6e63, 0, l * 2 + 1, 0, m);
    }
    at(m, Math.cos(an) * d, -0.9, Math.sin(an) * d, scene);
  }

  // Ambient floating brick confetti
  const PN = 75;
  pim = new THREE.InstancedMesh(box(0.45, 0.28, 0.45), new THREE.MeshStandardMaterial({ roughness: 0.35 }), PN);
  pim.frustumCulled = false;
  for (let i = 0; i < PN; i++) {
    pd.push([(Math.random() - 0.5) * 140, Math.random() * 34, (Math.random() - 0.5) * 140, 0.4 + Math.random()]);
    pim.setColorAt(i, new THREE.Color(CL[i % 5]));
  }
  scene.add(pim);

  // Grand Prix Circuit & Big City ground
  bx(112, 0.5, 112, 0x546e7a, 0, -0.37, 0, scene);
  [[7, 112, 52, 0], [7, 112, -52, 0], [112, 7, 0, 52], [112, 7, 0, -52]].forEach(r => bx(r[0], 0.1, r[1], 0x263238, r[2], 0, r[3], scene));
  // Dashed white lane stripes on circuit
  for (let i = -46; i <= 46; i += 8) {
    bx(0.28, 0.04, 3.6, 0xeceff1, 52, 0.06, i, scene);
    bx(0.28, 0.04, 3.6, 0xeceff1, -52, 0.06, i, scene);
    bx(3.6, 0.04, 0.28, 0xeceff1, i, 0.06, 52, scene);
    bx(3.6, 0.04, 0.28, 0xeceff1, i, 0.06, -52, scene);
  }
  // Track walls with Neon Bay exit gap at north (x in 17..23, z=-55.5)
  const rl = (m, gap) => [1, -1].forEach(s => {
    const L = m - gap;
    const c = (m + gap) / 2;
    [1, -1].forEach(t => {
      bx(0.4, 0.8, L, t > 0 ? RED : 0xffffff, s * m, 0.4, t * c, scene);
      if (m > 50 && s < 0 && t > 0) {
        bx(17, 0.8, 0.4, RED, 8.5, 0.4, -m, scene);
        bx(32.5, 0.8, 0.4, RED, 39.25, 0.4, -m, scene);
      } else {
        bx(L, 0.8, 0.4, t > 0 ? RED : 0xffffff, t * c, 0.4, s * m, scene);
      }
    });
  });
  rl(48.5, 3);
  rl(55.5, 0);

  // Checkered Start/Finish line
  for (let i = 0; i < 6; i++) {
    for (let j = 0; j < 2; j++) {
      bx(1.16, 0.05, 1.0, (i + j) % 2 === 0 ? 0xffffff : 0x111111, 49.08 + i * 1.16, 0.07, -0.5 + j * 1.0, scene);
    }
  }
  // 4 Track Arches
  [[52, 0, 0], [-52, 0, 0], [0, 52, 1], [0, -52, 1]].forEach(([x, z, n], k) => {
    const c = k ? 0x1e88e5 : RED;
    [-3.3, 3.3].forEach(o => bx(0.6, 5.2, 0.6, c, n ? x : x + o, 2.6, n ? z + o : z, scene));
    bx(n ? 0.8 : 7.4, 0.85, n ? 7.4 : 0.85, 0xfdd835, x, 5.3, z, scene);
  });

  // Glowing Neon Bay Archway Sign at x=20, z=-55.5
  [-3.2, 3.2].forEach(ox => bx(0.6, 6.2, 0.6, 0xff4081, 20 + ox, 3.1, -55.5, scene));
  bx(7.4, 0.9, 0.7, 0x00e5ff, 20, 6.4, -55.5, scene);
  at(label('🌴 NEON BAY →', 'rgba(13,27,61,0.9)', '#ff4081', 7.2, 1.3), 20, 8.2, -55.5, scene);

  // Glowing active race checkpoint gate ring
  gateRing = new THREE.Mesh(
    new THREE.TorusGeometry(3.5, 0.25, 10, 28),
    new THREE.MeshBasicMaterial({ color: 0x00e5ff, transparent: true, opacity: 0.82 })
  );
  gateRing.visible = false;
  scene.add(gateRing);

  // Boost pads (with animated glowing chevron strip!)
  ctx.BPD.forEach(([px, pz]) => {
    const pad = bx(4.2, 0.08, 4.2, 0xff9800, px, 0.07, pz, scene);
    const glowMat = new THREE.MeshBasicMaterial({ color: 0x00e5ff, transparent: true, opacity: 0.85 });
    const inner = new THREE.Mesh(box(2.4, 0.1, 2.4), glowMat);
    inner.position.set(px, 0.1, pz);
    scene.add(inner);
    boostPads.push(inner);
    pad.userData.isBoost = true;
  });

  // Sloped Jump Ramps
  ctx.RMP.forEach(r => {
    const m = r[2] ? bx(6, 0.55, 5, 0xfdd835, r[0], 0.45, r[1], scene) : bx(5, 0.55, 6, 0xfdd835, r[0], 0.45, r[1], scene);
    if (r[2]) m.rotation.z = 0.2 * r[3];
    else m.rotation.x = 0.2 * r[3];
  });

  // Big City Towers (with night-glowing window material!)
  const V8 = [-44, -36, -28, -20, 20, 28, 36, 44];
  const CT = [];
  const pal = [0xe53935, 0x1e88e5, 0xfdd835, 0x43a047, 0xff9800, 0xeceff1, 0x8e24aa];
  V8.forEach((x, i) => V8.forEach((z, j) => {
    CT.push([x, z, 3 + ((i * 37 + j * 17) % 7) + (Math.hypot(x, z) < 36 ? 5 : 0), i, j]);
    ctx.OB.push([x, z, 2.5]);
  }));
  const NL = CT.reduce((s, t) => s + t[2], 0);
  const ct = new THREE.InstancedMesh(box(1, 1, 1), new THREE.MeshStandardMaterial({ roughness: 0.4 }), NL);
  const winGlowMat = new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: 0xffe082, emissiveIntensity: 0.2, roughness: 0.2 });
  ctx.windowGlowMat = winGlowMat;
  const wn = new THREE.InstancedMesh(box(1, 1, 1), winGlowMat, NL * 8);
  const WY = lc(0xffe082);
  const WD = lc(0x263238);
  let li = 0, wi = 0;
  CT.forEach(([x, z, h, i, j]) => {
    const c1 = lc(pal[(i + j) % 7]);
    const c2 = lc(pal[(i + j + 3) % 7]);
    for (let l = 0; l < h; l++) {
      dm.position.set(x, l * 1.2 + 0.6, z);
      dm.scale.set(5, 1.2, 5);
      dm.rotation.set(0, 0, 0);
      dm.updateMatrix();
      ct.setMatrixAt(li, dm.matrix);
      ct.setColorAt(li++, l % 2 ? c1 : c2);
      for (let f = 0; f < 4; f++) {
        for (const o of [-1.1, 1.1]) {
          const ax = f < 2;
          const s = f % 2 ? -2.52 : 2.52;
          dm.position.set(ax ? x + s : x + o, l * 1.2 + 0.6, ax ? z + o : z + s);
          dm.scale.set(ax ? 0.1 : 0.8, 0.7, ax ? 0.8 : 0.1);
          dm.updateMatrix();
          wn.setMatrixAt(wi, dm.matrix);
          wn.setColorAt(wi++, (i * 7 + j * 3 + l * 5 + f + (o > 0)) % 4 ? WY : WD);
        }
      }
    }
  });
  ct.frustumCulled = wn.frustumCulled = false;
  scene.add(ct, wn);
  dm.scale.set(1, 1, 1);

  // City Traffic Cars
  ctx.TR = [];
  [-40, -32, -24, 24, 32, 40].forEach((v, i) => {
    ctx.TR.push([v, ((i * 17) % 90) - 45, 0, i % 2 ? -9 : 9]);
    ctx.TR.push([((i * 23) % 90) - 45, v, 1, i % 2 ? 9 : -9]);
  });
  tcI = new THREE.InstancedMesh(box(1, 1, 1), new THREE.MeshStandardMaterial({ roughness: 0.35 }), ctx.TR.length);
  ctx.TR.forEach((_, i) => tcI.setColorAt(i, lc(CL[i % 5])));
  tcI.frustumCulled = false;
  scene.add(tcI);

  // Race Rivals
  ctx.RV = [0xff1744, 0x00e676].map((c, i) => {
    const g = new THREE.Group();
    at(brick(4, 2, c, 1), 0, 0.6, 0, g);
    at(brick(2, 2, 0xffffff, 1), -0.5, 1.6, 0, g);
    [[1, 1], [-1, 1], [1, -1], [-1, -1]].forEach(p => at(wheel(0.45, 0.45), p[0] * 1.2, 0.45, p[1] * 1.1, g));
    g.position.set(50 + i * 4, 0, 16);
    g.visible = false;
    scene.add(g);
    return { g, w: 0, p: 0, sp: 13.5 + i * 3.8 };
  });

  // Hub & City Golden Studs (24 studs)
  const studCoords = [];
  [-40, -34, -28, -22, 22, 28, 34, 40].forEach(v => studCoords.push([v, 0], [0, v]));
  for (let k = 0; k < 6; k++) studCoords.push([Math.cos(k * 1.047 + 0.79) * 11, Math.sin(k * 1.047 + 0.79) * 11]);
  studCoords.push([38, 5], [-38, -5], [5, -38], [-5, 38]);
  ctx.SD = studCoords.map(([x, z]) => {
    const g = new THREE.Group();
    const m = new THREE.Mesh(STUD_GEO, STUD_MAT);
    m.rotation.x = Math.PI / 2;
    g.add(m);
    g.position.set(x, 1.25, z);
    scene.add(g);
    return { x, z, m: g, on: 1 };
  });

  // Characters (NPCs)
  makeNpc(scene, 5, 5, 0xe53935, 0, 'Builder Bo');
  makeNpc(scene, -1.8, 6.8, 0x1e88e5, 1, 'Racer Rae');
  makeNpc(scene, -6.8, 1.8, 0x43a047, 2, 'Puzzle Pip');
  makeNpc(scene, -5, -5, 0x8e24aa, 3, 'Mayor Max');
  makeNpc(scene, 1.8, -6.8, 0xff9800, 4, 'Shop Sam');
  makeNpc(scene, 24, -198, 0xec407a, 6, 'Neon Nina');
  // Brix the Guide
  const guide = makeNpc(scene, 3.8, 3.8, 0x1e88e5, 5, 'Brix');
  guide.rotation.y = 0.8;
  ctx.guide = guide;
  ctx.NP.forEach(n => ctx.OB.push([n.position.x, n.position.z, 1.0]));

  // Story Waypoint Diamond + Vertical Light Beam
  wb = new THREE.Mesh(
    new THREE.OctahedronGeometry(1.15),
    new THREE.MeshBasicMaterial({ color: 0xffd600 })
  );
  wbBeam = new THREE.Mesh(
    new THREE.CylinderGeometry(0.18, 0.7, 20, 10, 1, true),
    new THREE.MeshBasicMaterial({ color: 0xffd600, transparent: true, opacity: 0.16, side: THREE.DoubleSide, depthWrite: false })
  );
  wb.visible = wbBeam.visible = false;
  scene.add(wb, wbBeam);

  // Build Neon Bay lazily on first approach OR immediately? Building right away is tiny & lets players drive straight in seamlessly!
  bayBuild(scene);
}

export function bayBuild(scene) {
  if (bayState.on) return;
  bayState.on = true;
  ctx.bayOn = true;

  const CX = 20, CZ = -230;
  // Beach sand slab + coastal pier/boardwalk!
  bx(120, 0.5, 120, 0xf3d9a4, CX, -0.37, CZ, scene);
  bx(14, 0.4, 24, 0x8d6e63, CX, -0.15, -301, scene);
  [-6.2, 6.2].forEach(ox => bx(0.5, 1.2, 24, 0xff4081, CX + ox, 0.45, -301, scene));
  // Bridge from hub city to Neon Bay
  bx(8, 0.1, 116, 0x37474f, 20, 0, -113, scene);
  [-1, 1].forEach(s => bx(0.4, 0.8, 116, 0xff4081, 20 + s * 4.2, 0.4, -113, scene));
  // Roads inside Neon Bay
  [-260, -230, -200].forEach(z => bx(120, 0.1, 8, 0x37474f, CX, 0, z, scene));
  [-10, 20, 50].forEach(x => bx(8, 0.1, 120, 0x37474f, x, 0, CZ, scene));

  const BC = [0xff8fab, 0x4dd0e1, 0xb39ddb, 0xffcc80, 0x80cbc4, 0xf48fb1, 0xfff59d];
  const Bd = [];
  [-24, 5, 35, 64].forEach((x, i) => [-185, -215, -245, -275].forEach((z, j) => {
    for (let k = 0; k < 2; k++) {
      Bd.push({
        cx: x + (k ? 5 : -5),
        cz: z + (k ? -5 : 5),
        hs: 4 + ((i + j + k) % 2),
        H: 7 + ((i * 5 + j * 7 + k * 3) % 12),
        c: BC[(i * 2 + j + k) % 7]
      });
    }
  }));
  Bd.forEach(b => ctx.OB.push([b.cx, b.cz, b.hs]));

  // Pre-count exact instances for zero wasted RAM!
  const bMats = [], bCols = [], nMats = [], nCols = [];
  const lg = c => [((c >> 16) & 255) / 255, ((c >> 8) & 255) / 255, (c & 255) / 255];
  for (const b of Bd) {
    for (let l = 0; l < b.H; l++) {
      const y = l * 1.2 + 0.6;
      const pcs = [];
      segs(-b.hs, b.hs, l, []).forEach(([a, L]) => {
        for (const s of [-1, 1]) pcs.push([b.cx + a + L / 2, b.cz + s * (b.hs - 1), L, 2]);
      });
      segs(-b.hs + 2, b.hs - 2, l + 1, []).forEach(([a, L]) => {
        for (const s of [-1, 1]) pcs.push([b.cx + s * (b.hs - 1), b.cz + a + L / 2, 2, L]);
      });
      pcs.forEach(([x, z, w, d], q) => {
        bMats.push([x, y, z, w - 0.04, 1.2, d - 0.04]);
        bCols.push(lg(l % 3 === 1 && q % 2 === 0 ? 0x81d4fa : shade(b.c, (x * 7 + z * 13 + l * 5) | 0)));
      });
      if (l === b.H - 1 || l === (b.H >> 1)) {
        const h = b.hs;
        const nc = lg(l & 1 ? 0x00e5ff : 0xff1493);
        [[0, -h - 0.2, 2 * h + 0.4, 0.3], [0, h + 0.2, 2 * h + 0.4, 0.3], [-h - 0.2, 0, 0.3, 2 * h + 0.4], [h + 0.2, 0, 0.3, 2 * h + 0.4]].forEach(([dx, dz, w, d]) => {
          nMats.push([b.cx + dx, y + 0.7, b.cz + dz, w, 0.32, d]);
          nCols.push(nc);
        });
      }
    }
    bMats.push([b.cx, b.H * 1.2 + 0.2, b.cz, 2 * b.hs - 0.04, 0.4, 2 * b.hs - 0.04]);
    bCols.push(lg(0x455a64));
  }

  const mkInst = (arr, cols, material) => {
    const im = new THREE.InstancedMesh(box(1, 1, 1), material, arr.length);
    arr.forEach(([x, y, z, sx, sy, sz], i) => {
      dm.position.set(x, y, z);
      dm.scale.set(sx, sy, sz);
      dm.rotation.set(0, 0, 0);
      dm.updateMatrix();
      im.setMatrixAt(i, dm.matrix);
      im.setColorAt(i, new THREE.Color().setRGB(cols[i][0], cols[i][1], cols[i][2], THREE.SRGBColorSpace));
    });
    im.frustumCulled = false;
    scene.add(im);
    return im;
  };
  mkInst(bMats, bCols, new THREE.MeshStandardMaterial({ roughness: 0.45 }));
  mkInst(nMats, nCols, new THREE.MeshBasicMaterial());
  bayState.n = bMats.length;
  dm.scale.set(1, 1, 1);

  // Palm trees
  const pp = [];
  [-260, -230, -200].forEach(z => { for (let x = -36; x <= 76; x += 8) pp.push([x, z + 6], [x, z - 6]); });
  [-10, 20, 50].forEach(x => { for (let z = -288; z <= -172; z += 9) pp.push([x + 6, z], [x - 6, z]); });
  pp.forEach(p => ctx.OB.push([p[0], p[1], 0.55]));
  const tk = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.25, 0.4, 5, 6), mat(0x8d6e63), pp.length);
  const fr = new THREE.InstancedMesh(box(3, 0.12, 0.8), new THREE.MeshStandardMaterial({ color: 0x2e7d32, side: THREE.DoubleSide }), pp.length * 6);
  pp.forEach(([x, z], i) => {
    dm.position.set(x, 2.5, z);
    dm.rotation.set(0, 0, 0);
    dm.scale.set(1, 1, 1);
    dm.updateMatrix();
    tk.setMatrixAt(i, dm.matrix);
    for (let k = 0; k < 6; k++) {
      const a = k * 1.047 + i;
      dm.position.set(x + Math.cos(a) * 1.4, 4.8, z - Math.sin(a) * 1.4);
      dm.rotation.set(0, a, -0.5);
      dm.updateMatrix();
      fr.setMatrixAt(i * 6 + k, dm.matrix);
    }
  });
  tk.frustumCulled = fr.frustumCulled = false;
  scene.add(tk, fr);

  // Traffic cars & pedestrians
  const BT = bayState.t;
  [-260, -230, -200].forEach((z, i) => [0, 1].forEach(k => BT.push([-30 + k * 60 + i * 7, z, 1, (k ? -1 : 1) * (9 + i * 2)])));
  [-10, 20, 50].forEach((x, i) => [0, 1].forEach(k => BT.push([x, -280 + k * 55 + i * 9, 0, (k ? -1 : 1) * (8 + i * 2)])));
  bayState.pd = [];
  [-262, -232, -202].forEach((z, i) => [0, 1, 2].forEach(k => bayState.pd.push([-30 + k * 35 + i * 5, z + (k % 2 ? 5 : -5), 1, (k % 2 ? -1 : 1) * (1.2 + i * 0.2)])));
  [-12, 18, 48].forEach((x, i) => [0, 1].forEach(k => bayState.pd.push([x + (k ? 5 : -5), -270 + k * 45 + i * 8, 0, (k ? -1 : 1) * (1 + i * 0.2)])));

  bayState.pi = new THREE.InstancedMesh(box(0.5, 1.3, 0.5), new THREE.MeshStandardMaterial(), bayState.pd.length);
  bayState.pd.forEach((_, i) => bayState.pi.setColorAt(i, lc(BC[(i * 3) % 7])));
  bayState.pi.frustumCulled = false;
  scene.add(bayState.pi);

  bayState.ci = new THREE.InstancedMesh(box(1, 1, 1), new THREE.MeshStandardMaterial(), BT.length);
  BT.forEach((_, i) => bayState.ci.setColorAt(i, lc(BC[i % 7])));
  bayState.ci.frustumCulled = false;
  scene.add(bayState.ci);

  // Separate Neon Bay golden studs (persisted so they can't be infinitely farmed!)
  const bayStudCoords = [
    [20, -190], [20, -205], [20, -250], [20, -270],
    [-10, -215], [-10, -245], [50, -215], [50, -245],
    [-30, -230], [70, -230], [5, -200], [35, -260],
    [5, -260], [35, -200], [20, -130], [20, -150]
  ];
  ctx.BAY_SD = bayStudCoords.map(([x, z], idx) => {
    const g = new THREE.Group();
    const m = new THREE.Mesh(STUD_GEO, STUD_MAT);
    m.rotation.x = Math.PI / 2;
    g.add(m);
    g.position.set(x, 1.25, z);
    const collected = !!S.bayStuds[idx];
    g.visible = !collected;
    scene.add(g);
    return { x, z, idx, m: g, on: collected ? 0 : 1 };
  });
}

export function updateWorld(dt, t) {
  if (ctx.hubTowerCrystal) {
    ctx.hubTowerCrystal.rotation.y = t * 1.4;
    ctx.hubTowerCrystal.position.y = 10.9 + Math.sin(t * 2.5) * 0.25;
  }
  if (ctx.hubTowerHalo) {
    ctx.hubTowerHalo.rotation.z = t * 0.9;
    ctx.hubTowerHalo.scale.setScalar(1 + 0.08 * Math.sin(t * 3));
  }
  if (ctx.sea) ctx.sea.position.y = -0.25 + Math.sin(t * 0.9) * 0.08;
  ambientBoats.forEach((b, i) => {
    b.position.y = -0.1 + Math.sin(t * 1.4 + i) * 0.14;
    b.rotation.z = Math.sin(t * 1.1 + i) * 0.06;
  });
  ctx.clouds.forEach(c => {
    c.position.x += dt * 0.9;
    if (c.position.x > 95) c.position.x = -95;
  });
  ctx.skyObjs.forEach(pl => {
    const u = pl.userData;
    const a = t * u.sp + u.off;
    pl.position.set(Math.cos(a) * u.rad, u.y + Math.sin(a * 2) * 1.2, Math.sin(a) * u.rad);
    pl.rotation.y = -a + Math.PI / 2;
    pl.rotation.z = 0.18;
  });

  // Boost pad pulse
  boostPads.forEach((bp, i) => {
    bp.material.opacity = 0.48 + 0.42 * Math.sin(t * 6 + i);
  });

  if (gateRing && gateRing.visible) {
    gateRing.scale.setScalar(1 + 0.06 * Math.sin(t * 5));
  }

  // NPCs wander gently + bounce head
  ctx.NP.forEach((n, i) => {
    const id = n.userData.n;
    if (id !== 5 && id !== 6) {
      const a = t * 0.32 + i * 1.7;
      n.position.x = n.userData.hx + Math.cos(a) * 1.4;
      n.position.z = n.userData.hz + Math.sin(a) * 1.4;
      n.rotation.y = Math.atan2(Math.cos(a), -Math.sin(a));
    }
    if (n.userData.head) {
      n.userData.head.position.y = 2.3 + Math.sin(t * 3 + i) * 0.06;
    }
  });

  // Story golden beacon
  if (wb && wbBeam) {
    const w = ctx.wp();
    const show = !!w && ctx.mode !== 'splash' && ctx.mode !== 'mega';
    wb.visible = wbBeam.visible = show;
    if (show) {
      wb.position.set(w[0], 13.5 + Math.sin(t * 3) * 0.9, w[1]);
      wb.rotation.y = t * 2.2;
      wbBeam.position.set(w[0], 7, w[1]);
    }
  }

  // Floating ambient confetti
  if (pim) {
    pd.forEach((p, i) => {
      p[1] += dt * p[3];
      if (p[1] > 34) p[1] = 0.2;
      dm.position.set(p[0], p[1], p[2]);
      dm.scale.set(1, 1, 1);
      dm.rotation.set(t + i, t * 0.7 + i, 0);
      dm.updateMatrix();
      pim.setMatrixAt(i, dm.matrix);
    });
    pim.instanceMatrix.needsUpdate = true;
  }

  // City traffic
  if (tcI) {
    ctx.TR.forEach((c, i) => {
      const a = c[2];
      c[a ? 0 : 1] += c[3] * dt;
      if (Math.abs(c[a ? 0 : 1]) > 46) c[a ? 0 : 1] *= -1;
      dm.position.set(c[0], 0.6, c[1]);
      dm.scale.set(a ? 2.2 : 1.1, 0.9, a ? 1.1 : 2.2);
      dm.rotation.set(0, 0, 0);
      dm.updateMatrix();
      tcI.setMatrixAt(i, dm.matrix);
    });
    tcI.instanceMatrix.needsUpdate = true;
  }

  // Neon Bay traffic + pedestrians
  if (bayState.ci) {
    bayState.t.forEach((c, i) => {
      const a = c[2];
      const k = a ? 0 : 1;
      c[k] += c[3] * dt;
      if (a && (c[0] > 78 || c[0] < -38)) c[3] *= -1;
      if (!a && (c[1] > -172 || c[1] < -288)) c[3] *= -1;
      dm.position.set(c[0], 0.7, c[1]);
      dm.scale.set(a ? 2.4 : 1.2, 1, a ? 1.2 : 2.4);
      dm.rotation.set(0, 0, 0);
      dm.updateMatrix();
      bayState.ci.setMatrixAt(i, dm.matrix);
    });
    bayState.ci.instanceMatrix.needsUpdate = true;
  }
  if (bayState.pi) {
    bayState.pd.forEach((c, i) => {
      const a = c[2];
      const k = a ? 0 : 1;
      c[k] += c[3] * dt;
      if (a && (c[0] > 76 || c[0] < -36)) c[3] *= -1;
      if (!a && (c[1] > -174 || c[1] < -286)) c[3] *= -1;
      dm.position.set(c[0], 0.65 + Math.abs(Math.sin(c[k] * 3)) * 0.08, c[1]);
      dm.scale.set(1, 1, 1);
      dm.rotation.set(0, 0, 0);
      dm.updateMatrix();
      bayState.pi.setMatrixAt(i, dm.matrix);
    });
    bayState.pi.instanceMatrix.needsUpdate = true;
  }

  // Rotate Neon Bay studs gently
  ctx.BAY_SD.forEach(p => { if (p.on) p.m.rotation.y += dt * 3; });
}
