import { CL, S, ctx, lc, save } from '../../state.js';
import { at, brick, disposeGroup } from '../../bricks.js';
import { sfxError, sfxFanfare, sfxSnap, tone } from '../../audio.js';
import { burst, fireworks } from '../../effects.js';
import { BX, BZ, pz } from './shared.js';

export const PAT = [
  ['..11..','..11..','..22..','..22..','..33..','..33..'],
  ['......','......','......','......','121212','212121'],
  ['..11..','.1331.','.1331.','..11..','..44..','.4444.'],
  ['..11..','.1111.','111111','332233','332233','332233'],
  ['..22..','.2222.','111111','1.44.1','......','......'],
  ['.11.11','111111','111111','.1111.','..11..','......'],
  ['.3333.','323323','333333','313313','331133','.3333.'],
  ['..11..','.1111.','111111','.2332.','.2332.','.2222.']
].map(r => r.join(''));

let gr = [], tg = '', lv = 0, mv = 0, pc = 1, hole = -1, ansK = 0, opt = [], bpOn = 0, mbN = 0;

const T0 = () => [...tg].map(c => +c || 0);

function drawGrid() {
  disposeGroup(pz.BG);
  gr.forEach((k, n) => {
    if (k > 0) at(brick(2, 2, CL[k - 1]), BX - 5 + 2 * (n % 6), 0.15, BZ - 5 + 2 * ((n / 6) | 0), pz.BG);
  });
}

function showHologram() {
  const t = T0();
  pz.PV.forEach((m, n) => {
    const k = t[n];
    m.visible = k > 0 && ctx.mode === 'bp';
    if (k) m.material.color.copy(lc(CL[k - 1]));
  });
}

function bpMatchPercent() {
  const t = T0();
  let ok = 0;
  for (let i = 0; i < 36; i++) if (gr[i] === t[i]) ok++;
  return Math.round((ok / 36) * 100);
}

export function stopBlueprint() {
  bpOn = 0;
  ansK = 0;
  opt.forEach(o => ctx.scene.remove(o));
  opt = [];
  if (pz.mk) pz.mk.visible = false;
}

export function setBpColor(c) { pc = c; ctx.bar(); }
export function getBpColor() { return pc; }
export function isBpOn() { return !!bpOn; }
export function getNextBpIndex() { return lv >= PAT.length - 1 ? 0 : lv + 1; }
export function resetMBCount() { mbN = 0; }

export function startBP(i, stopAll) {
  stopAll();
  pz.bpTok = ctx.tok;
  lv = Math.min(i, PAT.length - 1);
  tg = PAT[lv];
  gr = Array(36).fill(0);
  mv = 0;
  pc = 1;
  bpOn = 1;
  pz.TL.forEach(m => { m.visible = true; });
  disposeGroup(pz.SHG);
  ctx.closePanel();
  drawGrid();
  showHologram();
  ctx.setMsg(`Blueprint ${lv + 1}/${PAT.length} · Match ${bpMatchPercent()}% · Moves 0`);
  ctx.bar();
  ctx.say('Copy the glowing hologram! Pick a color (or Erase) and tap squares on the plate.', 6000);
}

export function bpPlace(c) {
  if (!bpOn || gr[c] === pc) return;
  gr[c] = pc;
  mv++;
  drawGrid();
  const bx0 = BX - 5 + 2 * (c % 6), bz0 = BZ - 5 + 2 * ((c / 6) | 0);
  if (pc > 0) { sfxSnap(); burst(bx0, 1.3, bz0, CL[pc - 1], 5, 3, 2); }
  else tone(290, 0.06);
  ctx.setMsg(`Blueprint ${lv + 1}/${PAT.length} · Match ${bpMatchPercent()}% · Moves ${mv}`);

  if (gr.join('') === T0().join('')) {
    bpOn = 0;
    const reward = 2 + Math.min(lv, 4);
    S.bricks += reward;
    S.score += 50 * (lv + 1);
    const firstDone = !S.done.bp;
    S.done.bp = 1;
    S.bpl = Math.max(S.bpl || 0, Math.min(lv + 1, PAT.length - 1));
    save(); ctx.hud(); sfxFanfare(); fireworks(BX, 3, BZ, 2);
    if (firstDone) ctx.toast('🏆 Mission Complete: Blueprint Master!');
    const isLast = lv >= PAT.length - 1;
    ctx.panel(`
      <h3>${isLast ? '🌟 All Blueprints Mastered!' : '✅ Blueprint built!'}</h3>
      <p>${mv} moves · <b>+${reward} 🧱</b></p>
      <div class="seg-row">
        <button class="bt" data-a="nxt" style="--c:#43a047">${isLast ? 'Replay #1' : 'Next blueprint'}</button>
        <button class="bt" data-a="home" style="--c:#546e7a">Hub</button>
      </div>
    `);
  }
}

export function hintBP() {
  if (!bpOn) return;
  const t = T0();
  const n = t.findIndex((c, i) => c !== gr[i]);
  if (n < 0) return;
  pz.mk.position.set(BX - 5 + 2 * (n % 6), 0.9, BZ - 5 + 2 * ((n / 6) | 0));
  pz.mk.visible = true;
  const myTok = pz.bpTok;
  setTimeout(() => { if (ctx.mode === 'bp' && pz.bpTok === myTok) pz.mk.visible = false; }, 1800);
  ctx.say(t[n] ? `Place a ${['red', 'blue', 'yellow', 'green'][t[n] - 1]} brick on the glowing square!` : 'Erase the glowing brick.', 3500);
}

export function startMB(stopAll) {
  stopAll();
  pz.bpTok = ctx.tok;
  pz.TL.forEach(m => { m.visible = true; });
  disposeGroup(pz.SHG);
  tg = PAT[(Math.random() * PAT.length) | 0];
  gr = T0();
  const filled = gr.map((k, i) => (k ? i : -1)).filter(i => i >= 0);
  hole = filled[(Math.random() * filled.length) | 0];
  ansK = gr[hole];
  gr[hole] = 0;
  drawGrid();
  showHologram();
  const ch = [1, 2, 3, 4].filter(k => k !== ansK).sort(() => Math.random() - 0.5).slice(0, 2).concat(ansK).sort(() => Math.random() - 0.5);
  opt = ch.map((k, i) => {
    const g = brick(2.2, 2.2, CL[k - 1], 1.4);
    g.userData.k = k;
    return at(g, BX + (i - 1) * 4.2, 0.15, BZ + 9.2, ctx.scene);
  });
  pz.mk.position.set(BX - 5 + 2 * (hole % 6), 0.9, BZ - 5 + 2 * ((hole / 6) | 0));
  pz.mk.visible = true;
  ctx.setMsg(`Missing Brick ${mbN}/5 · Tap the matching piece in front`);
}

export function pickMB(rc, stopAll) {
  const h = rc.intersectObjects(opt, true)[0];
  if (!h) return;
  let o = h.object;
  while (o && o.userData.k === undefined) o = o.parent;
  if (!o || !ansK) return;
  const k = o.userData.k;
  const myTok = pz.bpTok;
  if (k === ansK) {
    ansK = 0;
    gr[hole] = k;
    drawGrid();
    pz.mk.visible = false;
    burst(BX - 5 + 2 * (hole % 6), 1.4, BZ - 5 + 2 * ((hole / 6) | 0), CL[k - 1], 14, 6, 5);
    tone(720, 0.16, 'triangle');
    mbN++;
    S.score += 20;
    if (mbN >= 5) {
      mbN = 0;
      S.bricks += 3;
      if (!S.done.mb) { S.done.mb = 1; ctx.toast('🏆 Mission Complete: Missing Brick!'); }
      sfxFanfare(); fireworks(BX, 3, BZ, 2);
      ctx.say('Mission complete: Missing Brick! +3 bricks!', 5500);
    } else {
      ctx.say(`Snap! That piece fits! (${mbN}/5)`, 2800);
    }
    save(); ctx.hud();
    setTimeout(() => { if (ctx.mode === 'mb' && pz.bpTok === myTok) startMB(stopAll); }, 1050);
  } else {
    sfxError();
    ctx.shake(0.2);
    ctx.say('Not quite! Check the symmetry and colors around the glowing hole.', 3500);
  }
}
