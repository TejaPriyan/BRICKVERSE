import * as THREE from 'three';
import { RED, S, clamp, ctx, save } from '../state.js';
import { at, brick, bx, flag, mat, wheel } from '../bricks.js';
import { sfxHorn, sfxStud, tone } from '../audio.js';
import { burst } from '../effects.js';
import { cam } from '../camera.js';

// Three real playable open-world rides: Express Train (rail loop), Pirate Ship (ocean), Prop Plane (sky!)
const TRAIN_R = 64;
const TRAIN_Y = 4.2;

let activeRide = null; // null | 'train' | 'ship' | 'plane'
let trainObj = null;
let shipObj = null;
let planeObj = null;
let propMesh = null;
const skyRings = [];

export const rideState = {
  // Train moves along circular elevated monorail track at r=64
  trainAng: 0,
  trainSpd: 0,
  // Pirate Ship sails freely on the open ocean outside islands
  shipX: -88,
  shipZ: 30,
  shipA: 0.4,
  shipV: 0,
  // Prop Plane flies above the clouds & islands
  planeX: 0,
  planeY: 28,
  planeZ: 72,
  planeA: Math.PI / 2,
  planeV: 18,
  ringsGot: 0
};

export function buildPlayableRides(scene) {
  // 1. Elevated Scenic Monorail Loop encircling the entire Grand Prix City (r = 64, y = 4.2)
  const railMat = new THREE.MeshStandardMaterial({ color: 0xcfd8dc, roughness: 0.35, metalness: 0.3 });
  const rail = new THREE.Mesh(new THREE.TorusGeometry(TRAIN_R, 0.55, 8, 96), railMat);
  rail.rotation.x = Math.PI / 2;
  rail.position.y = TRAIN_Y - 0.55;
  scene.add(rail);
  // Support pillars around ocean ring
  for (let i = 0; i < 16; i++) {
    const a = (i / 16) * Math.PI * 2;
    const px = Math.cos(a) * TRAIN_R;
    const pz = Math.sin(a) * TRAIN_R;
    // Leave clear gap over the Neon Bay bridge!
    if (Math.abs(px - 20) < 6 && pz < -50) continue;
    bx(1.2, TRAIN_Y, 1.2, 0x607d8b, px, TRAIN_Y / 2 - 0.5, pz, scene);
  }

  // Express Train (engine + passenger coach!)
  trainObj = new THREE.Group();
  at(brick(4.6, 2.2, 0x2e7d32, 1.6, false), 0, 0.4, 0, trainObj);
  at(brick(2.0, 2.2, 0x1b5e20, 2.0, false), -1.3, 2.0, 0, trainObj);
  at(brick(0.9, 0.9, 0x212121, 1.8, false, 'round'), 1.5, 2.0, 0, trainObj); // Chimney
  at(brick(0.8, 0.8, 0xfdd835, 0.8, false), 2.35, 1.1, 0, trainObj); // Headlamp
  // Coach trailer
  at(brick(4.4, 2.1, RED, 2.1, false), -5.2, 0.4, 0, trainObj);
  at(brick(4.0, 2.15, 0x81d4fa, 0.9, false, 'glass'), -5.2, 1.3, 0, trainObj);
  [-1.2, 1.2, -4.0, -6.4].forEach(wx => {
    at(wheel(0.45, 0.4), wx, 0.3, 1.15, trainObj);
    at(wheel(0.45, 0.4), wx, 0.3, -1.15, trainObj);
  });
  trainObj.position.set(TRAIN_R, TRAIN_Y, 0);
  scene.add(trainObj);

  // 2. Sailboat Pirate Ship on the open ocean!
  shipObj = new THREE.Group();
  at(brick(6.8, 3.0, 0x6d4c41, 1.2, false), 0, 0.2, 0, shipObj);
  at(brick(5.8, 2.8, 0x8d6e63, 0.9, false), -0.3, 1.4, 0, shipObj);
  at(brick(2.2, 2.6, 0x5d4037, 1.2, false), -2.2, 2.3, 0, shipObj);
  at(brick(0.55, 0.55, 0x4e342e, 7.2, false, 'round'), 0.4, 1.4, 0, shipObj); // Mast
  at(brick(0.35, 4.6, 0xffffff, 3.6, false), 0.7, 3.5, 0, shipObj); // Big white sail
  at(brick(0.3, 3.4, RED, 2.1, false), 2.1, 4.1, 0, shipObj);
  at(flag(0x212121), 0.4, 8.2, 0, shipObj);
  shipObj.position.set(rideState.shipX, 0, rideState.shipZ);
  scene.add(shipObj);

  // 3. Flyable Prop Plane high above the clouds!
  planeObj = new THREE.Group();
  at(brick(4.8, 1.6, RED, 1.2, false), 0, 0, 0, planeObj);
  at(brick(1.8, 1.2, 0x81d4fa, 0.9, false, 'glass'), -0.3, 1.2, 0, planeObj);
  at(brick(1.6, 7.2, 0xffffff, 0.3, false), 0.2, 0.6, 0, planeObj); // Wings
  at(brick(0.8, 2.4, RED, 0.25, false), -2.0, 0.9, 0, planeObj);
  at(brick(0.8, 0.25, 0xfdd835, 1.3, false), -2.1, 1.0, 0, planeObj);
  propMesh = new THREE.Mesh(new THREE.BoxGeometry(0.18, 2.6, 0.25), mat(0x212121));
  propMesh.position.set(2.55, 0.6, 0);
  planeObj.add(propMesh);
  planeObj.position.set(rideState.planeX, rideState.planeY, rideState.planeZ);
  scene.add(planeObj);

  // 10 Floating Golden Sky Rings to fly through!
  const ringMat = new THREE.MeshBasicMaterial({ color: 0xffd600, transparent: true, opacity: 0.85 });
  for (let i = 0; i < 10; i++) {
    const a = (i / 10) * Math.PI * 2;
    const rad = i % 2 === 0 ? 54 : 88;
    const m = new THREE.Mesh(new THREE.TorusGeometry(4.2, 0.38, 10, 28), ringMat.clone());
    m.position.set(Math.cos(a) * rad, 26 + (i % 3) * 7, Math.sin(a) * rad);
    m.rotation.y = -a;
    m.userData.on = true;
    scene.add(m);
    skyRings.push(m);
  }
}

export function startRide(kind) {
  activeRide = kind;
  ctx.mode = 'ride';
  ctx.auto = 0;
  ctx.tour = 0;
  ctx.tok++;
  ctx.closePanel();
  if (kind === 'train') {
    rideState.trainSpd = 12;
    ctx.say('🚂 Express Train! W/S speed · H whistle! Relax on the scenic ocean monorail loop!', 5500);
  } else if (kind === 'ship') {
    rideState.shipV = 0;
    ctx.say('🏴‍☠️ Pirate Ship! W/S sails · A/D steer · H bell! Sail around the entire ocean!', 5500);
  } else {
    rideState.planeV = 22;
    skyRings.forEach(r => { r.userData.on = true; r.visible = true; });
    rideState.ringsGot = 0;
    ctx.say('✈️ Prop Plane! W/S throttle · A/D turn · Space climb · Q/Shift descend! Fly through gold rings!', 6500);
  }
  ctx.setMsg(rideLabel());
  ctx.bar();
}

export function stopRide() { activeRide = null; }

export function rideHorn() {
  if (!activeRide) return;
  if (activeRide === 'train') {
    tone(294, 0.25, 'triangle', false, 0.06);
    tone(370, 0.28, 'triangle', false, 0.05);
    burst(trainObj.position.x, trainObj.position.y + 3.8, trainObj.position.z, 0xffffff, 8, 3, 5);
  } else if (activeRide === 'ship') {
    tone(520, 0.4, 'sine', false, 0.06);
  } else {
    sfxHorn();
  }
}

function rideLabel() {
  if (activeRide === 'train') return `🚂 Train · ${Math.abs(rideState.trainSpd * 3 | 0)} km/h`;
  if (activeRide === 'ship') return `🏴‍☠️ Pirate Ship · ${Math.abs(rideState.shipV * 2 | 0)} knots`;
  return `✈️ Plane · Alt ${rideState.planeY | 0}m · Rings ${rideState.ringsGot}/10`;
}

export function stepRides(dt, t) {
  const K = ctx.K, TC = ctx.TC;
  if (propMesh) propMesh.rotation.x += dt * (activeRide === 'plane' ? 28 : 14);
  // Subtle ring pulse
  skyRings.forEach((r, i) => { if (r.visible) r.scale.setScalar(1 + 0.06 * Math.sin(t * 4 + i)); });

  // Idle motion when player is NOT riding
  if (activeRide !== 'train') {
    rideState.trainAng += dt * 0.14;
    updateTrainTransform(t, false);
  }
  if (activeRide !== 'ship' && shipObj) {
    shipObj.position.y = Math.sin(t * 1.4) * 0.18;
    shipObj.rotation.z = Math.sin(t * 1.1) * 0.05;
  }
  if (activeRide !== 'plane' && planeObj) {
    const a = t * 0.25;
    planeObj.position.set(Math.cos(a) * 62, 32 + Math.sin(a * 2) * 2, Math.sin(a) * 62);
    planeObj.rotation.set(0, -a - Math.PI / 2, 0.22);
  }

  if (ctx.mode !== 'ride' || !activeRide) return;

  const f = (K.w || K.arrowup || TC.u ? 1 : 0) - (K.s || K.arrowdown || TC.d ? 1 : 0);
  const s = (K.a || K.arrowleft || TC.l ? 1 : 0) - (K.d || K.arrowright || TC.r ? 1 : 0);

  if (activeRide === 'train') {
    rideState.trainSpd = clamp(rideState.trainSpd + f * 18 * dt, -18, 28);
    rideState.trainAng += (rideState.trainSpd / TRAIN_R) * dt;
    updateTrainTransform(t, true);
    cam.tT.set(trainObj.position.x, trainObj.position.y + 2.2, trainObj.position.z);
    cam.tr = 18;
    cam.ph = 1.02;
    const tgtTh = Math.atan2(trainObj.position.x, trainObj.position.z) + 0.35;
    cam.th += Math.atan2(Math.sin(tgtTh - cam.th), Math.cos(tgtTh - cam.th)) * 0.06;
  } else if (activeRide === 'ship') {
    const drag = Math.pow(0.975, dt * 60);
    rideState.shipV = clamp((rideState.shipV + f * 14 * dt) * drag, -6, 17);
    rideState.shipA += s * dt * 1.45 * clamp(Math.abs(rideState.shipV) > 0.5 ? rideState.shipV / 4 : 0.7, -1, 1);
    const nx = rideState.shipX + Math.cos(rideState.shipA) * rideState.shipV * dt;
    const nz = rideState.shipZ - Math.sin(rideState.shipA) * rideState.shipV * dt;
    // Keep ship safely on ocean outside main land squares!
    const inMain = Math.abs(nx) < 60 && Math.abs(nz) < 60;
    const inBay = Math.abs(nx - 20) < 64 && nz < -166 && nz > -296;
    if (!inMain && !inBay && Math.hypot(nx, nz) < 280) {
      rideState.shipX = nx;
      rideState.shipZ = nz;
    } else {
      rideState.shipV *= -0.35;
    }
    if (Math.abs(rideState.shipV) > 4 && Math.random() < 0.3) {
      burst(rideState.shipX - Math.cos(rideState.shipA) * 3.5, 0.2, rideState.shipZ + Math.sin(rideState.shipA) * 3.5, 0xe3f2fd, 1, 2, 1);
    }
    shipObj.position.set(rideState.shipX, Math.sin(t * 1.6) * 0.2, rideState.shipZ);
    shipObj.rotation.set(Math.sin(t * 1.2) * 0.03, rideState.shipA, Math.sin(t * 1.3) * 0.05);
    cam.tT.set(rideState.shipX, 3.0, rideState.shipZ);
    cam.tr = 20;
    cam.ph = 1.05;
    cam.th += Math.atan2(Math.sin(rideState.shipA - Math.PI / 2 - cam.th), Math.cos(rideState.shipA - Math.PI / 2 - cam.th)) * 0.07;
  } else if (activeRide === 'plane') {
    rideState.planeV = clamp(rideState.planeV + f * 18 * dt, 10, 40);
    rideState.planeA += s * dt * 1.65;
    const climb = (K[' '] || TC.j ? 1 : 0) - (K.q || K.shift ? 1 : 0);
    rideState.planeY = clamp(rideState.planeY + climb * 16 * dt, 10, 68);
    rideState.planeX = clamp(rideState.planeX + Math.cos(rideState.planeA) * rideState.planeV * dt, -220, 260);
    rideState.planeZ = clamp(rideState.planeZ - Math.sin(rideState.planeA) * rideState.planeV * dt, -260, 200);
    planeObj.position.set(rideState.planeX, rideState.planeY, rideState.planeZ);
    planeObj.rotation.set(0, rideState.planeA, s * 0.42);
    cam.tT.set(rideState.planeX, rideState.planeY, rideState.planeZ);
    cam.tr = 17;
    cam.ph = 1.1;
    cam.th += Math.atan2(Math.sin(rideState.planeA - Math.PI / 2 - cam.th), Math.cos(rideState.planeA - Math.PI / 2 - cam.th)) * 0.08;

    skyRings.forEach(r => {
      if (!r.userData.on) return;
      if (r.position.distanceTo(planeObj.position) < 6.0) {
        r.userData.on = false;
        r.visible = false;
        rideState.ringsGot++;
        S.score += 25;
        S.studs += 1;
        save();
        ctx.hud();
        sfxStud(rideState.ringsGot);
        burst(r.position.x, r.position.y, r.position.z, 0xffd600, 18, 9, 5);
        ctx.toast(`✈️ Ring ${rideState.ringsGot}/10! +25 ★ +1 🪙`);
        if (rideState.ringsGot === 10) {
          S.bricks += 3; save(); ctx.hud();
          ctx.toast('🌟 All 10 Sky Rings cleared! +3 🧱 bonus!');
        }
      }
    });
  }
  ctx.setMsg(rideLabel());
}

function updateTrainTransform(t, smoking) {
  if (!trainObj) return;
  const a = rideState.trainAng;
  trainObj.position.set(Math.cos(a) * TRAIN_R, TRAIN_Y, Math.sin(a) * TRAIN_R);
  trainObj.rotation.y = -a - Math.PI / 2;
  if (smoking && Math.abs(rideState.trainSpd) > 3 && Math.random() < 0.25) {
    burst(trainObj.position.x, trainObj.position.y + 3.8, trainObj.position.z, 0xffffff, 1, 1.5, 3);
  }
}

export function openRidesMenu() {
  ctx.panel(`
    <h3>🚲 Playable Open-World Rides</h3>
    <p>Hop into live brick vehicles across the Hub, ocean, and skies!</p>
    <div class="panel-grid">
      <button class="model-card" data-a="ridego" data-b="train"><span class="mc-ico">🚂</span><span class="mc-name">Express Train</span><span class="mc-meta">Ocean monorail loop</span></button>
      <button class="model-card" data-a="ridego" data-b="ship"><span class="mc-ico">🏴‍☠️</span><span class="mc-name">Pirate Ship</span><span class="mc-meta">Sail the open sea</span></button>
      <button class="model-card mc-crown" data-a="ridego" data-b="plane"><span class="mc-ico">✈️</span><span class="mc-name">Prop Plane</span><span class="mc-meta">Fly &amp; 10 Sky Rings!</span></button>
    </div>
    <button class="bt" data-a="close" style="--c:#546e7a">Close</button>
  `, true);
}
