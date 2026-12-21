import { RED, S, ctx, save, sleep } from '../state.js';
import { at, brick, plate } from '../bricks.js';
import { sfxError, sfxFanfare, tone } from '../audio.js';
import { burst } from '../effects.js';

const MC = [RED, 0x1e88e5, 0xfdd835, 0x43a047];
const NAMES = ['Red', 'Blue', 'Yellow', 'Green'];
const TONES = [262, 330, 392, 523];

export const memBricks = [];
let seq = [];
let inp = 0;
let busy = 0;
let round = 0;
let memTok = 0;

export function buildMemoryStage(scene) {
  plate(14, 14, 0x37474f, 0, 0, -70, scene);
  MC.forEach((c, i) => {
    const g = brick(4, 4, c, 2);
    g.traverse(o => { if (o.isMesh) o.material = o.material.clone(); });
    g.userData.i = i;
    memBricks.push(at(g, i % 2 ? 3.2 : -3.2, 0, -70 + (i < 2 ? -3.2 : 3.2), scene));
  });
}

function lit(i, on) {
  const mb = memBricks[i];
  if (!mb) return;
  mb.traverse(o => {
    if (o.isMesh) {
      o.material.emissive.setHex(on ? MC[i] : 0);
      o.material.emissiveIntensity = on ? 0.95 : 0;
    }
  });
  mb.position.y = on ? 0.65 : 0;
}

async function flash(i, playSound = true) {
  lit(i, 1);
  if (playSound) tone(TONES[i], 0.28, 'triangle', false, 0.06);
  const mb = memBricks[i];
  if (mb) burst(mb.position.x, 2.3, mb.position.z, MC[i], 5, 4, 3);
  await sleep([520, 350, 220][S.df || 1]);
  lit(i, 0);
  await sleep(140);
}

export function startMemory() {
  memTok = ctx.tok;
  seq = [];
  round = 0;
  inp = 0;
  busy = 1;
  memBricks.forEach((_, i) => lit(i, 0));
  ctx.setMsg('Watch the pattern…');
  ctx.say('Watch the bricks light up, then repeat the pattern! Keys 1-4 work too.', 5500);
  const t = memTok;
  setTimeout(() => { if (t === memTok && ctx.mode === 'mem') nextRound(); }, 750);
}

export function stopMemory() {
  memTok++;
  busy = 1;
  memBricks.forEach((_, i) => lit(i, 0));
}

async function nextRound() {
  if (ctx.mode !== 'mem') return;
  const t = memTok;
  busy = 1;
  round++;
  seq.push((Math.random() * 4) | 0);
  ctx.setMsg(`Round ${round} · Watch closely… (Best ${S.best || 0})`);
  await sleep(500);
  for (const i of seq) {
    if (t !== memTok || ctx.mode !== 'mem') return;
    await flash(i);
  }
  if (t !== memTok || ctx.mode !== 'mem') return;
  inp = 0;
  busy = 0;
  ctx.setMsg(`Round ${round} · Repeat ${seq.length} brick${seq.length > 1 ? 's' : ''}! (Best ${S.best || 0})`);
}

export async function replayPattern() {
  if (busy || ctx.mode !== 'mem' || !seq.length) return;
  const t = memTok;
  busy = 1;
  ctx.setMsg(`Replaying Round ${round}…`);
  for (const i of seq) {
    if (t !== memTok || ctx.mode !== 'mem') return;
    await flash(i);
  }
  if (t !== memTok || ctx.mode !== 'mem') return;
  inp = 0;
  busy = 0;
  ctx.setMsg(`Your turn! (${seq.length} brick${seq.length > 1 ? 's' : ''})`);
}

export function pressMemoryBrick(i) {
  if (busy || ctx.mode !== 'mem') return;
  const t = memTok;
  flash(i);
  if (i !== seq[inp]) {
    busy = 1;
    sfxError();
    ctx.shake(0.3);
    ctx.setMsg(`Oops! That was ${NAMES[i]}. Restarting (your bricks are safe!)`);
    ctx.say('Almost! Watch the pattern and try again.', 3500);
    seq = [];
    round = 0;
    setTimeout(() => { if (t === memTok && ctx.mode === 'mem') nextRound(); }, 1500);
    return;
  }
  inp++;
  if (inp === seq.length) {
    busy = 1;
    S.score += 10 * round;
    S.bricks += 2;
    S.studs += 1;
    if (round > (S.best || 0)) S.best = round;
    const justWon = round >= 5 && !S.done.mem;
    if (justWon) {
      S.done.mem = 1;
      S.bricks += 2;
      sfxFanfare();
      ctx.toast('🏆 Mission Complete: Memory Garden! (+2 bonus bricks)');
      ctx.say('Mission complete: Brick Memory! Keep going for a high score!', 6000);
    } else {
      ctx.say(['Nice!', 'Sharp memory!', 'Brick-tastic!', 'Unstoppable!'][round % 4], 2500);
      [523, 659, 784].forEach((f, k) => setTimeout(() => tone(f, 0.14, 'triangle'), k * 85));
    }
    burst(0, 3.2, -70, null, 20, 9, 7);
    save();
    ctx.hud();
    ctx.setMsg(`Round ${round} cleared! +2 🧱 +1 🪙 (Best ${S.best})`);
    setTimeout(() => { if (t === memTok && ctx.mode === 'mem') nextRound(); }, 1100);
  }
}

export function pickMemory(rc) {
  const h = rc.intersectObjects(memBricks, true)[0];
  if (!h) return;
  let o = h.object;
  while (o && o.userData.i === undefined) o = o.parent;
  if (o) pressMemoryBrick(o.userData.i);
}
