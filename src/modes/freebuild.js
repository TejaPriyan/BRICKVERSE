import * as THREE from 'three';
import { FC, S, ctx, save } from '../state.js';
import { brick, disposeGroup, plate } from '../bricks.js';
import { sfxError, sfxFanfare, sfxSnap, tone } from '../audio.js';
import { burst } from '../effects.js';

export const FN = 16;
export const PIECE_TYPES = [
  { w: 1, d: 1, h: 1.2, label: '1×1' },
  { w: 1, d: 2, h: 1.2, label: '1×2' },
  { w: 2, d: 2, h: 1.2, label: '2×2' },
  { w: 2, d: 4, h: 1.2, label: '2×4' },
  { w: 2, d: 2, h: 0.4, k: 'plate', label: '2×2 Plate' },
  { w: 2, d: 4, h: 0.4, k: 'plate', label: '2×4 Plate' },
  { w: 2, d: 2, h: 0.4, k: 'tile',  label: '2×2 Tile' },
  { w: 2, d: 2, h: 1.2, k: 'slope', label: 'Slope' },
  { w: 2, d: 2, h: 1.2, k: 'round', label: 'Round' },
  { w: 4, d: 2, h: 1.2, k: 'arch',  label: 'Arch' },
  { w: 2, d: 2, h: 1.2, k: 'glass', label: 'Glass' },
  { w: 2, d: 2, h: 3.6, k: 'tree',  label: 'Tree' },
  { w: 1, d: 1, h: 3.0, k: 'lamp',  label: 'Lamp' }
];

const PRESETS = {
  house: [
    { x: 4, z: 4, w: 2, d: 4, ow: 2, od: 4, r: 0, c: 0xffffff, y: 0 },
    { x: 4, z: 8, w: 2, d: 4, ow: 2, od: 4, r: 0, c: 0xffffff, y: 0 },
    { x: 10, z: 4, w: 2, d: 4, ow: 2, od: 4, r: 0, c: 0xffffff, y: 0 },
    { x: 10, z: 8, w: 2, d: 4, ow: 2, od: 4, r: 0, c: 0xffffff, y: 0 },
    { x: 6, z: 4, w: 4, d: 2, ow: 4, od: 2, r: 0, c: 0xffffff, y: 0 },
    { x: 6, z: 10, w: 4, d: 2, ow: 4, od: 2, r: 0, c: 0x8d6e63, k: 'arch', y: 0 },
    { x: 4, z: 4, w: 2, d: 2, ow: 2, od: 2, r: 0, c: 0xffffff, y: 1.2 },
    { x: 6, z: 4, w: 2, d: 2, ow: 2, od: 2, r: 0, c: 0x00acc1, k: 'glass', y: 1.2 },
    { x: 8, z: 4, w: 2, d: 2, ow: 2, od: 2, r: 0, c: 0x00acc1, k: 'glass', y: 1.2 },
    { x: 10, z: 4, w: 2, d: 2, ow: 2, od: 2, r: 0, c: 0xffffff, y: 1.2 },
    { x: 4, z: 6, w: 2, d: 4, ow: 2, od: 4, r: 0, c: 0x00acc1, k: 'glass', y: 1.2 },
    { x: 10, z: 6, w: 2, d: 4, ow: 2, od: 4, r: 0, c: 0x00acc1, k: 'glass', y: 1.2 },
    { x: 4, z: 10, w: 2, d: 2, ow: 2, od: 2, r: 0, c: 0xffffff, y: 1.2 },
    { x: 10, z: 10, w: 2, d: 2, ow: 2, od: 2, r: 0, c: 0xffffff, y: 1.2 },
    { x: 6, z: 10, w: 4, d: 2, ow: 2, od: 4, r: 1, c: 0xffffff, y: 1.2 },
    { x: 4, z: 4, w: 4, d: 2, ow: 2, od: 4, r: 1, c: 0xe53935, y: 2.4 },
    { x: 8, z: 4, w: 4, d: 2, ow: 2, od: 4, r: 1, c: 0xe53935, y: 2.4 },
    { x: 4, z: 6, w: 4, d: 2, ow: 2, od: 4, r: 1, c: 0xe53935, y: 2.4 },
    { x: 8, z: 6, w: 4, d: 2, ow: 2, od: 4, r: 1, c: 0xe53935, y: 2.4 },
    { x: 4, z: 8, w: 4, d: 2, ow: 2, od: 4, r: 1, c: 0xe53935, y: 2.4 },
    { x: 8, z: 8, w: 4, d: 2, ow: 2, od: 4, r: 1, c: 0xe53935, y: 2.4 },
    { x: 4, z: 10, w: 4, d: 2, ow: 2, od: 4, r: 1, c: 0xe53935, y: 2.4 },
    { x: 8, z: 10, w: 4, d: 2, ow: 2, od: 4, r: 1, c: 0xe53935, y: 2.4 },
    { x: 5, z: 6, w: 2, d: 4, ow: 2, od: 4, r: 0, c: 0xe53935, y: 3.6 },
    { x: 7, z: 6, w: 2, d: 4, ow: 2, od: 4, r: 0, c: 0xe53935, y: 3.6 },
    { x: 9, z: 6, w: 2, d: 4, ow: 2, od: 4, r: 0, c: 0xe53935, y: 3.6 },
    { x: 1, z: 11, w: 2, d: 2, ow: 2, od: 2, r: 0, c: 0x43a047, k: 'tree', y: 0 },
    { x: 13, z: 11, w: 2, d: 2, ow: 2, od: 2, r: 0, c: 0x43a047, k: 'tree', y: 0 },
    { x: 5, z: 13, w: 1, d: 1, ow: 1, od: 1, r: 0, c: 0xfdd835, k: 'lamp', y: 0 }
  ],
  rocket: [
    { x: 6, z: 6, w: 2, d: 2, ow: 2, od: 2, r: 0, c: 0xe53935, k: 'round', y: 0 },
    { x: 8, z: 6, w: 2, d: 2, ow: 2, od: 2, r: 0, c: 0xe53935, k: 'round', y: 0 },
    { x: 6, z: 8, w: 2, d: 2, ow: 2, od: 2, r: 0, c: 0xe53935, k: 'round', y: 0 },
    { x: 8, z: 8, w: 2, d: 2, ow: 2, od: 2, r: 0, c: 0xe53935, k: 'round', y: 0 },
    { x: 7, z: 7, w: 2, d: 2, ow: 2, od: 2, r: 0, c: 0xffffff, k: 'round', y: 1.2 },
    { x: 7, z: 7, w: 2, d: 2, ow: 2, od: 2, r: 0, c: 0xffffff, k: 'round', y: 2.4 },
    { x: 7, z: 7, w: 2, d: 2, ow: 2, od: 2, r: 0, c: 0x00acc1, k: 'glass', y: 3.6 },
    { x: 7, z: 7, w: 2, d: 2, ow: 2, od: 2, r: 0, c: 0xe53935, k: 'round', y: 4.8 },
    { x: 7, z: 7, w: 2, d: 2, ow: 2, od: 2, r: 0, c: 0xfdd835, k: 'round', y: 6.0 },
    { x: 7, z: 7, w: 1, d: 1, ow: 1, od: 1, r: 0, c: 0xe53935, k: 'round', y: 7.2 },
    { x: 11, z: 11, w: 1, d: 1, ow: 1, od: 1, r: 0, c: 0xfdd835, k: 'lamp', y: 0 }
  ],
  castle: [
    { x: 2, z: 2, w: 2, d: 2, ow: 2, od: 2, r: 0, c: 0x90a4ae, k: 'round', y: 0 },
    { x: 12, z: 2, w: 2, d: 2, ow: 2, od: 2, r: 0, c: 0x90a4ae, k: 'round', y: 0 },
    { x: 2, z: 12, w: 2, d: 2, ow: 2, od: 2, r: 0, c: 0x90a4ae, k: 'round', y: 0 },
    { x: 12, z: 12, w: 2, d: 2, ow: 2, od: 2, r: 0, c: 0x90a4ae, k: 'round', y: 0 },
    { x: 2, z: 2, w: 2, d: 2, ow: 2, od: 2, r: 0, c: 0x90a4ae, k: 'round', y: 1.2 },
    { x: 12, z: 2, w: 2, d: 2, ow: 2, od: 2, r: 0, c: 0x90a4ae, k: 'round', y: 1.2 },
    { x: 2, z: 12, w: 2, d: 2, ow: 2, od: 2, r: 0, c: 0x90a4ae, k: 'round', y: 1.2 },
    { x: 12, z: 12, w: 2, d: 2, ow: 2, od: 2, r: 0, c: 0x90a4ae, k: 'round', y: 1.2 },
    { x: 2, z: 2, w: 2, d: 2, ow: 2, od: 2, r: 0, c: 0xe53935, k: 'round', y: 2.4 },
    { x: 12, z: 2, w: 2, d: 2, ow: 2, od: 2, r: 0, c: 0xe53935, k: 'round', y: 2.4 },
    { x: 2, z: 12, w: 2, d: 2, ow: 2, od: 2, r: 0, c: 0xe53935, k: 'round', y: 2.4 },
    { x: 12, z: 12, w: 2, d: 2, ow: 2, od: 2, r: 0, c: 0xe53935, k: 'round', y: 2.4 },
    { x: 6, z: 12, w: 4, d: 2, ow: 4, od: 2, r: 0, c: 0x90a4ae, k: 'arch', y: 0 },
    { x: 4, z: 2, w: 4, d: 2, ow: 2, od: 4, r: 1, c: 0x90a4ae, y: 0 },
    { x: 8, z: 2, w: 4, d: 2, ow: 2, od: 4, r: 1, c: 0x90a4ae, y: 0 },
    { x: 2, z: 4, w: 2, d: 4, ow: 2, od: 4, r: 0, c: 0x90a4ae, y: 0 },
    { x: 2, z: 8, w: 2, d: 4, ow: 2, od: 4, r: 0, c: 0x90a4ae, y: 0 },
    { x: 12, z: 4, w: 2, d: 4, ow: 2, od: 4, r: 0, c: 0x90a4ae, y: 0 },
    { x: 12, z: 8, w: 2, d: 4, ow: 2, od: 4, r: 0, c: 0x90a4ae, y: 0 },
    { x: 4, z: 12, w: 2, d: 2, ow: 2, od: 2, r: 0, c: 0x90a4ae, y: 0 },
    { x: 10, z: 12, w: 2, d: 2, ow: 2, od: 2, r: 0, c: 0x90a4ae, y: 0 },
    { x: 6, z: 6, w: 4, d: 2, ow: 2, od: 4, r: 1, c: 0xffffff, y: 0 },
    { x: 6, z: 8, w: 4, d: 2, ow: 2, od: 4, r: 1, c: 0xffffff, y: 0 },
    { x: 7, z: 7, w: 2, d: 2, ow: 2, od: 2, r: 0, c: 0x1e88e5, y: 1.2 },
    { x: 7, z: 7, w: 2, d: 2, ow: 2, od: 2, r: 0, c: 0xfdd835, y: 2.4 }
  ]
};

export const freeState = {
  fc: 0,
  fsi: 2,
  rr: 0,
  erase: 0,
  gridOn: true,
  U: [],
  Rd: []
};

let fpl = null;
let fg = null;
let gridHelper = null;
let ghost = null;
let ghostKey = '';
let eraseHi = null;
let collapseAnim = null;

export function buildFreeBuildStage(scene) {
  fpl = plate(FN, FN, 0x3949ab, 70, 0, 0, scene);
  fg = new THREE.Group();
  scene.add(fg);

  gridHelper = new THREE.GridHelper(FN, FN, 0xffffff, 0x90caf9);
  gridHelper.position.set(70, 0.22, 0);
  gridHelper.material.transparent = true;
  gridHelper.material.opacity = 0.28;
  gridHelper.visible = true;
  scene.add(gridHelper);
}

function brickHeight(b) {
  if (typeof b.h === 'number') return b.h;
  if (b.k === 'plate' || b.k === 'tile') return 0.4;
  if (b.k === 'tree') return 3.6;
  if (b.k === 'lamp') return 3.0;
  return 1.2;
}

function computeStackY(b, list) {
  let maxY = 0;
  for (const o of list) {
    if (o.x < b.x + b.w && o.x + o.w > b.x && o.z < b.z + b.d && o.z + o.d > b.z) {
      const top = (typeof o._y === 'number' ? o._y : (o.y || 0)) + brickHeight(o);
      if (top > maxY) maxY = top;
    }
  }
  return maxY;
}

export function clearCollapseAnim() {
  if (collapseAnim) {
    clearInterval(collapseAnim.id);
    collapseAnim = null;
  }
}

export function hideGhost() {
  if (ghost) ghost.visible = false;
  if (eraseHi) eraseHi.visible = false;
}

export function toggleGrid() {
  freeState.gridOn = !freeState.gridOn;
  if (gridHelper) gridHelper.visible = freeState.gridOn;
  ctx.bar();
}

export function layFreeBuild() {
  clearCollapseAnim();
  disposeGroup(fg);
  const placed = [];
  S.free.forEach((b, i) => {
    // Honor explicit y when saved (e.g. presets), otherwise stack cleanly on top of footprint
    let y = typeof b.y === 'number' ? b.y : computeStackY(b, placed);
    const h = brickHeight(b);
    const g = brick(b.ow || b.w, b.od || b.d, b.c, h, b.k === 'tile', b.k);
    g.userData.i = i;
    g.rotation.y = (b.r || 0) * (Math.PI / 2);
    g.position.set(70 - FN / 2 + b.x + b.w / 2, y, -FN / 2 + b.z + b.d / 2);
    fg.add(g);
    placed.push({ ...b, _y: y });
  });
  if (gridHelper) gridHelper.visible = freeState.gridOn;
  save();
}

export function snapUndo() {
  freeState.U.push(JSON.stringify(S.free));
  freeState.Rd = [];
  if (freeState.U.length > 60) freeState.U.shift();
}

export function undoFree() {
  if (!freeState.U.length) return;
  freeState.Rd.push(JSON.stringify(S.free));
  S.free = JSON.parse(freeState.U.pop());
  layFreeBuild();
  ctx.bar();
  tone(360, 0.05);
}

export function redoFree() {
  if (!freeState.Rd.length) return;
  freeState.U.push(JSON.stringify(S.free));
  S.free = JSON.parse(freeState.Rd.pop());
  layFreeBuild();
  ctx.bar();
  tone(480, 0.05);
}

export function clearFree() {
  if (!S.free.length) return;
  snapUndo();
  S.free = [];
  layFreeBuild();
  ctx.bar();
  tone(260, 0.08);
}

export function saveSlot(idx) {
  S.slots[idx] = JSON.parse(JSON.stringify(S.free));
  S.slotIdx = idx;
  save();
  ctx.toast(`💾 Saved Slot ${idx + 1} (${S.free.length} bricks)`);
}

export function loadSlot(idx) {
  const data = S.slots[idx];
  if (!data) return ctx.toast(`Slot ${idx + 1} is empty.`);
  snapUndo();
  S.free = JSON.parse(JSON.stringify(data));
  S.slotIdx = idx;
  layFreeBuild();
  ctx.bar();
  ctx.toast(`📂 Loaded Slot ${idx + 1} (${S.free.length} bricks)`);
}

export function loadPreset(name) {
  const data = PRESETS[name];
  if (!data) return;
  snapUndo();
  S.free = JSON.parse(JSON.stringify(data));
  layFreeBuild();
  ctx.bar();
  burst(70, 3, 0, null, 20, 8, 6);
  sfxFanfare();
  ctx.say(`Loaded the ${name} preset! Customize it however you like.`, 4000);
}

export function exportFreeJSON() {
  const blob = new Blob([JSON.stringify({ app: 'brickverse', version: 1, bricks: S.free }, null, 2)], { type: 'application/json' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = `brickverse-build-${S.free.length}.json`;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  ctx.toast('📤 Exported build JSON!');
}

export function importFreeJSON(text) {
  try {
    const parsed = JSON.parse(text);
    const arr = Array.isArray(parsed) ? parsed : parsed.bricks;
    if (!Array.isArray(arr)) throw new Error('Invalid format');
    snapUndo();
    S.free = arr.filter(b => b && Number.isFinite(b.x) && Number.isFinite(b.z) && Number.isFinite(b.w) && Number.isFinite(b.d));
    layFreeBuild();
    ctx.bar();
    ctx.toast(`📥 Imported ${S.free.length} bricks!`);
  } catch (_) {
    sfxError();
    ctx.toast('Could not read that build JSON file.');
  }
}

function getPlacementFromHit(hit) {
  const pt = PIECE_TYPES[freeState.fsi];
  const [w, d] = freeState.rr % 2 ? [pt.d, pt.w] : [pt.w, pt.d];
  const p = hit.point.clone().addScaledVector(hit.face.normal, 0.25);
  const x = Math.floor(p.x - 70 + FN / 2);
  const z = Math.floor(p.z + FN / 2);
  const valid = x >= 0 && z >= 0 && x + w <= FN && z + d <= FN;
  const candidate = { x, z, w, d, ow: pt.w, od: pt.d, r: freeState.rr, c: FC[freeState.fc], k: pt.k, h: pt.h };
  const placedList = fg.children.map(g => ({ ...S.free[g.userData.i], _y: g.position.y }));
  candidate.y = computeStackY(candidate, placedList);
  return { candidate, valid };
}

export function updateFreeHover(rc) {
  if (ctx.mode !== 'free') {
    hideGhost();
    return;
  }
  if (freeState.erase) {
    if (ghost) ghost.visible = false;
    const h = rc.intersectObjects([fg], true)[0];
    if (!h) {
      if (eraseHi) eraseHi.visible = false;
      return;
    }
    let o = h.object;
    while (o && o.userData.i === undefined) o = o.parent;
    if (!o) {
      if (eraseHi) eraseHi.visible = false;
      return;
    }
    if (!eraseHi) {
      eraseHi = new THREE.Mesh(
        new THREE.BoxGeometry(1, 1, 1),
        new THREE.MeshBasicMaterial({ color: 0xff1744, wireframe: false, transparent: true, opacity: 0.38, depthTest: false })
      );
      eraseHi.renderOrder = 10;
      ctx.scene.add(eraseHi);
    }
    const b = S.free[o.userData.i];
    const bh = brickHeight(b);
    eraseHi.scale.set(b.w + 0.14, bh + 0.14, b.d + 0.14);
    eraseHi.position.set(o.position.x, o.position.y + bh / 2, o.position.z);
    eraseHi.visible = true;
    return;
  }
  if (eraseHi) eraseHi.visible = false;
  const h = rc.intersectObjects([fpl, fg], true)[0];
  if (!h) {
    hideGhost();
    return;
  }
  const { candidate, valid } = getPlacementFromHit(h);
  const key = `${freeState.fsi}_${freeState.fc}_${freeState.rr}_${valid}`;
  if (key !== ghostKey || !ghost) {
    if (ghost) {
      ctx.scene.remove(ghost);
      disposeGroup(ghost);
    }
    ghost = brick(candidate.ow, candidate.od, valid ? candidate.c : 0xff1744, candidate.h, candidate.k === 'tile', candidate.k);
    ghost.traverse(o => {
      if (o.isMesh) {
        o.material = new THREE.MeshStandardMaterial({
          color: valid ? candidate.c : 0xff1744,
          transparent: true,
          opacity: valid ? 0.52 : 0.4,
          depthWrite: false
        });
        o.castShadow = false;
      }
    });
    ghost.rotation.y = (candidate.r || 0) * (Math.PI / 2);
    ctx.scene.add(ghost);
    ghostKey = key;
  }
  ghost.visible = true;
  ghost.position.set(70 - FN / 2 + candidate.x + candidate.w / 2, candidate.y, -FN / 2 + candidate.z + candidate.d / 2);
}

export function placeFreeBrick(rc) {
  if (ctx.mode !== 'free') return;
  const h = rc.intersectObjects([fpl, fg], true)[0];
  if (!h) return;
  if (freeState.erase) {
    let o = h.object;
    while (o && o.userData.i === undefined) o = o.parent;
    if (o) {
      snapUndo();
      const pos = o.position;
      burst(pos.x, pos.y + 0.6, pos.z, S.free[o.userData.i].c, 8, 5, 4);
      S.free.splice(o.userData.i, 1);
      layFreeBuild();
      ctx.bar();
      tone(290, 0.08);
    }
    return;
  }
  const { candidate, valid } = getPlacementFromHit(h);
  if (!valid) {
    sfxError();
    return;
  }
  snapUndo();
  S.free.push(candidate);
  S.stats.placed = (S.stats.placed || 0) + 1;
  layFreeBuild();
  ctx.bar();
  sfxSnap();
  burst(70 - FN / 2 + candidate.x + candidate.w / 2, candidate.y + candidate.h, -FN / 2 + candidate.z + candidate.d / 2, candidate.c, 6, 4, 3);

  if (S.free.length >= 10 && !S.done.free) {
    S.done.free = 1;
    S.score += 50;
    S.bricks += 2;
    save();
    ctx.hud();
    sfxFanfare();
    ctx.toast('🏆 Mission Complete: Free Build Yard! (+2 bricks)');
    ctx.say('Mission complete: Free Build! +2 bricks!', 5000);
  }
}

export function towerTest() {
  clearCollapseAnim();
  const L = fg.children.map(g => {
    const b = S.free[g.userData.i];
    return { g, x: b.x, z: b.z, w: b.w, d: b.d, y: g.position.y, h: brickHeight(b), l: Math.round(g.position.y / 1.2) };
  });
  if (!L.length) return ctx.say('Build a tower first, then test its balance!', 3500);

  let bad = -1;
  const maxLayer = Math.max(...L.map(b => b.l));
  for (const b of L) {
    if (b.l <= 0) continue;
    const up = L.filter(a => a.y >= b.y - 0.1);
    const M = up.reduce((s, a) => s + a.w * a.d, 0) || 1;
    const cx = up.reduce((s, a) => s + a.w * a.d * (a.x + a.w / 2), 0) / M;
    const cz = up.reduce((s, a) => s + a.w * a.d * (a.z + a.d / 2), 0) / M;
    const sp = L.filter(a => a.y < b.y - 0.1 && a.y + a.h >= b.y - 0.45 && a.x < b.x + b.w && a.x + a.w > b.x && a.z < b.z + b.d && a.z + a.d > b.z);
    if (
      !sp.length ||
      cx < Math.min(...sp.map(a => a.x)) - 0.05 ||
      cx > Math.max(...sp.map(a => a.x + a.w)) + 0.05 ||
      cz < Math.min(...sp.map(a => a.z)) - 0.05 ||
      cz > Math.max(...sp.map(a => a.z + a.d)) + 0.05
    ) {
      bad = b.l;
      break;
    }
  }

  const h = maxLayer + 1;
  if (bad < 0) {
    const pb = S.th || 0;
    let rewardMsg = '';
    if (h > pb) {
      const bonus = Math.max(0, h - 3 - Math.max(0, pb - 3));
      S.bricks += bonus;
      S.th = h;
      S.score += h * 5;
      if (bonus > 0) rewardMsg = ` New record: +${bonus} 🧱!`;
    }
    save();
    ctx.hud();
    burst(70, h * 1.2 + 1, 0, [0x43a047, 0xfdd835], 20, 8, 7);
    sfxFanfare();
    ctx.say(`Stable! Height ${h} layers · Best ${S.th}.${rewardMsg}`, 6000);
  } else {
    ctx.shake(0.5);
    sfxError();
    ctx.say(`Collapse! Unbalanced at layer ${bad + 1}.`, 5500);
    const falling = L.filter(b => b.l >= bad).map(b => ({
      g: b.g,
      vx: (Math.random() - 0.5) * 6,
      vz: (Math.random() - 0.5) * 6,
      vy: 1.5
    }));
    let t = 0;
    const tToken = ctx.tok;
    collapseAnim = {
      id: setInterval(() => {
        if (ctx.mode !== 'free' || ctx.tok !== tToken) {
          clearCollapseAnim();
          return;
        }
        t += 0.03;
        falling.forEach(f => {
          f.vy -= 18 * 0.03;
          f.g.position.x += f.vx * 0.03;
          f.g.position.z += f.vz * 0.03;
          f.g.position.y = Math.max(0, f.g.position.y + f.vy * 0.03);
          f.g.rotation.x += 0.06;
          f.g.rotation.z += 0.05;
        });
        if (t > 1.8) {
          clearCollapseAnim();
          if (ctx.mode === 'free') layFreeBuild();
        }
      }, 30)
    };
  }
}

export function openFreeBuildMenu() {
  const slotBtns = [0, 1, 2].map(i => {
    const cnt = S.slots[i] ? `${S.slots[i].length} bricks` : 'empty';
    return `<div class="list-row"><span><b>Slot ${i + 1}</b><small>${cnt}</small></span><span><button class="bt bt-sm" data-a="fbsave" data-i="${i}" style="--c:#1e88e5">Save</button><button class="bt bt-sm" data-a="fbload" data-i="${i}" style="--c:#43a047"${S.slots[i] ? '' : ' disabled'}>Load</button></span></div>`;
  }).join('');
  ctx.panel(`
    <h3>Free Build Manager</h3>
    <h4>Save Slots</h4>
    ${slotBtns}
    <h4>Load Preset</h4>
    <div class="seg-row">
      <button class="bt bt-sm" data-a="fbpreset" data-b="house" style="--c:#e53935">🏠 House</button>
      <button class="bt bt-sm" data-a="fbpreset" data-b="castle" style="--c:#607d8b">🏰 Mini Castle</button>
      <button class="bt bt-sm" data-a="fbpreset" data-b="rocket" style="--c:#1e88e5">🚀 Rocket</button>
    </div>
    <h4>Share / Backup</h4>
    <div class="seg-row">
      <button class="bt bt-sm" data-a="fbexp" style="--c:#8e24aa">📤 Export JSON</button>
      <button class="bt bt-sm" data-a="fbimp" style="--c:#fb8c00">📥 Import JSON</button>
    </div>
    <button class="bt" data-a="close" style="--c:#546e7a">Close</button>
  `);
}
