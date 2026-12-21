import { CL, S, ctx, save } from '../../state.js';
import { at, brick } from '../../bricks.js';
import { sfxError, sfxFanfare, tone } from '../../audio.js';
import { burst, fireworks } from '../../effects.js';
import { pz } from './shared.js';

let sb = [];
let sel = null;
let sOn = 0, sS = 0, sC = 0, sT = 0, sN = 0;

export function stopSort() {
  sOn = 0;
  pz.SBK_GLOW.forEach(g => { g.material.opacity = 0; });
  sb.forEach(b => ctx.scene.remove(b));
  sb = [];
  sel = null;
}

export function startSort(stopAll) {
  stopAll();
  sS = 0; sC = 0; sT = [60, 45, 35][S.df || 1]; sN = 0; sOn = 1;
  ctx.closePanel();
  ctx.setMsg('');
  ctx.say('Tap a brick, then click its matching basket — or press keys 1, 2, 3!', 6000);
  ctx.bar();
}

export function sortPut(k) {
  if (!sel || !sOn) return;
  const ok = sel.userData.k === k;
  const p = sel.position;
  ctx.scene.remove(sel);
  sb = sb.filter(b => b !== sel);
  sel = null;
  pz.SBK_GLOW.forEach(g => { g.material.opacity = 0; });
  if (ok) {
    sC++;
    sS += 10 * Math.min(sC, 5);
    burst((k - 1) * 7, 1.8, 74, CL[k], 12, 6, 5);
    tone(560 + sC * 55, 0.12, 'triangle');
  } else {
    sC = 0;
    sT = Math.max(0, sT - 3);
    burst(p.x, 1.2, p.z, 0xff1744, 8, 5, 4);
    ctx.shake(0.2);
    sfxError();
  }
}

export function stepSort(dt) {
  if (!sOn) return;
  sT -= dt;
  sN -= dt;
  const speed = (3 + Math.min(4.2, sS / 120)) * [0.75, 1, 1.35][S.df || 1];
  if (pz.sortBelt && pz.sortBelt.material.map) {
    pz.sortBelt.material.map.offset.x -= speed * dt * 0.25;
  }
  if (sN <= 0) {
    sN = Math.max(0.58, [1.85, 1.45, 1.05][S.df || 1] - sS / 420);
    const k = (Math.random() * 3) | 0;
    const g = brick(Math.random() < 0.5 ? 2 : 4, 2, CL[k], 1.2);
    g.userData.k = k;
    at(g, -11, 0.3, 69 + (Math.random() - 0.5) * 0.4, ctx.scene);
    sb.push(g);
  }
  sb.forEach(b => { b.position.x += speed * dt * (b === sel ? 0.18 : 1); });
  sb = sb.filter(b => {
    if (b.position.x > 11.5) {
      if (b === sel) { sel = null; pz.SBK_GLOW.forEach(g => { g.material.opacity = 0; }); }
      ctx.scene.remove(b);
      sC = 0;
      sT = Math.max(0, sT - 2);
      tone(150, 0.15);
      return false;
    }
    return true;
  });
  pz.SBK_GLOW.forEach((g, i) => { g.material.opacity = sel ? 0.28 + 0.12 * Math.sin(performance.now() * 0.01 + i) : 0; });

  const m = `Time ${Math.max(0, Math.ceil(sT))}s · Score ${sS} · Combo ×${sC}` + (S.bs ? ` · Best ${S.bs}` : '');
  if (m !== ctx.mmT) ctx.setMsg(m);
  if (sT <= 0) {
    sOn = 0;
    endSort();
  }
}

function endSort() {
  const b = Math.min(5, 1 + ((sS / 60) | 0));
  S.bricks += b;
  S.studs++;
  S.score += sS;
  if (sS > (S.bs || 0)) S.bs = sS;
  if (sS >= 100 && !S.done.sort) {
    S.done.sort = 1;
    ctx.toast('🏆 Mission Complete: Brick Sorter!');
    fireworks(0, 3, 70, 2);
  }
  save();
  ctx.hud();
  sfxFanfare();
  ctx.panel(`
    <h3>⏱️ Time is up!</h3>
    <p>Score: <b>${sS}</b> · Best: <b>${S.bs}</b></p>
    <p>Rewards: <b>+${b} 🧱</b> · <b>+1 🪙</b></p>
    <div class="seg-row">
      <button class="bt" data-a="sagain" style="--c:#43a047">Play again</button>
      <button class="bt" data-a="home" style="--c:#546e7a">Hub</button>
    </div>
  `);
}

export function pickSort(rc) {
  if (!sOn) return false;
  const h = rc.intersectObjects(sb, true)[0];
  if (h) {
    let o = h.object;
    while (o && o.userData.k === undefined) o = o.parent;
    if (o) {
      if (sel) sel.position.y = 0.3;
      sel = o;
      o.position.y = 1.05;
      tone(500, 0.05);
    }
  } else if (sel) {
    const hb = rc.intersectObjects(pz.SBK, true)[0];
    if (hb) {
      let o = hb.object;
      while (o && o.userData.k === undefined) o = o.parent;
      if (o) sortPut(o.userData.k);
    }
  }
  return true;
}
