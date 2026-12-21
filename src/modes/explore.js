import * as THREE from 'three';
import { $, A, S, clamp, ctx, save } from '../state.js';
import { bx, disposeGroup, mat } from '../bricks.js';
import { engSet, sfxJump, sfxStud, tone } from '../audio.js';
import { burst } from '../effects.js';
import { land } from '../world.js';

export const fp = {
  x: 5,
  z: 5,
  y: 0,
  vy: 0,
  yaw: 0.785,
  pitch: 0,
  st: 0,
  coyote: 0,
  jumpBuf: 0,
  bob: 0,
  fly: false,
  thirdPerson: true,
  swing: 0
};

let avatarObj = null;
let limbs = { lArm: null, rArm: null, lLeg: null, rLeg: null };

export function rebuildPlayerAvatar() {
  if (!ctx.scene) return;
  if (!avatarObj) {
    avatarObj = new THREE.Group();
    avatarObj.visible = false;
    ctx.scene.add(avatarObj);
  }
  disposeGroup(avatarObj);
  const av = S.avatar || { skin: 0xfdd835, shirt: 0x1e88e5, pants: 0x37474f, hat: 0xe53935 };
  // Pivoted legs
  const mkLimb = (w, h, d, col, x, y) => {
    const p = new THREE.Group();
    p.position.set(x, y, 0);
    bx(w, h, d, col, 0, -h / 2, 0, p);
    avatarObj.add(p);
    return p;
  };
  limbs.lLeg = mkLimb(0.46, 0.78, 0.52, av.pants, -0.28, 0.78);
  limbs.rLeg = mkLimb(0.46, 0.78, 0.52, av.pants, 0.28, 0.78);
  bx(1.18, 1.08, 0.74, av.shirt, 0, 1.32, 0, avatarObj);
  limbs.lArm = mkLimb(0.32, 0.92, 0.4, av.shirt, -0.78, 1.78);
  limbs.rArm = mkLimb(0.32, 0.92, 0.4, av.shirt, 0.78, 1.78);
  const hd = new THREE.Mesh(new THREE.CylinderGeometry(0.5, 0.5, 0.88, 14), mat(av.skin));
  hd.position.set(0, 2.3, 0);
  hd.castShadow = true;
  avatarObj.add(hd);
  // Eyes & smile facing -Z (forward direction when yaw = 0!)
  [-0.18, 0.18].forEach(o => bx(0.12, 0.16, 0.08, 0x111111, o, 2.36, -0.47, avatarObj));
  bx(0.36, 0.09, 0.08, 0x111111, 0, 2.1, -0.47, avatarObj);
  // Cap + visor brim
  const hat = new THREE.Mesh(new THREE.CylinderGeometry(0.56, 0.56, 0.34, 14), mat(av.hat));
  hat.position.set(0, 2.86, 0);
  avatarObj.add(hat);
  bx(0.86, 0.1, 0.45, av.hat, 0, 2.74, -0.58, avatarObj);
}

export function toggleThirdPerson() {
  fp.thirdPerson = !fp.thirdPerson;
  ctx.say(fp.thirdPerson ? '🧍 3rd-Person Minifig camera ON!' : '👁 1st-Person camera ON!', 2500);
  ctx.bar();
}

export function getFpState() { return fp; }

function fpFloor(x, z) {
  let g = 0;
  for (const b of ctx.fpW) {
    if (b[5] <= fp.y + 0.65 && b[5] > g && x + 0.35 > b[0] && x - 0.35 < b[1] && z + 0.35 > b[2] && z - 0.35 < b[3]) {
      g = b[5];
    }
  }
  return g;
}

function fpBlocked(x, z) {
  if (ctx.fpW) {
    const ox = ctx.mg.position.x;
    const oz = ctx.mg.position.z;
    const q = ctx.kind === 'metro' ? 118 : 30;
    if (Math.abs(x - ox) > q || Math.abs(z - oz) > q) return true;
    return ctx.fpW.some(b => b[4] < fp.y + 1.7 && b[5] > fp.y + 0.65 && x + 0.5 > b[0] && x - 0.5 < b[1] && z + 0.5 > b[2] && z - 0.5 < b[3]);
  }
  return !land(x, z) || ctx.OB.some(o => Math.hypot(x - o[0], z - o[1]) < o[2] + 0.8);
}

export function fpStart(px = 5, pz = 5, yaw = 0.785) {
  engSet(0);
  ctx.mode = 'fp';
  ctx.fpW = null;
  ctx.auto = 0;
  ctx.tour = 0;
  ctx.tok++;
  ctx.closePanel();
  Object.assign(fp, { x: px, z: pz, y: 0, vy: 0, yaw, pitch: 0, coyote: 0, jumpBuf: 0, bob: 0, fly: false });
  rebuildPlayerAvatar();
  ctx.bar();
  ctx.say('Explore! WASD walk · C 3rd/1st person · V fly · Shift sprint · Space jump · E interact · F exit.', 7000);
}

export function toggleFpFly() {
  fp.fly = !fp.fly;
  fp.vy = 0;
  ctx.say(fp.fly ? '🦅 Fly mode ON! Space rises, Shift/Q descends, WASD glides freely!' : 'Walk mode ON.', 3000);
  ctx.bar();
}

export function fpLook(dx, dy) {
  fp.yaw -= dx * 0.0045;
  fp.pitch = clamp(fp.pitch - dy * 0.0038, -1.4, 1.4);
}

export function fpWalkIn(boxes, spawnX, spawnZ) {
  ctx.fpW = boxes;
  Object.assign(fp, { x: spawnX, z: spawnZ, y: 0, vy: 0, yaw: 0, pitch: 0, coyote: 0, jumpBuf: 0, bob: 0 });
  ctx.mode = 'fp';
  ctx.tok++;
  ctx.bar();
  ctx.say('Walk inside your creation! Drag to look · WASD move · Space jump · F exit.', 6500);
}

export function fpStop() {
  if (avatarObj) avatarObj.visible = false;
  if (document.pointerLockElement) {
    try { document.exitPointerLock(); } catch (_) {}
  }
  const pr = $('#prompt');
  if (pr) pr.hidden = true;
}

export function getNearbyTarget(px, pz, dr = false) {
  for (const n of ctx.NP) {
    if (Math.hypot(n.position.x - px, n.position.z - pz) < (dr ? 9 : 4.2)) {
      return { type: 'npc', obj: n, label: `Talk to ${n.userData.name}` };
    }
  }
  if (!dr) {
    let best = null, bd = 8.2;
    A.forEach(a => {
      const d = Math.hypot(a.x - px, a.z - pz);
      if (d < bd) { bd = d; best = a; }
    });
    if (best) return { type: 'bld', obj: best, label: `Enter ${best.n}` };
  }
  return null;
}

export function useInteract() {
  if (ctx.mode === 'fp' && ctx.fpW) {
    ctx.say('Press F or click Hub to leave the Mega Build interior.', 3000);
    return;
  }
  const dr = ctx.mode === 'drive';
  const st = dr ? ctx.driveState() : fp;
  const near = getNearbyTarget(st.x, st.z, dr);
  if (!near) {
    ctx.say(dr ? 'Drive closer to a character to talk!' : 'Walk up to a character or building and press E.', 3000);
    return;
  }
  if (near.type === 'npc') ctx.talk(near.obj.userData.n);
  else ctx.openBuilding(near.obj);
}

export function stepFp(dt) {
  const K = ctx.K;
  const TC = ctx.TC;
  const sp = fp.fly ? 14 : (K.shift ? 9.5 : 5.4);
  let f = (K.w || K.arrowup || TC.u ? 1 : 0) - (K.s || K.arrowdown || TC.d ? 1 : 0);
  let s = (K.d || K.arrowright || TC.r ? 1 : 0) - (K.a || K.arrowleft || TC.l ? 1 : 0);
  const len = Math.hypot(f, s);
  if (len > 1) { f /= len; s /= len; }

  const c = Math.cos(fp.yaw);
  const n = Math.sin(fp.yaw);
  const dx = (-n * f + c * s) * sp * dt;
  const dz = (-c * f - n * s) * sp * dt;

  if (fp.fly) {
    fp.x += dx;
    fp.z += dz;
    const up = (K[' '] || TC.j ? 1 : 0) - (K.q || K.c ? 1 : 0);
    fp.y = clamp(fp.y + up * 12 * dt, 0.2, 85);
    fp.vy = 0;
    fp.bob = 0;
  } else {
    if (!fpBlocked(fp.x + dx, fp.z)) fp.x += dx;
    if (!fpBlocked(fp.x, fp.z + dz)) fp.z += dz;

    const gy = ctx.fpW ? fpFloor(fp.x, fp.z) : 0;
    const grounded = fp.y <= gy + 0.03;
    if (grounded) fp.coyote = 0.12;
    else fp.coyote = Math.max(0, fp.coyote - dt);

    if (K[' '] || TC.j) fp.jumpBuf = 0.12;
    else fp.jumpBuf = Math.max(0, fp.jumpBuf - dt);

    if (fp.jumpBuf > 0 && fp.coyote > 0) {
      fp.vy = S.upgrades.upg_jump ? 9.5 : 6.8;
      fp.coyote = 0;
      fp.jumpBuf = 0;
      sfxJump();
      burst(fp.x, fp.y + 0.15, fp.z, 0xffffff, 5, 3, 2);
    }
    fp.vy -= 21 * dt;
    fp.y += fp.vy * dt;
    if (fp.y <= gy) {
      fp.y = gy;
      fp.vy = 0;
    }

    if (len > 0 && fp.y <= gy + 0.05) {
      fp.st += dt * sp;
      fp.bob += dt * (K.shift ? 13 : 9);
      if (fp.st > 2.3) {
        fp.st = 0;
        tone(82 + Math.random() * 36, 0.045, 'triangle', false, 0.025);
      }
    } else {
      fp.bob *= 0.85;
    }
  }

  // Collect studs (hub + Neon Bay, with Stud Magnet support!)
  if (!ctx.fpW) {
    const magR = S.upgrades.upg_magnet ? 5.2 : 2.0;
    ctx.SD.forEach(p => {
      p.m.rotation.y += dt * 3;
      if (p.on && Math.hypot(p.x - fp.x, p.z - fp.z) < magR) {
        p.on = 0;
        p.m.visible = false;
        S.studs++;
        S.score += 5;
        sfxStud(2);
        burst(p.x, 1.3, p.z, 0xffd600, 10, 5, 4);
        save();
        ctx.hud();
      }
    });
    ctx.BAY_SD.forEach(p => {
      if (p.on && Math.hypot(p.x - fp.x, p.z - fp.z) < magR) {
        p.on = 0;
        p.m.visible = false;
        S.bayStuds[p.idx] = 1;
        S.studs += 2;
        S.score += 15;
        sfxStud(5);
        burst(p.x, 1.3, p.z, 0x00e5ff, 12, 5, 4);
        ctx.toast('🌴 Neon Stud! +2 🪙');
        save();
        ctx.hud();
      }
    });
  }

  // Context interact prompt
  const pr = $('#prompt');
  if (pr) {
    const near = !ctx.fpW ? getNearbyTarget(fp.x, fp.z, false) : null;
    if (near) {
      pr.innerHTML = `<kbd>E</kbd> ${near.label}`;
      pr.hidden = false;
    } else {
      pr.hidden = true;
    }
  }

  const cm = ctx.camera;
  const gyNow = ctx.fpW ? fpFloor(fp.x, fp.z) : 0;
  const bobY = !fp.fly && len > 0 && fp.y <= gyNow + 0.05 ? Math.sin(fp.bob) * 0.06 : 0;

  if (avatarObj) {
    avatarObj.visible = fp.thirdPerson;
    avatarObj.position.set(fp.x, fp.y, fp.z);
    avatarObj.rotation.y = fp.yaw;
    if (len > 0 && !fp.fly) {
      fp.swing += dt * (K.shift ? 13 : 9);
      const sw = Math.sin(fp.swing) * 0.55;
      if (limbs.lLeg) limbs.lLeg.rotation.x = sw;
      if (limbs.rLeg) limbs.rLeg.rotation.x = -sw;
      if (limbs.lArm) limbs.lArm.rotation.x = -sw * 0.85;
      if (limbs.rArm) limbs.rArm.rotation.x = sw * 0.85;
    } else {
      if (limbs.lLeg) limbs.lLeg.rotation.x *= 0.82;
      if (limbs.rLeg) limbs.rLeg.rotation.x *= 0.82;
      if (limbs.lArm) limbs.lArm.rotation.x *= 0.82;
      if (limbs.rArm) limbs.rArm.rotation.x *= 0.82;
    }
  }

  if (fp.thirdPerson) {
    const dist = 6.8;
    const camX = fp.x + Math.sin(fp.yaw) * dist * Math.cos(fp.pitch * 0.45);
    const camZ = fp.z + Math.cos(fp.yaw) * dist * Math.cos(fp.pitch * 0.45);
    const camY = Math.max(0.8, fp.y + 3.6 - Math.sin(fp.pitch) * 3.8);
    cm.position.set(camX, camY, camZ);
    cm.lookAt(fp.x, fp.y + 2.0, fp.z);
  } else {
    cm.rotation.order = 'YXZ';
    cm.position.set(fp.x, fp.y + 1.78 + bobY, fp.z);
    cm.rotation.set(fp.pitch, fp.yaw, 0);
  }
}
