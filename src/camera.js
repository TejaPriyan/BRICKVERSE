import * as THREE from 'three';
import { STG, clamp, ctx } from './state.js';
import { getShakeOffset } from './effects.js';

export const cam = {
  T: new THREE.Vector3(0, 3, 0),
  tT: new THREE.Vector3(0, 3, 0),
  th: 0.8,
  ph: 1.05,
  r: 68,
  tr: 68,
  rc: new THREE.Raycaster(),
  pointerNdc: new THREE.Vector2(99, 99)
};

export function goStage(k) {
  const s = STG[k];
  if (!s) return;
  cam.tT.set(s[0], s[1], s[2]);
  cam.tr = s[3];
}

export function setTarget(x, y, z, snap = false) {
  cam.tT.set(x, y, z);
  if (snap) cam.T.set(x, y, z);
}

export function updateCamera(dt, t, driveSpeed = 0, trForKind = 40) {
  cam.T.lerp(cam.tT, clamp(dt * 4.2, 0, 0.3));
  cam.r += (cam.tr - cam.r) * clamp(dt * 4.2, 0, 0.3);

  const cm = ctx.camera;
  const targetFov = ctx.mode === 'drive'
    ? 50 + Math.min(26, Math.abs(driveSpeed) * 0.72)
    : ctx.mode === 'fp'
      ? 72
      : 50;
  if (Math.abs(cm.fov - targetFov) > 0.05) {
    cm.fov += (targetFov - cm.fov) * clamp(dt * 6, 0, 1);
    cm.updateProjectionMatrix();
  }

  if (ctx.auto || ctx.mode === 'splash') {
    cam.th += dt * (ctx.mode === 'splash' ? 0.14 : 0.45);
  }
  if (ctx.tour) {
    cam.tr = trForKind * (0.58 + 0.1 * Math.sin(t * 0.5));
  }

  if (ctx.mode !== 'fp') {
    const [sx, sy, sz] = getShakeOffset();
    cm.position.set(
      cam.T.x + cam.r * Math.sin(cam.ph) * Math.sin(cam.th) + sx,
      cam.T.y + cam.r * Math.cos(cam.ph) + sy,
      cam.T.z + cam.r * Math.sin(cam.ph) * Math.cos(cam.th) + sz
    );
    cm.lookAt(cam.T.x + sx * 0.3, cam.T.y + sy * 0.3, cam.T.z + sz * 0.3);
  }
}

export function bindCameraControls(cv, onPick, onHover, onFpLook) {
  const P = new Map();
  let dn = null;

  cv.addEventListener('pointerdown', e => {
    cv.setPointerCapture(e.pointerId);
    P.set(e.pointerId, [e.clientX, e.clientY]);
    dn = [e.clientX, e.clientY, P.size, e.button];
  });

  cv.addEventListener('pointermove', e => {
    cam.pointerNdc.set(
      (e.clientX / innerWidth) * 2 - 1,
      -(e.clientY / innerHeight) * 2 + 1
    );

    // Handle pointer lock first-person look
    if (ctx.mode === 'fp' && document.pointerLockElement === cv) {
      onFpLook(e.movementX, e.movementY);
      return;
    }

    const p = P.get(e.pointerId);
    if (!p) {
      onHover(e);
      return;
    }
    if (ctx.mode === 'fp' && P.size === 1) {
      onFpLook(e.clientX - p[0], e.clientY - p[1]);
      P.set(e.pointerId, [e.clientX, e.clientY]);
      return;
    }
    if (P.size === 1) {
      cam.th -= (e.clientX - p[0]) * 0.006;
      cam.ph = clamp(cam.ph - (e.clientY - p[1]) * 0.005, 0.16, 1.48);
    } else if (P.size >= 2) {
      const otherEntry = [...P].find(([k]) => k !== e.pointerId);
      if (otherEntry) {
        const o = otherEntry[1];
        const prevDist = Math.hypot(p[0] - o[0], p[1] - o[1]) || 1;
        const nextDist = Math.hypot(e.clientX - o[0], e.clientY - o[1]) || 1;
        cam.tr = cam.r = clamp((cam.r * prevDist) / nextDist, 8, 220);
      }
    }
    P.set(e.pointerId, [e.clientX, e.clientY]);
  });

  cv.addEventListener('pointerup', e => {
    if (dn && P.size === 1 && dn[2] === 1 && Math.hypot(e.clientX - dn[0], e.clientY - dn[1]) < 7) {
      onPick(e);
    }
    P.delete(e.pointerId);
  });

  cv.addEventListener('pointercancel', e => P.delete(e.pointerId));

  cv.addEventListener('wheel', e => {
    e.preventDefault();
    cam.tr = clamp(cam.tr * (1 + e.deltaY * 0.001), 8, 260);
  }, { passive: false });
}
