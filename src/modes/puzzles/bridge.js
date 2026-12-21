import { S, ctx, save } from '../../state.js';
import { at, brick, bx, disposeGroup, label } from '../../bricks.js';
import { sfxError, sfxFanfare, sfxSnap, tone } from '../../audio.js';
import { fireworks } from '../../effects.js';
import { pz } from './shared.js';

export const BBL = [
  { w: 4, b: 4, p: 0 },
  { w: 5, b: 5, p: 1 },
  { w: 7, b: 7, p: 2 },
  { w: 8, b: 8, p: 2 },
  { w: 9, b: 9, p: 3 }
];

export let bb = { w: 4, lv: 0, tool: 'beam', beam: {}, pil: {}, nb: 0, np: 0 };
let bbR = null;

export function stopBridge() {
  bbR = null;
  if (pz.bbCar) pz.bbCar.visible = false;
}

export function isBbRunning() { return !!bbR; }
export function getNextBbIndex() { return bb.lv >= BBL.length - 1 ? 0 : bb.lv + 1; }

export function startBB(l, stopAll) {
  stopAll();
  pz.bpTok = ctx.tok;
  l = Math.min(l, BBL.length - 1);
  const L = BBL[l];
  bb = { w: L.w, lv: l, tool: 'beam', beam: {}, pil: {}, nb: 0, np: 0 };
  bbR = null;
  pz.bbCar.visible = false;
  disposeGroup(pz.BBG);
  disposeGroup(pz.bbGuide);
  pz.BBT.length = 0;
  ctx.closePanel();

  bx(8, 2.4, 8, 0x78909c, 70 - L.w - 4, 1.2, -70, pz.BBG);
  bx(8, 2.4, 8, 0x78909c, 70 + L.w + 4, 1.2, -70, pz.BBG);
  for (let c = 0; c < L.w; c++) {
    const m = bx(1.9, 0.14, 1.9, 0x4fc3f7, 70 - L.w + 1 + 2 * c, 2.35, -70, pz.BBG);
    m.userData.k = `${c},1`;
    pz.BBT.push(m);
  }
  [-1.35, 1.35].forEach(rz => {
    bx(L.w * 2, 0.12, 0.25, 0xfdd835, 70, 2.38, -70 + rz, pz.bbGuide);
  });
  at(label('DRIVE LANE →', 'rgba(13,27,61,0.86)', '#4fc3f7', 5.2, 0.88), 70, 4.6, -70, pz.bbGuide);

  ctx.setMsg(`Bridge ${l + 1}/${BBL.length} · Beams left ${L.b} · Pillars left ${L.p}`);
  ctx.bar();
}

export function bbPlace(k) {
  if (bbR) return;
  const [c] = k.split(',').map(Number);
  const x = 70 - bb.w + 1 + 2 * c;
  const z = -70;
  const L = BBL[bb.lv];
  if (bb.tool === 'erase') {
    if (bb.beam[k]) { pz.BBG.remove(bb.beam[k]); delete bb.beam[k]; bb.nb--; tone(300, 0.06); }
    else if (bb.pil[k]) { pz.BBG.remove(bb.pil[k]); delete bb.pil[k]; bb.np--; tone(260, 0.06); }
  } else if (bb.tool === 'beam') {
    if (bb.beam[k] || bb.nb >= L.b) return sfxError();
    bb.beam[k] = at(brick(2, 2, 0xff9800, 1.2), x, 1.2, z, pz.BBG);
    bb.nb++; sfxSnap();
  } else {
    if (bb.pil[k] || bb.np >= L.p) return sfxError();
    bb.pil[k] = at(brick(2, 2, 0x90a4ae, 1.2), x, 0, z, pz.BBG);
    bb.np++; sfxSnap();
  }
  ctx.setMsg(`Bridge ${bb.lv + 1}/${BBL.length} · Beams left ${L.b - bb.nb} · Pillars left ${L.p - bb.np}`);
}

export function bbTest() {
  if (bbR) return;
  let f = -1, why = '';
  const supports = [-1, bb.w, ...[...Array(bb.w).keys()].filter(c => bb.pil[c + ',1'])];
  for (let c = 0; c < bb.w; c++) {
    if (!bb.beam[c + ',1']) { f = c; why = 'gap'; break; }
    if (Math.min(...supports.map(s => Math.abs(s - c))) > 2) { f = c; why = 'sag'; break; }
  }
  bbR = { f, why, xf: 70 - bb.w + 1 + 2 * Math.max(f, 0), dn: 0, t: 0 };
  pz.bbCar.visible = true;
  pz.bbCar.position.set(70 - bb.w - 6, 2.4, -70);
  pz.bbCar.rotation.set(0, 0, 0);
}

export function stepBB(dt, stopAll) {
  if (!bbR) return;
  const c = pz.bbCar;
  if (bbR.dn) {
    bbR.t += dt;
    if (bbR.t > 1.3) { bbR = null; c.visible = false; }
    return;
  }
  if (bbR.f < 0 || c.position.x < bbR.xf - 2.2) {
    c.position.x += 7.5 * dt;
    if (bbR.f < 0 && c.position.x > 70 + bb.w + 5) bbDone(true, stopAll);
  } else {
    c.position.y -= 9.5 * dt;
    c.rotation.z -= dt * 2.2;
    const m = bb.beam[bbR.f + ',1'];
    if (m && bbR.why === 'sag') { m.position.y -= 9 * dt; m.rotation.z += dt; }
    if (c.position.y < -2.2) bbDone(false, stopAll);
  }
}

function bbDone(ok, stopAll) {
  bbR.dn = 1;
  bbR.t = 0;
  const myTok = pz.bpTok;
  if (ok) {
    const l = bb.lv;
    const reward = 2 + l;
    S.bricks += reward;
    S.score += 35 * (l + 1);
    const firstDone = !S.done.bb;
    S.done.bb = 1;
    S.bbl = Math.max(S.bbl || 0, Math.min(l + 1, BBL.length - 1));
    save(); ctx.hud(); sfxFanfare(); fireworks(70, 4, -70, 2);
    if (firstDone) ctx.toast('🏆 Mission Complete: Bridge Builder!');
    const isLast = l >= BBL.length - 1;
    ctx.panel(`
      <h3>${isLast ? '🌟 Master Engineer!' : '✅ The bridge holds!'}</h3>
      <p>Rewards: <b>+${reward} 🧱</b> · <b>+${35 * (l + 1)} ★</b></p>
      <div class="seg-row">
        <button class="bt" data-a="bbn" style="--c:#43a047">${isLast ? 'Replay #1' : 'Next bridge'}</button>
        <button class="bt" data-a="home" style="--c:#546e7a">Hub</button>
      </div>
    `);
  } else {
    sfxError();
    ctx.shake(0.35);
    ctx.say(
      bbR.why === 'gap'
        ? 'The car fell through a gap! Fill every glowing square in the lane with a beam.'
        : 'The bridge sagged! Keep every beam within 2 squares of a pillar or the bank.',
      6000
    );
    const lvNow = bb.lv;
    setTimeout(() => { if (ctx.mode === 'bb' && pz.bpTok === myTok) startBB(lvNow, stopAll); }, 1700);
  }
}
