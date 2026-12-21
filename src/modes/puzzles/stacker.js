import { CL, S, ctx, save } from '../../state.js';
import { at, brick, disposeGroup } from '../../bricks.js';
import { sfxError, sfxFanfare, sfxSnap, sfxStud } from '../../audio.js';
import { burst, fireworks } from '../../effects.js';
import { STK_X, STK_Z, pz } from './shared.js';

let stk = { on: 0, over: 0, layers: [], moving: null, axis: 'x', dir: 1, pos: 0, speed: 6, w: 6, d: 6, streak: 0, score: 0 };
const STK_FALLING = [];

export function stopStacker() { stk.on = 0; }
export function isStackOn() { return !!stk.on; }

export function startStacker(stopAll) {
  stopAll();
  disposeGroup(pz.STK_G);
  disposeGroup(pz.STK_FALL);
  STK_FALLING.length = 0;
  stk = {
    on: 1, over: 0, layers: [{ x: 0, z: 0, w: 6, d: 6, y: 0 }],
    moving: null, axis: 'x', dir: 1, pos: -7.5, speed: 6.5, w: 6, d: 6, streak: 0, score: 0
  };
  at(brick(6, 6, 0x607d8b, 1.0, false), STK_X, 0, STK_Z, pz.STK_G);
  spawnNext();
  ctx.closePanel();
  ctx.setMsg(`Height 0 · Best ${S.stkb || 0} · Tap or press Space to drop!`);
  ctx.say('Drop each moving brick squarely on top! Perfect drops trigger golden combos!', 5500);
  ctx.bar();
}

function spawnNext() {
  const h = stk.layers.length;
  const col = CL[h % CL.length];
  stk.axis = h % 2 === 1 ? 'x' : 'z';
  stk.dir = 1;
  stk.pos = -7.8;
  stk.speed = Math.min(13, 6.2 + h * 0.28) * [0.8, 1, 1.25][S.df || 1];
  const top = stk.layers[h - 1];
  const g = brick(stk.w, stk.d, col, 1.0, true);
  g.position.set(STK_X + (stk.axis === 'x' ? stk.pos : top.x), h, STK_Z + (stk.axis === 'z' ? stk.pos : top.z));
  pz.STK_G.add(g);
  stk.moving = g;
  ctx.setTarget(STK_X, Math.max(4, h + 1.5), STK_Z);
}

export function dropStackSlab() {
  if (!stk.on || !stk.moving) return;
  const top = stk.layers[stk.layers.length - 1];
  const h = stk.layers.length;
  const isX = stk.axis === 'x';
  const curCenter = isX ? (stk.moving.position.x - STK_X) : (stk.moving.position.z - STK_Z);
  const topCenter = isX ? top.x : top.z;
  const size = isX ? stk.w : stk.d;
  const diff = curCenter - topCenter;
  const absDiff = Math.abs(diff);

  if (absDiff >= size) {
    stk.on = 0; stk.over = 1;
    STK_FALLING.push({ g: stk.moving, vx: Math.sign(diff) * 2, vy: 1, vz: 0, rot: 0.08 });
    stk.moving = null;
    sfxError(); ctx.shake(0.35);
    finishStacker();
    return;
  }

  let newCenter = topCenter, newSize = size;
  const col = CL[h % CL.length];

  if (absDiff < 0.38) {
    stk.streak++;
    sfxStud(stk.streak + 2);
    burst(STK_X + top.x, h + 1.1, STK_Z + top.z, 0xfdd835, 16, 7, 5);
    if (stk.streak >= 3) { newSize = Math.min(6, size + 0.5); ctx.toast(`✨ PERFECT ×${stk.streak}! Slab widened!`); }
    else ctx.toast(`✨ PERFECT ×${stk.streak}!`);
  } else {
    stk.streak = 0;
    newSize = size - absDiff;
    newCenter = topCenter + diff / 2;
    const cutSize = absDiff;
    const cutCenter = topCenter + Math.sign(diff) * (size / 2 + absDiff / 2);
    const slice = brick(isX ? cutSize : stk.w, isX ? stk.d : cutSize, col, 1.0, true);
    slice.position.set(STK_X + (isX ? cutCenter : top.x), h, STK_Z + (isX ? top.z : cutCenter));
    pz.STK_FALL.add(slice);
    STK_FALLING.push({ g: slice, vx: isX ? Math.sign(diff) * 3.5 : 0, vy: 2, vz: isX ? 0 : Math.sign(diff) * 3.5, rot: 0.1 });
    sfxSnap();
  }

  pz.STK_G.remove(stk.moving);
  const nw = isX ? newSize : stk.w;
  const nd = isX ? stk.d : newSize;
  const nx = isX ? newCenter : top.x;
  const nz = isX ? top.z : newCenter;
  stk.w = nw; stk.d = nd;
  at(brick(nw, nd, col, 1.0, false), STK_X + nx, h, STK_Z + nz, pz.STK_G);
  stk.layers.push({ x: nx, z: nz, w: nw, d: nd, y: h });
  stk.score = h;

  if (h === 12 && !S.done.stack) {
    S.done.stack = 1; S.bricks += 3; save(); ctx.hud(); sfxFanfare();
    ctx.toast('🏆 Mission Complete: Tower Stacker! (+3 🧱)');
  }
  ctx.setMsg(`Height ${stk.score} · Streak ×${stk.streak} · Best ${S.stkb || 0}`);
  spawnNext();
}

function finishStacker() {
  const h = stk.score;
  const pb = S.stkb || 0;
  const isPB = h > pb;
  if (isPB) S.stkb = h;
  const reward = Math.max(1, Math.min(6, (h / 3) | 0));
  S.bricks += reward; S.score += h * 12;
  save(); ctx.hud();
  if (isPB && h >= 5) fireworks(STK_X, h + 3, STK_Z, 2);
  ctx.panel(`
    <h3>🏗️ Tower Complete!</h3>
    <p>Height: <b>${h}</b>${isPB ? ' <span class="tag tag-gold">NEW BEST!</span>' : ''} · Best: <b>${S.stkb}</b></p>
    <p>Rewards: <b>+${reward} 🧱</b> · <b>+${h * 12} ★</b></p>
    <div class="seg-row">
      <button class="bt" data-a="stkagain" style="--c:#43a047">Stack again</button>
      <button class="bt" data-a="home" style="--c:#546e7a">Hub</button>
    </div>
  `);
}

export function stepStacker(dt) {
  for (let i = STK_FALLING.length - 1; i >= 0; i--) {
    const f = STK_FALLING[i];
    f.vy -= 22 * dt;
    f.g.position.x += f.vx * dt;
    f.g.position.y += f.vy * dt;
    f.g.position.z += f.vz * dt;
    f.g.rotation.x += f.rot;
    f.g.rotation.z += f.rot * 0.8;
    if (f.g.position.y < -16) { pz.STK_FALL.remove(f.g); STK_FALLING.splice(i, 1); }
  }
  if (!stk.on || !stk.moving) return;
  stk.pos += stk.dir * stk.speed * dt;
  if (stk.pos > 7.8) { stk.pos = 7.8; stk.dir = -1; }
  if (stk.pos < -7.8) { stk.pos = -7.8; stk.dir = 1; }
  if (stk.axis === 'x') stk.moving.position.x = STK_X + stk.pos;
  else stk.moving.position.z = STK_Z + stk.pos;
}
