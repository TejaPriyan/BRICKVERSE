import * as THREE from 'three';
import { CL, S, ctx, save } from '../../state.js';
import { at, brick, disposeGroup } from '../../bricks.js';
import { sfxError, sfxFanfare, sfxSnap, tone } from '../../audio.js';
import { burst, fireworks } from '../../effects.js';
import { BX, BZ, pz } from './shared.js';

export const SHL = [
  [[0, 0, 4, 2], [2, 2, 2, 2], [4, 2, 2, 2]],
  [[0, 2, 6, 2], [2, 0, 2, 2], [2, 4, 2, 2]],
  [[0, 0, 2, 4], [2, 0, 4, 2], [2, 2, 2, 2], [4, 2, 2, 4], [0, 4, 4, 2]],
  [[1, 0, 4, 2], [0, 2, 2, 2], [4, 2, 2, 2], [1, 4, 4, 2]],
  [[0, 0, 2, 6], [2, 2, 2, 2], [4, 0, 2, 6]],
  [[0, 0, 4, 2], [4, 0, 2, 4], [2, 2, 2, 2], [0, 2, 2, 4], [2, 4, 4, 2]]
];

export const shp = { lv: 0, cells: new Set(), tray: [], sel: 0, rot: 0, placed: [], occ: {} };
let shGhost = null;
let shGhostKey = '';

export function hideShGhost() {
  if (shGhost) shGhost.visible = false;
}

export function getNextShIndex() { return shp.lv >= SHL.length - 1 ? 0 : shp.lv + 1; }

export function startSH(l, stopAll) {
  stopAll();
  pz.bpTok = ctx.tok;
  l = Math.min(l, SHL.length - 1);
  Object.assign(shp, { lv: l, cells: new Set(), tray: [], sel: 0, rot: 0, placed: [], occ: {} });
  SHL[l].forEach(([x, z, w, d], i) => {
    for (let a = 0; a < w; a++) for (let b = 0; b < d; b++) shp.cells.add((z + b) * 6 + x + a);
    shp.tray.push({ w, d, c: i % 4, u: 0 });
  });
  shp.tray.sort(() => Math.random() - 0.5);
  disposeGroup(pz.SHG);
  disposeGroup(pz.BG);
  pz.PV.forEach(m => { m.visible = false; });
  pz.TL.forEach((m, n) => { m.visible = shp.cells.has(n); });
  ctx.closePanel();
  ctx.setMsg(`Shape ${l + 1}/${SHL.length} · Fit all pieces inside the dark shape (R rotates)`);
  ctx.bar();
}

export function updateShGhost(n) {
  const p = shp.tray[shp.sel];
  if (!p || p.u) { hideShGhost(); return; }
  const w = shp.rot ? p.d : p.w;
  const d = shp.rot ? p.w : p.d;
  const cx = n % 6, cz = (n / 6) | 0;
  let valid = true;
  for (let a = 0; a < w; a++) for (let b = 0; b < d; b++) {
    const k = (cz + b) * 6 + cx + a;
    if (cx + a > 5 || cz + b > 5 || !shp.cells.has(k) || shp.occ[k]) valid = false;
  }
  const key = `${w}_${d}_${p.c}_${valid}`;
  if (key !== shGhostKey || !shGhost) {
    if (shGhost) { ctx.scene.remove(shGhost); disposeGroup(shGhost); }
    shGhost = brick(w * 2, d * 2, valid ? CL[p.c] : 0xff1744, 1.15);
    shGhost.traverse(o => {
      if (o.isMesh) {
        o.material = new THREE.MeshStandardMaterial({ color: valid ? CL[p.c] : 0xff1744, transparent: true, opacity: 0.48, depthWrite: false });
        o.castShadow = false;
      }
    });
    ctx.scene.add(shGhost);
    shGhostKey = key;
  }
  shGhost.visible = true;
  shGhost.position.set(BX - 5 + 2 * cx + (w - 1), 0.18, BZ - 5 + 2 * cz + (d - 1));
}

export function shPlace(n) {
  const p = shp.tray[shp.sel];
  if (!p || p.u) return;
  const w = shp.rot ? p.d : p.w;
  const d = shp.rot ? p.w : p.d;
  const cx = n % 6, cz = (n / 6) | 0;
  for (let a = 0; a < w; a++) for (let b = 0; b < d; b++) {
    const k = (cz + b) * 6 + cx + a;
    if (cx + a > 5 || cz + b > 5 || !shp.cells.has(k) || shp.occ[k]) return sfxError();
  }
  for (let a = 0; a < w; a++) for (let b = 0; b < d; b++) shp.occ[(cz + b) * 6 + cx + a] = 1;
  p.u = 1;
  const g = at(brick(w * 2, d * 2, CL[p.c], 1.2), BX - 5 + 2 * cx + (w - 1), 0.15, BZ - 5 + 2 * cz + (d - 1), pz.SHG);
  shp.placed.push({ p, g, cx, cz, w, d });
  sfxSnap(); hideShGhost();
  burst(BX - 5 + 2 * cx + (w - 1), 1.4, BZ - 5 + 2 * cz + (d - 1), CL[p.c], 8, 5, 4);
  const nx = shp.tray.findIndex(q => !q.u);
  shp.sel = nx < 0 ? 0 : nx;
  if (nx < 0) {
    const l = shp.lv;
    const reward = 2 + Math.min(l, 4);
    S.bricks += reward;
    S.score += 60 * (l + 1);
    const firstDone = !S.done.sc;
    S.done.sc = 1;
    S.scl = Math.max(S.scl || 0, Math.min(l + 1, SHL.length - 1));
    save(); ctx.hud(); sfxFanfare(); fireworks(BX, 3, BZ, 2);
    if (firstDone) ctx.toast('🏆 Mission Complete: Shape Challenge!');
    const isLast = l >= SHL.length - 1;
    ctx.panel(`
      <h3>${isLast ? '🌟 All Shapes Solved!' : '✅ Shape complete!'}</h3>
      <p>Rewards: <b>+${reward} 🧱</b> · <b>+${60 * (l + 1)} ★</b></p>
      <div class="seg-row">
        <button class="bt" data-a="shn" style="--c:#43a047">${isLast ? 'Replay #1' : 'Next shape'}</button>
        <button class="bt" data-a="home" style="--c:#546e7a">Hub</button>
      </div>
    `);
  }
  ctx.bar();
}

export function shUndo() {
  const s = shp.placed.pop();
  if (!s) return;
  pz.SHG.remove(s.g);
  for (let a = 0; a < s.w; a++) for (let b = 0; b < s.d; b++) delete shp.occ[(s.cz + b) * 6 + s.cx + a];
  s.p.u = 0;
  shp.sel = shp.tray.indexOf(s.p);
  tone(320, 0.06);
  ctx.bar();
}
