import { S, ctx } from '../../state.js';
import { pz, buildPuzzleStages } from './shared.js';
import { pickSort, sortPut, startSort as _startSort, stepSort, stopSort } from './sorter.js';
import {
  PAT, bpPlace, getBpColor, getNextBpIndex, hintBP, isBpOn, pickMB, resetMBCount,
  setBpColor, startBP as _startBP, startMB as _startMB, stopBlueprint
} from './blueprint.js';
import { SHL, getNextShIndex, hideShGhost, shPlace, shUndo, shp, startSH as _startSH, updateShGhost } from './shape.js';
import { BBL, bb, bbPlace, bbTest, getNextBbIndex, isBbRunning, startBB as _startBB, stepBB as _stepBB, stopBridge } from './bridge.js';
import { dropStackSlab, isStackOn, startStacker as _startStacker, stepStacker, stopStacker } from './stacker.js';

export {
  buildPuzzleStages, sortPut, stepSort,
  bpPlace, setBpColor, getBpColor, hintBP, getNextBpIndex, resetMBCount,
  shp, shPlace, shUndo, getNextShIndex,
  bb, bbPlace, bbTest, getNextBbIndex,
  dropStackSlab, stepStacker
};

export function stopAllPuzzles() {
  pz.bpTok++;
  stopSort();
  stopBlueprint();
  stopBridge();
  stopStacker();
  hideShGhost();
  if (pz.hoverTile) pz.hoverTile.visible = false;
}

export const startSort = () => _startSort(stopAllPuzzles);
export const startBP = i => _startBP(i, stopAllPuzzles);
export const startMB = () => _startMB(stopAllPuzzles);
export const startSH = l => _startSH(l, stopAllPuzzles);
export const startBB = l => _startBB(l, stopAllPuzzles);
export const startStacker = () => _startStacker(stopAllPuzzles);
export const stepBB = dt => _stepBB(dt, stopAllPuzzles);

export function updatePuzzleHover(rc) {
  if (pz.hoverTile) pz.hoverTile.visible = false;
  if (ctx.mode !== 'sh') hideShGhost();
  if (ctx.mode === 'bp' && isBpOn()) {
    const h = rc.intersectObjects(pz.TL)[0];
    if (h) { pz.hoverTile.visible = true; pz.hoverTile.position.set(h.object.position.x, 0.25, h.object.position.z); }
  } else if (ctx.mode === 'sh') {
    const h = rc.intersectObjects(pz.TL)[0];
    if (h) updateShGhost(h.object.userData.c);
    else hideShGhost();
  } else if (ctx.mode === 'bb' && !isBbRunning()) {
    const h = rc.intersectObjects(pz.BBT)[0];
    if (h) { pz.hoverTile.visible = true; pz.hoverTile.position.set(h.object.position.x, 2.48, h.object.position.z); }
  }
}

export function pickPuzzle(rc) {
  if (ctx.mode === 'sh') { const h = rc.intersectObjects(pz.TL)[0]; if (h) shPlace(h.object.userData.c); return true; }
  if (ctx.mode === 'bb') { const h = rc.intersectObjects(pz.BBT)[0]; if (h) bbPlace(h.object.userData.k); return true; }
  if (ctx.mode === 'bp' && isBpOn()) { const h = rc.intersectObjects(pz.TL)[0]; if (h) bpPlace(h.object.userData.c); return true; }
  if (ctx.mode === 'mb') { pickMB(rc, stopAllPuzzles); return true; }
  if (ctx.mode === 'sort') return pickSort(rc);
  if (ctx.mode === 'stack') { if (isStackOn()) dropStackSlab(); return true; }
  return false;
}

export function launchPuzzle(i) {
  ctx.closePanel(); ctx.auto = 0; ctx.tour = 0; ctx.tok++;
  if (i === 2) { ctx.mode = 'sort'; ctx.goStage('sort'); startSort(); return; }
  if (i === 3) { ctx.mode = 'bb'; ctx.goStage('bb'); startBB(Math.min(S.bbl || 0, BBL.length - 1)); return; }
  if (i === 4) { ctx.mode = 'sh'; ctx.goStage('bp'); startSH(Math.min(S.scl || 0, SHL.length - 1)); return; }
  if (i === 5) { ctx.mode = 'stack'; ctx.goStage('stack'); startStacker(); return; }
  ctx.mode = i ? 'mb' : 'bp';
  ctx.goStage('bp');
  resetMBCount();
  if (i) startMB();
  else startBP(Math.min(S.bpl || 0, PAT.length - 1));
}
