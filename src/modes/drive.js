import * as THREE from 'three';
import { $, S, clamp, ctx, save } from '../state.js';
import { engSet, sfxBoost, sfxFanfare, sfxHorn, sfxStud, tone } from '../audio.js';
import { burst, fireworks } from '../effects.js';
import { land, setBrakeLights, setRaceGateMarker } from '../world.js';
import { cam } from '../camera.js';

export const dv = { x: 52, z: 8, a: Math.PI / 2, v: 0 };
let got = 0;
let dvT = 0;
let lap = 0;
let cs = 0;
let bst = 0;
let bstMax = 1.2;
let cy = 0;
let vy = 0;
let airTime = 0;
let raceMode = 'race'; // 'race' | 'bay'
let countdown = 0;
let lastCdInt = 0;
let job = { st: 0 };
let jm = null;
let jobTimer = null;
let ghostCar = null;
let ghostRec = [];
let ghostRecTimer = 0;

const JP = [
  [20, -230], [-10, -200], [50, -260], [-10, -260],
  [50, -200], [20, -190], [20, -270], [-30, -230], [70, -230]
];

export function initDrive(scene) {
  jm = new THREE.Mesh(
    new THREE.CylinderGeometry(1.7, 1.7, 15, 18, 1, true),
    new THREE.MeshBasicMaterial({
      color: 0xffee58,
      transparent: true,
      opacity: 0.45,
      side: THREE.DoubleSide,
      depthWrite: false
    })
  );
  jm.visible = false;
  scene.add(jm);

  // Translucent Cyan Ghost Car for PB Race Replay!
  ghostCar = new THREE.Group();
  const gm = new THREE.MeshBasicMaterial({ color: 0x00e5ff, transparent: true, opacity: 0.36, depthWrite: false });
  const body = new THREE.Mesh(new THREE.BoxGeometry(4, 1.0, 2), gm);
  body.position.y = 0.85;
  const cab = new THREE.Mesh(new THREE.BoxGeometry(2, 0.9, 1.8), gm);
  cab.position.set(-0.4, 1.75, 0);
  ghostCar.add(body, cab);
  ghostCar.visible = false;
  scene.add(ghostCar);
}

export function getDriveState() {
  return { ...dv, raceMode, lap, cs, got, dvT, bst, job };
}

export function getJobTarget() {
  return job.st ? job.t : (raceMode === 'race' && ctx.GT[cs] ? ctx.GT[cs] : null);
}

export function stopDrive() {
  engSet(0);
  setBrakeLights(false);
  setRaceGateMarker(null, false);
  if (jm) jm.visible = false;
  if (ghostCar) ghostCar.visible = false;
  if (jobTimer) { clearTimeout(jobTimer); jobTimer = null; }
  job = { st: 0 };
  const rh = $('#race-hud');
  if (rh) rh.hidden = true;
  const cd = $('#countdown');
  if (cd) cd.hidden = true;
}

export function honkHorn() {
  if (ctx.mode !== 'drive') return;
  sfxHorn();
  burst(dv.x, cy + 2.2, dv.z, 0xfdd835, 6, 4, 4);
}

function showCd(txt) {
  const cd = $('#countdown');
  if (!cd) return;
  cd.textContent = txt;
  cd.hidden = false;
  cd.style.animation = 'none';
  void cd.offsetHeight;
  cd.style.animation = '';
}

export function startRace(freeRoam = false) {
  stopDrive();
  ctx.mode = 'drive';
  ctx.auto = 0;
  ctx.tour = 0;
  ctx.tok++;
  raceMode = freeRoam ? 'bay' : 'race';
  Object.assign(dv, freeRoam ? { x: 20, z: -176, a: Math.PI / 2, v: 0 } : { x: 52, z: 8, a: Math.PI / 2, v: 0 });
  got = 0;
  dvT = 0;
  lap = 0;
  cs = 0;
  bst = 0;
  cy = 0;
  vy = 0;
  airTime = 0;
  bstMax = S.upgrades.upg_turbo ? 1.56 : 1.2;
  ghostRec = [];
  ghostRecTimer = 0;

  ctx.RV.forEach((r, i) => {
    r.g.position.set(50 + i * 4, 0, 16);
    r.w = 0;
    r.p = 0;
  });
  ctx.SD.forEach(p => { p.on = 1; p.m.visible = true; });

  cam.tr = 15;
  cam.ph = 1.05;
  cam.th = 0;
  cam.T.set(dv.x, 1, dv.z);
  cam.tT.copy(cam.T);

  if (freeRoam) {
    countdown = 0;
    setRaceGateMarker(null, false);
    ctx.say('Welcome to Neon Bay! Collect studs & pick up taxi fares at the yellow beacon.', 7000);
    jobNext();
  } else {
    countdown = 3.2;
    lastCdInt = 4;
    setRaceGateMarker(ctx.GT[0], true, false);
    ctx.say('3-lap Grand Prix! WASD/Arrows to drive · Space brake/drift · H horn · Drive north at the pink arch for Neon Bay!', 6500);
  }
  ctx.setMsg(getRaceMsg());
  ctx.bar();
}

function getRaceMsg() {
  if (raceMode === 'bay') {
    const bayLeft = ctx.BAY_SD.filter(p => !S.bayStuds[p.idx]).length;
    return `Neon Bay · Studs left ${bayLeft}/${ctx.BAY_SD.length}` +
      (job.st ? ` · Taxi: ${job.st === 1 ? 'Pick up' : 'Drop off'} ${Math.hypot(job.t[0] - dv.x, job.t[1] - dv.z) | 0}m` : ' · Fares: ' + (S.jobs || 0));
  }
  const place = 1 + ctx.RV.filter(r => r.p > lap * 8 + cs).length;
  return `Lap ${Math.min(lap + 1, 3)}/3 · P${place}/3 · Studs ${got}/${ctx.SD.length} · ${dvT.toFixed(1)}s` + (S.bt ? ` · Best ${S.bt.toFixed(1)}s` : '');
}

function jobNext() {
  if (ctx.mode !== 'drive') return;
  const a = JP[(Math.random() * JP.length) | 0];
  let b;
  do { b = JP[(Math.random() * JP.length) | 0]; } while (b === a);
  if (Math.hypot(a[0] - dv.x, a[1] - dv.z) < 20) {
    jobTimer = setTimeout(jobNext, 400);
    return;
  }
  job = { st: 1, t: a, d: b };
  jm.position.set(a[0], 7.5, a[1]);
  jm.material.color.setHex(0xffee58);
  jm.visible = true;
}

function jobStep() {
  if (!job.st || Math.hypot(job.t[0] - dv.x, job.t[1] - dv.z) > 4.2) return;
  if (job.st === 1) {
    job.st = 2;
    job.t = job.d;
    job.t1 = dvT;
    jm.position.set(job.t[0], 7.5, job.t[1]);
    jm.material.color.setHex(0x40c4ff);
    ctx.say('Passenger aboard! Follow the compass to the blue beacon!', 5000);
    tone(660, 0.16, 'triangle');
    burst(dv.x, 1.5, dv.z, 0xffee58, 12, 6, 5);
  } else {
    const fast = dvT - job.t1 < 45 ? 3 : 0;
    S.studs += 3 + fast;
    S.score += 40;
    S.jobs = (S.jobs || 0) + 1;
    S.stats.fares = (S.stats.fares || 0) + 1;
    S.stats.studsEarned = (S.stats.studsEarned || 0) + 3 + fast;
    save();
    ctx.hud();
    sfxFanfare();
    burst(dv.x, 2, dv.z, 0x40c4ff, 22, 9, 7);
    ctx.toast(`🚕 Fare delivered! +${3 + fast} studs${fast ? ' (FAST!)' : ''}`);
    ctx.say(`Fare delivered! Total fares: ${S.jobs}. ${S.jobs >= 3 && (S.sp || 0) === 4 ? 'Visit Neon Nina for Jewel 5!' : ''}`, 5000);
    jm.visible = false;
    job = { st: 0 };
    const t = ctx.tok;
    jobTimer = setTimeout(() => { if (ctx.mode === 'drive' && ctx.tok === t) jobNext(); }, 2200);
  }
}

function finishRace() {
  const pl = 1 + ctx.RV.filter(r => r.p >= 24).length;
  const finishTime = dvT;
  const reward = (pl === 1 ? 2 : 0) + (S.done.race ? 1 : 3);
  S.bricks += reward;
  S.done.race = 1;
  S.score += pl === 1 ? 200 : 120;
  const isPB = !S.bt || finishTime < S.bt;
  if (isPB) {
    S.bt = finishTime;
    if (ghostRec.length > 4) S.ghost = ghostRec.slice(0, 600);
  }
  if (pl === 1) S.stats.racesWon = (S.stats.racesWon || 0) + 1;
  save();
  ctx.hud();
  engSet(0);
  fireworks(dv.x, 3, dv.z, 3);
  sfxFanfare();
  setRaceGateMarker(null, false);
  ctx.panel(`
    <h3>🏁 Race Complete!</h3>
    <p>Place: <b>P${pl}/3</b> ${pl === 1 ? '🥇' : pl === 2 ? '🥈' : '🥉'}</p>
    <p>Time: <b>${finishTime.toFixed(1)}s</b>${isPB ? ' <span class="tag tag-gold">NEW BEST!</span>' : ''}</p>
    <p>Best Time: <b>${S.bt.toFixed(1)}s</b></p>
    <p>Rewards: <b>+${reward} 🧱</b> · <b>+${pl === 1 ? 200 : 120} ★</b></p>
    <div class="seg-row">
      <button class="bt" data-a="raceagain" style="--c:#43a047">Race Again</button>
      <button class="bt" data-a="bay" style="--c:#ec407a">Roam Neon Bay</button>
      <button class="bt" data-a="home" style="--c:#546e7a">Hub</button>
    </div>
  `);
  raceMode = 'bay';
  lap = 0;
  cs = 0;
  dvT = 0;
  if (!job.st) jobNext();
}

export function stepDrive(dt, t) {
  // Handle 3-2-1-GO countdown
  if (countdown > 0) {
    countdown -= dt;
    const ci = Math.ceil(countdown);
    if (ci < lastCdInt && ci > 0) {
      lastCdInt = ci;
      showCd(String(ci));
      tone(440, 0.16, 'triangle');
    }
    if (countdown <= 0) {
      showCd('GO!');
      tone(880, 0.3, 'triangle');
      setTimeout(() => { const cd = $('#countdown'); if (cd) cd.hidden = true; }, 650);
    }
    ctx.car.position.set(dv.x, 0, dv.z);
    ctx.car.rotation.y = dv.a;
    cam.T.set(dv.x, 1, dv.z);
    cam.tT.copy(cam.T);
    return;
  }

  dvT += dt;
  const K = ctx.K;
  const TC = ctx.TC;
  const f = (K.w || K.arrowup || TC.u ? 1 : 0) - (K.s || K.arrowdown || TC.d ? 1 : 0);
  const s = (K.a || K.arrowleft || TC.l ? 1 : 0) - (K.d || K.arrowright || TC.r ? 1 : 0);
  const braking = !!K[' '];
  if ($('#panel') && !$('#panel').hidden) {
    dv.v *= Math.pow(0.88, dt * 60);
    setBrakeLights(true);
    engSet(0);
    return;
  }
  setBrakeLights(braking || f < 0);

  // Frame-rate independent drag & braking!
  const vStats = S.vehicle === 'kart'
    ? { accel: 25, max: 23, turn: 2.55, jump: 9.5 }
    : S.vehicle === 'monster'
      ? { accel: 19, max: 26, turn: 1.85, jump: 13.0 }
      : { accel: 22, max: 25, turn: 2.1, jump: 10.5 };
  const dragBase = braking ? 0.91 : 0.99;
  const dragFactor = Math.pow(dragBase, dt * 60);
  const maxSpd = bst > 0 ? vStats.max + 12 : vStats.max;
  dv.v = clamp((dv.v + f * vStats.accel * dt) * dragFactor, -9, maxSpd);
  dv.a += s * dt * (braking ? vStats.turn + 0.5 : vStats.turn) * clamp(dv.v / 6.5, -1, 1);

  const nx = dv.x + Math.cos(dv.a) * dv.v * dt;
  const nz = dv.z - Math.sin(dv.a) * dv.v * dt;
  if (land(nx, nz)) {
    dv.x = nx;
    dv.z = nz;
  } else {
    dv.v *= -0.4;
    ctx.shake(0.18);
    tone(110, 0.08, 'sawtooth');
  }

  // Auto-switch telemetry mode if player drives north into Neon Bay
  if (raceMode === 'race' && dv.z < -105) {
    raceMode = 'bay';
    setRaceGateMarker(null, false);
    if (!job.st) jobNext();
    ctx.say('Entering Neon Bay! Pick up fares at the yellow beacon.', 5000);
  }

  // Obstacle collisions
  for (const o of ctx.OB) {
    const dx = dv.x - o[0];
    const dz = dv.z - o[1];
    const d = Math.hypot(dx, dz) || 0.01;
    const m = o[2] + 1.25;
    if (d < m) {
      dv.x = o[0] + (dx / d) * m;
      dv.z = o[1] + (dz / d) * m;
      const headOn = Math.max(0, -(Math.cos(dv.a) * dx - Math.sin(dv.a) * dz) / d);
      dv.v *= 1 - 0.55 * headOn;
      if (headOn > 0.4) ctx.shake(0.16);
    }
  }

  // Traffic & rival collisions
  const dynamicCars = [...ctx.TR, ...ctx.RV.map(r => [r.g.position.x, r.g.position.z])];
  for (const c of dynamicCars) {
    const d = Math.hypot(c[0] - dv.x, c[1] - dv.z) || 0.01;
    if (d < 2.4) {
      dv.v *= -0.42;
      dv.x += ((dv.x - c[0]) / d) * 0.65;
      dv.z += ((dv.z - c[1]) / d) * 0.65;
      tone(120, 0.08, 'sawtooth');
      ctx.shake(0.22);
    }
  }

  // Boost pads!
  for (const p of ctx.BPD) {
    if (Math.hypot(p[0] - dv.x, p[1] - dv.z) < 2.5) {
      if (bst <= 0.2) {
        sfxBoost();
        burst(dv.x, 0.6, dv.z, [0x00e5ff, 0xff9800], 14, 7, 4);
      }
      bst = bstMax;
      dv.v = Math.max(dv.v, 31);
    }
  }

  // Jump ramps!
  for (const r of ctx.RMP) {
    if (Math.hypot(r[0] - dv.x, r[1] - dv.z) < 2.9 && cy < 0.25 && dv.v > 8) {
      vy = Math.min(S.vehicle === 'monster' ? 13 : 10.5, dv.v * 0.42);
      tone(320, 0.22, 'triangle');
      burst(dv.x, 0.4, dv.z, 0xfdd835, 10, 6, 4);
    }
  }

  // Boost flame trail
  if (bst > 0) {
    bst = Math.max(0, bst - dt);
    if (Math.random() < 0.55) {
      burst(dv.x - Math.cos(dv.a) * 2.1, cy + 0.6, dv.z + Math.sin(dv.a) * 2.1, Math.random() < 0.5 ? 0x00e5ff : 0xff9800, 1, 2, 1.5);
    }
  }

  // Drift sparks
  if (braking && Math.abs(dv.v) > 10 && Math.abs(s) > 0 && Math.random() < 0.45) {
    burst(dv.x - Math.cos(dv.a) * 1.4, 0.2, dv.z + Math.sin(dv.a) * 1.4, 0xffe082, 1, 3, 2);
  }

  // Vertical jump physics + air-time bonus!
  if (cy > 0 || vy > 0) {
    cy += vy * dt;
    vy -= 22 * dt;
    airTime += dt;
    if (cy <= 0) {
      cy = 0;
      vy = 0;
      if (airTime > 0.7) {
        S.score += 15;
        save();
        ctx.hud();
        ctx.toast('🚀 Big Air! +15 ★');
      }
      airTime = 0;
    }
  }

  ctx.car.position.set(dv.x, cy, dv.z);
  ctx.car.rotation.y = dv.a;
  ctx.car.userData.w.forEach(w => { w.rotation.z -= dv.v * dt * 2; });

  cam.T.set(dv.x, 1 + cy * 0.4, dv.z);
  cam.tT.copy(cam.T);
  const diffAng = Math.atan2(Math.sin(dv.a - Math.PI / 2 - cam.th), Math.cos(dv.a - Math.PI / 2 - cam.th));
  cam.th += diffAng * clamp(dt * 4.8, 0, 0.25);

  // Rivals update
  ctx.RV.forEach(r => {
    r.g.visible = raceMode === 'race';
    if (raceMode !== 'race') return;
    const tgt = ctx.GT[r.w % 8];
    const dx = tgt[0] - r.g.position.x;
    const dz = tgt[1] - r.g.position.z;
    const d = Math.hypot(dx, dz) || 1;
    if (d < 6) { r.w++; r.p++; }
    r.g.position.x += (dx / d) * r.sp * dt;
    r.g.position.z += (dz / d) * r.sp * dt;
    r.g.rotation.y = Math.atan2(-dz, dx);
  });

  // Checkpoints (Race Mode)
  if (raceMode === 'race') {
    const g = ctx.GT[cs];
    if (Math.hypot(g[0] - dv.x, g[1] - dv.z) < 7.5) {
      cs++;
      tone(700, 0.1, 'triangle');
      burst(g[0], 2.5, g[1], 0x00e5ff, 12, 8, 5);
      if (cs === 8) {
        cs = 0;
        lap++;
        tone(920, 0.25, 'triangle');
        if (lap >= 3) {
          finishRace();
        } else {
          ctx.say(`Lap ${lap} done! (${dvT.toFixed(1)}s) — ${3 - lap} to go!`, 3500);
        }
      }
      if (raceMode === 'race') {
        const ng = ctx.GT[cs];
        setRaceGateMarker(ng, true, Math.abs(ng[1]) === 52 && ng[0] === 0);
      }
    }
  }

  // Stud pickup (race track studs + persistent Neon Bay studs, with Stud Magnet support!)
  const magR = S.upgrades.upg_magnet ? 5.6 : 2.1;
  ctx.SD.forEach(p => {
    p.m.rotation.y += dt * 3;
    if (!p.on) return;
    const dist = Math.hypot(p.x - dv.x, p.z - dv.z);
    if (dist < magR) {
      p.on = 0;
      p.m.visible = false;
      got++;
      S.studs++;
      S.score += 5;
      sfxStud(got);
      burst(p.x, 1.4, p.z, 0xffd600, 10, 6, 4);
      if (got % 5 === 0) {
        S.bricks++;
        ctx.toast('+1 🧱 for 5 studs!');
      }
      if (got === ctx.SD.length) {
        S.bricks += 2;
        S.score += 100;
        ctx.toast('✨ All track studs collected! +2 🧱 +100 ★');
        sfxFanfare();
      }
      save();
      ctx.hud();
    }
  });

  ctx.BAY_SD.forEach(p => {
    if (!p.on) return;
    if (Math.hypot(p.x - dv.x, p.z - dv.z) < magR) {
      p.on = 0;
      p.m.visible = false;
      S.bayStuds[p.idx] = 1;
      S.studs += 2;
      S.score += 15;
      sfxStud(6);
      burst(p.x, 1.4, p.z, 0x00e5ff, 12, 6, 4);
      ctx.toast('🌴 Neon Stud! +2 🪙');
      save();
      ctx.hud();
    }
  });

  jobStep();
  engSet(1, dv.v);

  // Rotate taxi beacon
  if (jm && jm.visible) {
    jm.rotation.y = t * 2.5;
  }

  // Record & play back Race Ghost Replay!
  let splitHtml = '';
  if (raceMode === 'race') {
    ghostRecTimer += dt;
    if (ghostRecTimer >= 0.14 && ghostRec.length < 600) {
      ghostRecTimer = 0;
      ghostRec.push([Math.round(dvT * 10) / 10, Math.round(dv.x * 10) / 10, Math.round(dv.z * 10) / 10, Math.round(dv.a * 100) / 100]);
    }
    if (ghostCar && Array.isArray(S.ghost) && S.ghost.length > 2) {
      const idx = S.ghost.findIndex(s => s[0] >= dvT);
      const gs = idx < 0 ? S.ghost[S.ghost.length - 1] : S.ghost[idx];
      if (gs) {
        ghostCar.visible = true;
        ghostCar.position.set(gs[1], 0, gs[2]);
        ghostCar.rotation.y = gs[3];
        const ghostDist = Math.hypot(gs[1] - dv.x, gs[2] - dv.z);
        splitHtml = `<div style="font-size:10px;color:#00e5ff;margin-top:2px">👻 Ghost ${ghostDist | 0}m</div>`;
      }
    }
  } else if (ghostCar) {
    ghostCar.visible = false;
  }

  // Update Race Telemetry HUD
  if ((dvT * 6 | 0) !== ((dvT - dt) * 6 | 0)) {
    ctx.setMsg(getRaceMsg());
  }
  const rh = $('#race-hud');
  if (rh) {
    rh.hidden = false;
    const kmh = Math.abs(Math.round(dv.v * 4.5));
    const nPct = Math.round((bst / bstMax) * 100);
    const tgt = getJobTarget();
    let compHtml = '';
    if (tgt) {
      const angTo = Math.atan2(-(tgt[1] - dv.z), tgt[0] - dv.x);
      const rel = ((dv.a - angTo) * 180) / Math.PI;
      const dist = Math.hypot(tgt[0] - dv.x, tgt[1] - dv.z) | 0;
      compHtml = `<div class="compass-card"><div class="compass-arrow" style="transform:rotate(${rel.toFixed(0)}deg)">▲</div><div>${job.st ? (job.st === 1 ? 'Pickup' : 'Dropoff') : 'Gate'} ${dist}m</div></div>`;
    }
    rh.innerHTML = `<div class="speedo"><div class="speedo-val">${kmh}</div><div class="speedo-unit">${bst > 0 ? '⚡ BOOST!' : 'KM/H'}</div><div class="nitro-bar"><u style="width:${nPct}%"></u></div>${splitHtml}</div>${compHtml}`;
  }
}
