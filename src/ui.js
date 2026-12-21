import {
  $, A, ACH, CL, CQ, FC, INVT, MISSIONS, NEED, S, SHOP_ITEMS, SHOP_PAINTS, ST, STL, ctx, hx, save
} from './state.js';
import { tone } from './audio.js';
import { freeState, PIECE_TYPES } from './modes/freebuild.js';
import { bb, getBpColor, shp } from './modes/puzzles/index.js';
import { KN, MET, MODELS, asm, built, exploded, lvls, parts, stp } from './modes/mega.js';
import { kitState } from './modes/kitMode.js';
import { fp } from './modes/explore.js';
import { cam } from './camera.js';

let sayTimer = null;
let hudPrevBricks = undefined;
let miniFrame = 0;

export function fly(text) {
  try {
    const e = document.createElement('div');
    e.className = 'fly';
    e.textContent = text;
    document.body.appendChild(e);
    setTimeout(() => e.remove(), 1100);
  } catch (_) {}
}

export function toast(text, ms = 3600) {
  const wrap = $('#toasts');
  if (!wrap) return;
  const el = document.createElement('div');
  el.className = 'toast';
  el.textContent = text;
  wrap.appendChild(el);
  setTimeout(() => {
    el.style.opacity = '0';
    el.style.transition = 'opacity .25s';
    setTimeout(() => el.remove(), 260);
  }, ms);
}

export function say(text, ms = 4500) {
  const s = $('#say');
  if (!s) return;
  s.textContent = '🧱 Brix: ' + text;
  s.hidden = false;
  clearTimeout(sayTimer);
  sayTimer = setTimeout(() => { s.hidden = true; }, ms);
}

export function setMsg(t) {
  ctx.mmT = t;
  const e = $('#mm');
  if (e) e.textContent = t;
}

export function panel(html, wide = false) {
  const p = $('#panel');
  const bg = $('#modal-bg');
  p.innerHTML = html;
  p.classList.toggle('panel-wide', !!wide);
  p.hidden = false;
  if (bg) bg.hidden = false;
}

export function closePanel() {
  const p = $('#panel');
  const bg = $('#modal-bg');
  if (p) p.hidden = true;
  if (bg) bg.hidden = true;
}

export function checkAchievements() {
  let changed = false;
  ACH.forEach(([cond, key, title]) => {
    if (cond() && !S.ac[key]) {
      S.ac[key] = 1;
      changed = true;
      toast(`🏆 Achievement: ${title}`, 5200);
      tone(880, 0.22, 'triangle');
    }
  });
  if (changed) save();
}

export function hud() {
  if (hudPrevBricks !== undefined && S.bricks > hudPrevBricks) {
    fly(`+${S.bricks - hudPrevBricks} 🧱`);
  }
  hudPrevBricks = S.bricks;
  checkAchievements();

  const doneCount = Object.keys(S.done).length;
  const objText = (S.sp || 0) < 6
    ? `Story ${(S.sp || 0) + 1}/6: ${ST[S.sp || 0][1]}`
    : S.won
      ? '👑 Crown forged! Keep building, racing & exploring!'
      : S.bricks < NEED
        ? `Collect ${S.bricks}/${NEED} bricks to unlock the Workshop`
        : 'Forge the Brick Crown in the Mega Build Workshop!';

  const pct = Math.min(100, (S.bricks * 100) / NEED);
  const h = $('#hud');
  if (!h) return;
  h.innerHTML = `
    <div class="hud-row">
      <div class="hud-group">
        <button class="mt" data-a="mn" aria-label="Toggle Menu">☰</button>
        <b>Lv ${1 + ((S.score / 100) | 0)}</b>
        <b>★ ${S.score}</b>
        <b>🧱 ${S.bricks}</b>
        <b class="stat-gold">🪙 ${S.studs}</b>
        <b class="mn">🎯 ${doneCount}/${MISSIONS.length}</b>
      </div>
      <div class="hud-group">
        <button class="mn" data-a="wm" title="World Map">🗺 Map</button>
        <button class="mn" data-a="ridesopen" title="Playable Train, Ship & Plane">🚲 Rides</button>
        <button class="mn" data-a="jr" title="Story & Achievements">📖 Story</button>
        <button class="mn" data-a="inv" title="Piece Inventory">🎒 Pieces</button>
        <button class="mn" data-a="bay" title="Neon Bay">🌴 Neon Bay</button>
        <button class="mn" data-a="fp" title="First-Person Explore (F)">👁 Explore</button>
        <button class="mn" data-a="use" title="Talk to nearby character (E)">💬 Talk</button>
        <button data-a="cfg" title="Settings & Visuals">⚙️</button>
      </div>
    </div>
    <div class="hud-sub">
      <div class="pb" title="Workshop Unlock: ${S.bricks}/${NEED} bricks"><u style="width:${pct}%"></u></div>
      <div class="obj-pill">${objText}</div>
    </div>`;
}

export function openPhotoStudio() {
  document.body.classList.add('photo-mode');
  const ui = $('#photo-ui');
  if (!ui) return;
  ui.innerHTML = `
    <span class="bar-info">📷 Photo Studio</span>
    <label style="font-size:12px;color:#ffe082">FOV <input id="ph-fov" type="range" min="28" max="90" value="${Math.round(ctx.camera.fov)}"></label>
    <button class="bt bt-sm" data-a="phflt" data-t="none" style="--c:#546e7a">Normal</button>
    <button class="bt bt-sm" data-a="phflt" data-t="sepia(.35) saturate(1.25) contrast(1.06)" style="--c:#ef6c00">Toy Warm</button>
    <button class="bt bt-sm" data-a="phflt" data-t="contrast(1.18) saturate(.82)" style="--c:#37474f">Cinema</button>
    <button class="bt bt-sm" data-a="phflt" data-t="saturate(1.6) hue-rotate(-10deg) contrast(1.1)" style="--c:#8e24aa">Neon</button>
    <button class="bt bt-sm" data-a="photo" style="--c:#43a047">Save PNG</button>
    <button class="bt bt-sm" data-a="phexit" style="--c:#c62828">Exit</button>`;
  ui.hidden = false;
  const rng = $('#ph-fov');
  if (rng) rng.oninput = () => { ctx.camera.fov = +rng.value; ctx.camera.updateProjectionMatrix(); };
}

export function closePhotoStudio() {
  document.body.classList.remove('photo-mode');
  const ui = $('#photo-ui');
  if (ui) ui.hidden = true;
  ctx.camera.fov = 50;
  ctx.camera.updateProjectionMatrix();
  $('#c').style.filter = '';
}

export function setPhotoFilter(f) {
  $('#c').style.filter = f === 'none' ? '' : f;
}

export function openAvatarCustomizer() {
  const av = S.avatar;
  const swRow = (key, title, cols) => `
    <h4>${title}</h4>
    <div class="seg-row">${cols.map(c => `<button class="sw${av[key] === c ? ' on' : ''}" data-a="avset" data-t="${key}" data-i="${c}" style="background:${hx(c)}"></button>`).join('')}</div>`;
  panel(`
    <h3>🧍 Minifig Customizer</h3>
    <p>Preview your custom brick figure live in the Trophy Room!</p>
    ${swRow('skin', 'Head / Skin Tone', [0xfdd835, 0xffd180, 0xd7a87e, 0x8d5524, 0xf5f5f5])}
    ${swRow('shirt', 'Jacket / Shirt', [0x1e88e5, 0xe53935, 0x43a047, 0x8e24aa, 0xff9800, 0xec407a, 0x263238])}
    ${swRow('pants', 'Pants', [0x37474f, 0x1565c0, 0x6d4c41, 0x212121, 0x90a4ae])}
    ${swRow('hat', 'Hat / Cap', [0xe53935, 0x1e88e5, 0xfdd835, 0x43a047, 0x212121, 0xffffff, 0xff9800])}
    <div class="seg-row">
      <button class="bt bt-sm" data-a="tv" data-i="5" style="--c:#0277bd">View in Trophy Room</button>
      <button class="bt bt-sm" data-a="close" style="--c:#546e7a">Done</button>
    </div>
  `);
}

export function bar() {
  const B = $('#bar');
  if (!B) return;
  const mode = ctx.mode;
  B.hidden = mode === 'hub' || mode === 'splash';
  const xh = $('#xh');
  if (xh) xh.hidden = mode !== 'fp' || fp.thirdPerson;
  const joy = $('#joy');
  if (joy) joy.hidden = !['drive', 'fp', 'ride'].includes(mode);

  const hb = '<button class="bt bt-sm" data-a="home" style="--c:#546e7a">⌂ Hub</button>';
  const sp = '<span class="bar-sep"></span>';

  if (mode === 'mem') {
    B.innerHTML = hb + `<button class="bt bt-sm" data-a="mrep" style="--c:#1e88e5">Replay</button><span class="bar-info" id="mm">${ctx.mmT}</span>`;
  } else if (mode === 'free') {
    if (kitState.active) {
      B.innerHTML = hb
        + `<span class="bar-info">📖 ${kitState.active.name} · Step ${kitState.idx + 1}/${kitState.active.bricks.length}</span>`
        + `<button class="bt bt-sm" data-a="kitsnap" style="--c:#43a047">✨ Snap Next (N)</button>`
        + `<button class="bt bt-sm" data-a="kitexit" style="--c:#c62828">Exit Kit</button>`;
      return;
    }
    const swatches = FC.map((c, i) => `<button class="sw${i === freeState.fc ? ' on' : ''}" data-a="col" data-i="${i}" aria-label="Color ${i + 1}" style="background:${hx(c)}"></button>`).join('');
    const shapes = PIECE_TYPES.map((p, i) => `<button class="bt bt-sm${i === freeState.fsi ? ' on' : ''}" data-a="sz" data-i="${i}" style="--c:#37474f">${p.label}</button>`).join('');
    B.innerHTML = hb + swatches + sp + shapes + sp
      + `<button class="bt bt-sm${freeState.rr ? ' on' : ''}" data-a="rot" style="--c:#37474f">↻ Rot (R)</button>`
      + `<button class="bt bt-sm${freeState.erase ? ' on' : ''}" data-a="ers" style="--c:#c62828">Erase (X)</button>`
      + `<button class="bt bt-sm" data-a="und" style="--c:#37474f">↶</button>`
      + `<button class="bt bt-sm" data-a="red" style="--c:#37474f">↷</button>`
      + `<button class="bt bt-sm${freeState.gridOn ? ' on' : ''}" data-a="grid" style="--c:#455a64">Grid</button>`
      + `<button class="bt bt-sm" data-a="kitopen" style="--c:#43a047">📖 Kits</button>`
      + `<button class="bt bt-sm" data-a="shopen" style="--c:#00897b">🔗 Share</button>`
      + `<button class="bt bt-sm" data-a="fbmgr" style="--c:#0277bd">💾 Slots</button>`
      + `<button class="bt bt-sm" data-a="tw" style="--c:#6a1b9a">⚖️ Test</button>`
      + `<button class="bt bt-sm" data-a="clr" style="--c:#b71c1c">Clear</button>`
      + `<span class="bar-info">${S.free.length} bricks</span>`;
  } else if (mode === 'bp') {
    const pc = getBpColor();
    B.innerHTML = hb
      + [0, 1, 2, 3].map(i => `<button class="sw${pc === i + 1 ? ' on' : ''}" data-a="pcol" data-i="${i}" aria-label="Color ${i + 1}" style="background:${hx(CL[i])}"></button>`).join('')
      + `<button class="bt bt-sm${pc === 0 ? ' on' : ''}" data-a="pcol" data-i="-1" style="--c:#c62828">Erase</button>`
      + `<button class="bt bt-sm" data-a="hint" style="--c:#f9a825">💡 Hint</button>`
      + `<span class="bar-info" id="mm">${ctx.mmT}</span>`;
  } else if (mode === 'sh') {
    B.innerHTML = hb
      + shp.tray.map((p, i) => `<button class="bt bt-sm${shp.sel === i ? ' on' : ''}" data-a="sht" data-i="${i}" style="--c:${hx(CL[p.c])};${p.u ? 'opacity:.35' : ''}">${p.w}×${p.d}${p.u ? ' ✓' : ''}</button>`).join('')
      + `<button class="bt bt-sm${shp.rot ? ' on' : ''}" data-a="shr" style="--c:#37474f">↻ Rotate (R)</button>`
      + `<button class="bt bt-sm" data-a="shu" style="--c:#c62828">Undo</button>`
      + `<button class="bt bt-sm" data-a="shrst" style="--c:#546e7a">Reset</button>`
      + `<span class="bar-info" id="mm">${ctx.mmT}</span>`;
  } else if (mode === 'bb') {
    B.innerHTML = hb
      + ['beam', 'pillar', 'erase'].map(t => `<button class="bt bt-sm${bb.tool === t ? ' on' : ''}" data-a="bbt" data-t="${t}" style="--c:#37474f">${t[0].toUpperCase() + t.slice(1)}</button>`).join('')
      + `<button class="bt bt-sm" data-a="bbrst" style="--c:#546e7a">Reset</button>`
      + `<button class="bt bt-sm" data-a="bbx" style="--c:#2e7d32">🚗 Test Bridge</button>`
      + `<span class="bar-info" id="mm">${ctx.mmT}</span>`;
  } else if (mode === 'stack') {
    B.innerHTML = hb
      + `<button class="bt bt-sm" data-a="stkdrop" style="--c:#43a047">DROP (Space)</button>`
      + `<button class="bt bt-sm" data-a="stkagain" style="--c:#1e88e5">Restart</button>`
      + `<span class="bar-info" id="mm">${ctx.mmT}</span>`;
  } else if (mode === 'mb' || mode === 'room' || mode === 'sort') {
    B.innerHTML = hb + `<span class="bar-info" id="mm">${ctx.mmT}</span>`;
  } else if (mode === 'fp') {
    B.innerHTML = hb
      + [['l', '◀'], ['u', '▲'], ['d', '▼'], ['r', '▶'], ['j', 'Jump/Up']].map(([k, s]) => `<button class="bt bt-sm" data-k="${k}" style="--c:#37474f;touch-action:none">${s}</button>`).join('')
      + `<button class="bt bt-sm" data-a="fptp" style="--c:#00897b">${fp.thirdPerson ? '🧍 3P (C)' : '👁 1P (C)'}</button>`
      + `<button class="bt bt-sm" data-a="fpfly" style="--c:#ef6c00">🦅 Fly (V)</button>`
      + `<button class="bt bt-sm" data-a="use" style="--c:#2e7d32">Use (E)</button>`
      + `<button class="bt bt-sm" data-a="lock" style="--c:#0277bd">🔒 Look (P)</button>`
      + `<button class="bt bt-sm" data-a="phopen" style="--c:#6a1b9a">📷 Studio</button>`;
  } else if (mode === 'ride') {
    B.innerHTML = hb
      + `<span class="bar-info" id="mm">${ctx.mmT}</span>`
      + [['l', '◀'], ['u', '▲'], ['d', '▼'], ['r', '▶'], ['j', 'Up']].map(([k, s]) => `<button class="bt bt-sm" data-k="${k}" style="--c:#37474f;touch-action:none">${s}</button>`).join('')
      + `<button class="bt bt-sm" data-a="ridehorn" style="--c:#f9a825">📯 Horn (H)</button>`
      + `<button class="bt bt-sm" data-a="ridesopen" style="--c:#0277bd">Switch Ride</button>`
      + `<button class="bt bt-sm" data-a="phopen" style="--c:#6a1b9a">📷</button>`;
  } else if (mode === 'drive') {
    B.innerHTML = hb
      + `<span class="bar-info" id="mm">${ctx.mmT}</span>`
      + [['l', '◀'], ['u', '▲'], ['d', '▼'], ['r', '▶']].map(([k, s]) => `<button class="bt bt-sm" data-k="${k}" style="--c:#37474f;touch-action:none">${s}</button>`).join('')
      + `<button class="bt bt-sm" data-a="vstyle" style="--c:#0277bd">🚗 ${S.vehicle === 'monster' ? 'Monster' : S.vehicle === 'kart' ? 'Kart' : 'Supercar'}</button>`
      + `<button class="bt bt-sm" data-a="horn" style="--c:#f9a825">📯 Horn</button>`
      + `<button class="bt bt-sm" data-a="use" style="--c:#2e7d32">Talk (E)</button>`;
  } else if (mode === 'museum') {
    B.innerHTML = hb
      + `<span class="bar-info" id="mm">${ctx.mmT}</span>`
      + `<button class="bt bt-sm" data-a="tv" data-i="4" style="--c:#8e24aa">Workshop</button>`
      + `<button class="bt bt-sm" data-a="phopen" style="--c:#6a1b9a">📷 Studio</button>`;
  } else if (mode === 'mega') {
    if (asm) {
      B.innerHTML = hb
        + `<span class="bar-info">Assembling ${KN[ctx.kind]}… <b id="pg">0%</b></span>`
        + `<button class="bt bt-sm" data-a="skipasm" style="--c:#f9a825">⏭ Skip</button>`;
    } else if (built) {
      const cnt = ctx.kind === 'metro' ? MET.n : parts.filter(p => !p.fl).length;
      const guideBtns = stp >= 0
        ? `<button class="bt bt-sm" data-a="pv" style="--c:#37474f">Prev</button><input class="guide-slider" id="gd-rng" type="range" min="0" max="${Math.max(0, lvls.length - 1)}" value="${stp}"><button class="bt bt-sm" data-a="nx" style="--c:#2e7d32">Next</button><button class="bt bt-sm" data-a="ex" style="--c:#c62828">Exit Guide</button>`
        : `<button class="bt bt-sm" data-a="ins" style="--c:#f9a825">Build Guide</button>`;
      B.innerHTML = hb
        + `<span class="bar-info">${KN[ctx.kind]} · ${cnt.toLocaleString()} pcs</span>`
        + `<button class="bt bt-sm${ctx.auto ? ' on' : ''}" data-a="tt" style="--c:#37474f">Spin</button>`
        + `<button class="bt bt-sm${ctx.tour ? ' on' : ''}" data-a="tour" style="--c:#37474f">Tour</button>`
        + `<button class="bt bt-sm${exploded ? ' on' : ''}" data-a="expl" style="--c:#ef6c00">💥 Explode</button>`
        + guideBtns
        + `<button class="bt bt-sm" data-a="walk" style="--c:#2e7d32">Walk</button>`
        + `<button class="bt bt-sm" data-a="musopen" style="--c:#00897b">🏛️ Museum</button>`
        + `<button class="bt bt-sm" data-a="rp" style="--c:#8e24aa">Replay</button>`
        + `<button class="bt bt-sm" data-a="nb" style="--c:#0277bd">Models</button>`
        + `<button class="bt bt-sm" data-a="phopen" style="--c:#6a1b9a">📷</button>`
        + sp
        + CL.map((c, i) => `<button class="sw" data-a="bc" data-i="${i}" aria-label="Body color ${i + 1}" style="background:${hx(c)}"></button>`).join('');
    } else {
      B.innerHTML = hb + `<button class="bt bt-sm" data-a="nb" style="--c:#8e24aa">Choose Model (${MODELS.length})</button>`;
    }
  }
}

export function openBuilding(a) {
  const lock = a.id === 'mega' && S.bricks < NEED && !S.unlockAll;
  panel(`
    <h3>${a.n}</h3>
    <p>${a.d}</p>
    ${lock ? `<p><span class="tag tag-lock">🔒 Locked — Collect ${NEED} bricks (${S.bricks}/${NEED})</span></p>` : ''}
    <div class="seg-row">
      <button class="bt" data-a="${lock ? 'close' : 'enter'}" data-id="${a.id}" style="--c:${hx(a.c)}">${lock ? 'Keep collecting' : 'Enter'}</button>
      <button class="bt" data-a="close" style="--c:#546e7a">Close</button>
    </div>
  `);
}

export function openPuzzlePark() {
  const df = S.df ?? 1;
  panel(`
    <h3>🧩 Puzzle Park</h3>
    <p>Pick a puzzle challenge to earn bricks &amp; trophies!</p>
    <div class="panel-grid">
      <button class="model-card" data-a="pz" data-i="0"><span class="mc-ico">📐</span><span class="mc-name">Blueprint Master</span><span class="mc-meta">${S.done.bp ? '✅ Cleared' : '8 patterns'}</span></button>
      <button class="model-card" data-a="pz" data-i="1"><span class="mc-ico">❓</span><span class="mc-name">Missing Brick</span><span class="mc-meta">${S.done.mb ? '✅ Cleared' : '5 rounds'}</span></button>
      <button class="model-card" data-a="pz" data-i="2"><span class="mc-ico">🗂️</span><span class="mc-name">Brick Sorter</span><span class="mc-meta">${S.bs ? 'Best ' + S.bs : 'Goal 100'}</span></button>
      <button class="model-card" data-a="pz" data-i="3"><span class="mc-ico">🌉</span><span class="mc-name">Bridge Builder</span><span class="mc-meta">${S.done.bb ? '✅ Cleared' : '5 bridges'}</span></button>
      <button class="model-card" data-a="pz" data-i="4"><span class="mc-ico">🔷</span><span class="mc-name">Shape Challenge</span><span class="mc-meta">${S.done.sc ? '✅ Cleared' : '6 shapes'}</span></button>
      <button class="model-card mc-crown" data-a="pz" data-i="5"><span class="mc-ico">🏗️</span><span class="mc-name">Tower Stacker</span><span class="mc-meta">${S.stkb ? 'NEW · Best ' + S.stkb : 'NEW · Goal 12'}</span></button>
    </div>
    <h4>Difficulty</h4>
    <div class="seg-row">
      <button class="bt bt-sm${df === 0 ? ' on' : ''}" data-a="dif" data-i="0" style="--c:#66bb6a">Easy</button>
      <button class="bt bt-sm${df === 1 ? ' on' : ''}" data-a="dif" data-i="1" style="--c:#ffa726">Normal</button>
      <button class="bt bt-sm${df === 2 ? ' on' : ''}" data-a="dif" data-i="2" style="--c:#ef5350">Hard</button>
    </div>
    <button class="bt" data-a="close" style="--c:#546e7a">Close</button>
  `, true);
}

export function ctUI() {
  const ct = S.ct;
  if (!ct) {
    const k = (S.ci || 0) % CQ.length;
    return `<div class="list-row"><span><b>Side Contract</b><small>${CQ[k][0]}</small></span><button class="bt bt-sm" data-a="ctk" style="--c:#fb8c00">Accept</button></div>`;
  }
  const k = ct.k;
  const pr = Math.max(0, Math.min(CQ[k][2], CQ[k][1]() - ct.b));
  return `<div class="list-row"><span><b>Side Contract</b><small>${CQ[k][0]} (${pr}/${CQ[k][2]})</small></span>${pr >= CQ[k][2] ? '<button class="bt bt-sm" data-a="ctc" style="--c:#43a047">Claim +2🧱 +4🪙</button>' : '<span class="tag">In progress</span>'}</div>`;
}

export function openShop() {
  const paintRows = SHOP_PAINTS.map((p, idx) => {
    const owned = p.cost === 0 || !!S.owned['paint_' + p.color];
    const active = (S.cp || 0xe53935) === p.color;
    return `<div class="list-row">
      <span><span style="display:inline-block;width:16px;height:16px;border-radius:4px;background:${hx(p.color)};vertical-align:middle;margin-right:6px;border:1px solid #fff5"></span><b>${p.label}</b></span>
      ${active
        ? '<span class="tag tag-ok">Equipped</span>'
        : owned
          ? `<button class="bt bt-sm" data-a="equip" data-i="${idx}" style="--c:#1e88e5">Equip</button>`
          : `<button class="bt bt-sm" data-a="buypaint" data-i="${idx}" style="--c:#f9a825">🪙 ${p.cost}</button>`}
    </div>`;
  }).join('');

  const itemRows = SHOP_ITEMS.map((it, idx) => {
    const owned = it.type === 'upgrade' && !!S.upgrades[it.id];
    return `<div class="list-row">
      <span><b>${it.label}</b><small>${it.desc}</small></span>
      ${owned
        ? '<span class="tag tag-ok">Owned</span>'
        : `<button class="bt bt-sm" data-a="buyitem" data-i="${idx}" style="--c:#8e24aa">🪙 ${it.cost}</button>`}
    </div>`;
  }).join('');

  panel(`
    <h3>🛒 Shop Sam</h3>
    <p>Your Golden Studs: <b style="color:#ffe082">🪙 ${S.studs}</b></p>
    <h4>Car Paints</h4>
    ${paintRows}
    <h4>Upgrades &amp; Packs</h4>
    ${itemRows}
    <button class="bt" data-a="close" style="--c:#546e7a">Close</button>
  `);
}

export function talk(i) {
  if (i === 4) return openShop();
  const map = { 5: 0, 0: 1, 2: 2, 1: 3, 6: 4, 3: 5 };
  const c = map[i];
  if (c === undefined) return;
  const sp = S.sp || 0;
  const s = ST[c];
  let body = '';
  let btn = '';
  if (c < sp) {
    body = i === 5 && sp >= 6 && !S.won
      ? 'All six jewels shine! Forge the <b>Brick Crown</b> in the Mega Build Workshop to finish the story!'
      : s[2];
  } else if (c > sp) {
    body = `Not yet! Please help <b>${ST[sp][0]}</b> first.`;
  } else if (s[3]()) {
    body = s[2];
    btn = `<button class="bt" data-a="chap" data-i="${c}" style="--c:#43a047">Claim Jewel ${c + 1} (+${3 + c}🧱 +${4 + c * 2}🪙)</button>`;
  } else {
    body = STL[c];
  }
  panel(`<h3>${s[0]}</h3><p>${body}</p>${btn}${c < sp ? ctUI() : ''}<button class="bt" data-a="close" style="--c:#546e7a">Close</button>`);
}

export function openJournal(tab = 'story') {
  const sp = S.sp || 0;
  const tabs = `
    <div class="tabs">
      <button class="bt bt-sm${tab === 'story' ? ' on' : ''}" data-a="jrtab" data-t="story" style="--c:#1e88e5">Story (${Math.min(sp, 6)}/6)</button>
      <button class="bt bt-sm${tab === 'ach' ? ' on' : ''}" data-a="jrtab" data-t="ach" style="--c:#f9a825">Achieve (${Object.keys(S.ac).length}/${ACH.length})</button>
      <button class="bt bt-sm${tab === 'mis' ? ' on' : ''}" data-a="jrtab" data-t="mis" style="--c:#43a047">Missions (${Object.keys(S.done).length}/${MISSIONS.length})</button>
      <button class="bt bt-sm${tab === 'daily' ? ' on' : ''}" data-a="jrtab" data-t="daily" style="--c:#ec407a">Daily</button>
      <button class="bt bt-sm${tab === 'stats' ? ' on' : ''}" data-a="jrtab" data-t="stats" style="--c:#6a1b9a">Stats</button>
    </div>`;

  let body = '';
  if (tab === 'story') {
    body = ST.map((s, c) =>
      `<div class="list-row"><span><b>${c < sp ? '✅' : c === sp ? '➡️' : '🔒'} ${s[0]}</b><small>${c <= sp ? s[1] : 'Complete the previous chapter'}</small></span><span class="tag ${c < sp ? 'tag-ok' : c === sp ? 'tag-gold' : 'tag-lock'}">Jewel ${c + 1}</span></div>`
    ).join('') + ctUI();
  } else if (tab === 'ach') {
    body = ACH.map(([, key, title, desc]) => {
      const ok = !!S.ac[key];
      return `<div class="list-row"><span><b>${ok ? '🏆' : '⬜'} ${title}</b><small>${desc}</small></span><span class="tag ${ok ? 'tag-gold' : 'tag-lock'}">${ok ? 'Earned' : 'Locked'}</span></div>`;
    }).join('');
  } else if (tab === 'daily') {
    const dayKey = new Date().toISOString().slice(0, 10);
    const pool = [
      ['Place 8 bricks in Free Build', 'placed', 8, 4],
      ['Deliver 1 taxi fare in Neon Bay', 'fares', 1, 5],
      ['Win a Grand Prix race (P1)', 'racesWon', 1, 6]
    ];
    const pickIdx = (dayKey.charCodeAt(9) + dayKey.charCodeAt(8)) % pool.length;
    const [dLabel, statKey, need, rew] = pool[pickIdx];
    const curVal = (S.stats && S.stats[statKey]) || 0;
    const base = (S.daily && S.daily.day === dayKey) ? S.daily.base : curVal;
    if (!S.daily || S.daily.day !== dayKey) { S.daily = { day: dayKey, base, claimed: 0 }; save(); }
    const prog = Math.min(need, Math.max(0, curVal - S.daily.base));
    body = `<p><b>${dayKey}</b> Daily Challenge</p>
      <div class="list-row"><span><b>${dLabel}</b><small>Progress: ${prog}/${need} · Reward: +${rew} 🧱 +${rew * 2} 🪙</small></span>
      ${S.daily.claimed ? '<span class="tag tag-ok">Claimed!</span>' : prog >= need ? `<button class="bt bt-sm" data-a="dclaim" data-i="${rew}" style="--c:#43a047">Claim!</button>` : '<span class="tag">Active</span>'}</div>`;
  } else if (tab === 'stats') {
    const st = S.stats || {};
    body = `
      <div class="list-row"><span><b>Bricks Placed (Free Build)</b></span><span class="tag tag-gold">${st.placed || 0}</span></div>
      <div class="list-row"><span><b>Grand Prix Wins (P1)</b></span><span class="tag tag-gold">${st.racesWon || 0}</span></div>
      <div class="list-row"><span><b>Fastest Lap Race</b></span><span class="tag">${S.bt ? S.bt.toFixed(1) + 's' : '—'}</span></div>
      <div class="list-row"><span><b>Taxi Fares Delivered</b></span><span class="tag tag-gold">${S.jobs || 0}</span></div>
      <div class="list-row"><span><b>Best Brick Sorter</b></span><span class="tag">${S.bs || 0}</span></div>
      <div class="list-row"><span><b>Best Tower Stacker</b></span><span class="tag">${S.stkb || 0}</span></div>
      <div class="list-row"><span><b>Museum Pedestals Filled</b></span><span class="tag tag-ok">${S.museum.filter(Boolean).length}/4</span></div>`;
  } else {
    body = MISSIONS.map(([key, name, desc]) => {
      const ok = !!S.done[key];
      return `<div class="list-row"><span><b>${ok ? '🏅' : '⬜'} ${name}</b><small>${desc}</small></span><span class="tag ${ok ? 'tag-ok' : 'tag-lock'}">${ok ? 'Done' : 'Open'}</span></div>`;
    }).join('');
  }
  panel(`<h3>📖 Journal</h3>${tabs}${body}<button class="bt" data-a="close" style="--c:#546e7a">Close</button>`);
}

export function openInventory() {
  panel(`
    <h3>🎒 Piece Inventory</h3>
    <p>Bricks collected: <b>${S.bricks}</b></p>
    ${INVT.map(t => `<div class="list-row"><span><span style="display:inline-block;width:24px;height:12px;border-radius:3px;background:${hx(t[2])};margin-right:8px;vertical-align:middle"></span><b>${t[0]}</b></span><span class="tag ${S.bricks >= t[1] ? 'tag-ok' : 'tag-lock'}">${S.bricks >= t[1] ? 'Unlocked' : 'At ' + t[1]}</span></div>`).join('')}
    <button class="bt" data-a="close" style="--c:#546e7a">Close</button>
  `);
}

export function openWorldMap() {
  panel(`
    <h3>🗺 World Map &amp; Fast Travel</h3>
    <div class="panel-grid">
      <button class="model-card" data-a="tv" data-i="0"><span class="mc-ico">🏡</span><span class="mc-name">Hub Island</span><span class="mc-meta">Central square</span></button>
      <button class="model-card" data-a="tv" data-i="6"><span class="mc-ico">🧠</span><span class="mc-name">Memory Garden</span><span class="mc-meta">Simon puzzle</span></button>
      <button class="model-card" data-a="tv" data-i="7"><span class="mc-ico">🧱</span><span class="mc-name">Free Build Yard</span><span class="mc-meta">3D sandbox</span></button>
      <button class="model-card" data-a="tv" data-i="8"><span class="mc-ico">🧩</span><span class="mc-name">Puzzle Park</span><span class="mc-meta">6 puzzles</span></button>
      <button class="model-card" data-a="tv" data-i="1"><span class="mc-ico">🏎️</span><span class="mc-name">Grand Prix</span><span class="mc-meta">3-lap race</span></button>
      <button class="model-card" data-a="tv" data-i="2"><span class="mc-ico">🌴</span><span class="mc-name">Neon Bay (Drive)</span><span class="mc-meta">Taxi &amp; studs</span></button>
      <button class="model-card" data-a="tv" data-i="3"><span class="mc-ico">🚶</span><span class="mc-name">Neon Bay (Walk)</span><span class="mc-meta">First-person</span></button>
      <button class="model-card" data-a="tv" data-i="4"><span class="mc-ico">🏭</span><span class="mc-name">Workshop</span><span class="mc-meta">${MODELS.length} Brick models</span></button>
      <button class="model-card mc-crown" data-a="ridesopen"><span class="mc-ico">🚲</span><span class="mc-name">Playable Rides</span><span class="mc-meta">Train · Ship · Plane</span></button>
      <button class="model-card mc-crown" data-a="tv" data-i="9"><span class="mc-ico">🏛️</span><span class="mc-name">Museum District</span><span class="mc-meta">${S.museum.filter(Boolean).length}/4 Pedestals</span></button>
      <button class="model-card" data-a="tv" data-i="5"><span class="mc-ico">🏆</span><span class="mc-name">Trophy Room</span><span class="mc-meta">${Object.keys(S.done).length}/${MISSIONS.length} trophies</span></button>
    </div>
    <button class="bt" data-a="close" style="--c:#546e7a">Close</button>
  `, true);
}

export function openSettings() {
  const tods = ['auto', 'day', 'sunset', 'night'];
  const wmodes = ['clear', 'golden', 'rain', 'snow'];
  panel(`
    <h3>⚙️ Settings</h3>
    <h4>Audio</h4>
    <div class="seg-row">
      <button class="bt bt-sm${S.snd ? ' on' : ''}" data-a="snd" style="--c:#43a047">${S.snd ? '🔊 SFX On' : '🔇 SFX Off'}</button>
      <button class="bt bt-sm${S.mus ? ' on' : ''}" data-a="mus" style="--c:#1e88e5">${S.mus ? '🎵 Music On' : '🎵 Music Off'}</button>
    </div>
    <h4>Time of Day</h4>
    <div class="seg-row">
      ${tods.map(m => `<button class="bt bt-sm${S.tod === m ? ' on' : ''}" data-a="tod" data-t="${m}" style="--c:#${m === 'day' ? '0288d1' : m === 'sunset' ? 'ef6c00' : m === 'night' ? '283593' : '546e7a'}">${m[0].toUpperCase() + m.slice(1)}</button>`).join('')}
    </div>
    <h4>Weather</h4>
    <div class="seg-row">
      ${wmodes.map(w => `<button class="bt bt-sm${S.weather === w ? ' on' : ''}" data-a="wth" data-t="${w}" style="--c:#${w === 'rain' ? '0277bd' : w === 'snow' ? '607d8b' : w === 'golden' ? 'f9a825' : '43a047'}">${w === 'rain' ? '🌧 Rain' : w === 'snow' ? '❄️ Snow' : w === 'golden' ? '🌅 Golden' : '☀️ Clear'}</button>`).join('')}
    </div>
    <h4>Graphics, Modes &amp; Tools</h4>
    <div class="seg-row">
      <button class="bt bt-sm" data-a="lo" style="--c:#f9a825">⚡ Quality: ${S.lo ? 'Low' : 'High'}</button>
      <button class="bt bt-sm${S.unlockAll ? ' on' : ''}" data-a="uall" style="--c:#00897b">${S.unlockAll ? '🔓 All Sets Open' : '🔒 Progression'}</button>
      <button class="bt bt-sm" data-a="avopen" style="--c:#1e88e5">🧍 Minifig</button>
      <button class="bt bt-sm" data-a="phopen" style="--c:#6a1b9a">📷 Photo Studio</button>
      <button class="bt bt-sm" data-a="help" style="--c:#0277bd">⌨️ Shortcuts</button>
    </div>
    <h4>Progress</h4>
    <div class="seg-row">
      <button class="bt bt-sm" data-a="rst" style="--c:#c62828">↺ Reset Progress</button>
      <button class="bt bt-sm" data-a="close" style="--c:#546e7a">Done</button>
    </div>
  `);
}

export function openShortcuts() {
  panel(`
    <h3>⌨️ Keyboard Shortcuts</h3>
    <div class="kbd-grid">
      <kbd>WASD / Arrows</kbd><span>Drive car or walk in Explore</span>
      <kbd>Space</kbd><span>Brake/Drift (Race) · Jump (Explore) · Drop (Stacker)</span>
      <kbd>Shift</kbd><span>Sprint in First-Person Explore</span>
      <kbd>E</kbd><span>Interact / Talk to nearby character</span>
      <kbd>F</kbd><span>Enter / Exit First-Person Explore</span>
      <kbd>P</kbd><span>Toggle mouse lock in Explore</span>
      <kbd>H</kbd><span>Car horn while driving</span>
      <kbd>R</kbd><span>Rotate piece (Free Build / Shape)</span>
      <kbd>X</kbd><span>Toggle Erase (Free Build)</span>
      <kbd>G</kbd><span>Toggle Grid (Free Build)</span>
      <kbd>Ctrl+Z / Y</kbd><span>Undo / Redo (Free Build)</span>
      <kbd>1 – 4</kbd><span>Memory bricks · Sorter baskets</span>
      <kbd>Esc</kbd><span>Close dialog</span>
      <kbd>?</kbd><span>Open this shortcuts card</span>
    </div>
    <button class="bt" data-a="close" style="--c:#546e7a">Close</button>
  `);
}

export function capturePhoto() {
  try {
    ctx.renderer.render(ctx.scene, ctx.camera);
    const dataUrl = ctx.renderer.domElement.toDataURL('image/png');
    const a = document.createElement('a');
    a.href = dataUrl;
    a.download = `brickverse-${ctx.mode}-${Date.now()}.png`;
    a.click();
    toast('📷 Snapshot saved!');
  } catch (_) {
    toast('Could not capture photo on this browser.');
  }
}

export function updateMinimap() {
  const miniCanvas = $('#mini');
  if (!miniCanvas || miniCanvas.hidden || ++miniFrame % 3 !== 0) return;
  const mc = miniCanvas.getContext('2d');
  const W = miniCanvas.width;

  const dr = ctx.mode === 'drive' ? ctx.driveState() : null;
  const fp = ctx.mode === 'fp' ? ctx.fpState() : null;
  const px = fp ? fp.x : dr ? dr.x : cam.T.x;
  const pz = fp ? fp.z : dr ? dr.z : cam.T.z;
  const heading = fp ? -fp.yaw - Math.PI / 2 : dr ? -dr.a : 0;

  mc.clearRect(0, 0, W, W);

  // Smart Zoom: Neon Bay view when north of z=-95!
  const inBay = pz < -95 && !ctx.fpW;
  if (inBay) {
    mc.fillStyle = '#1565c0';
    mc.fillRect(0, 0, W, W);
    const s = W / 138;
    const X = v => W / 2 + (v - 20) * s;
    const Z = v => W / 2 + (v + 230) * s;
    mc.fillStyle = '#f3d9a4';
    mc.fillRect(X(-40), Z(-290), 120 * s, 120 * s);
    mc.strokeStyle = '#37474f';
    mc.lineWidth = 6 * s;
    [-260, -230, -200].forEach(z => { mc.beginPath(); mc.moveTo(X(-40), Z(z)); mc.lineTo(X(80), Z(z)); mc.stroke(); });
    [-10, 20, 50].forEach(x => { mc.beginPath(); mc.moveTo(X(x), Z(-290)); mc.lineTo(X(x), Z(-170)); mc.stroke(); });
    // Neon Bay uncollected studs
    mc.fillStyle = '#00e5ff';
    ctx.BAY_SD.forEach(p => { if (p.on) mc.fillRect(X(p.x) - 1.5, Z(p.z) - 1.5, 3, 3); });
    // Taxi beacon
    const jt = ctx.bayJobTarget();
    if (jt) {
      mc.fillStyle = '#ffeb3b';
      mc.beginPath(); mc.arc(X(jt[0]), Z(jt[1]), 4.5, 0, Math.PI * 2); mc.fill();
    }
    drawArrow(mc, X(px), Z(pz), heading);
    return;
  }

  // Standard Hub + Grand Prix Circuit view
  const s = W / 132;
  const X = v => W / 2 + Math.max(-64, Math.min(64, v)) * s;
  const Z = v => W / 2 + Math.max(-64, Math.min(64, v)) * s;
  mc.fillStyle = '#1565c0';
  mc.fillRect(0, 0, W, W);
  mc.fillStyle = '#455a64';
  mc.fillRect(X(-56), Z(-56), 112 * s, 112 * s);
  mc.fillStyle = '#4caf50';
  mc.fillRect(X(-15), Z(-15), 30 * s, 30 * s);
  mc.strokeStyle = '#212121';
  mc.lineWidth = 4;
  mc.strokeRect(X(-52), Z(-52), 104 * s, 104 * s);
  // Bridge to Neon Bay indicator
  mc.fillStyle = '#ff4081';
  mc.fillRect(X(18), Z(-64), 4 * s, 10 * s);

  // Buildings
  A.forEach(a => {
    mc.fillStyle = hx(a.c);
    mc.fillRect(X(a.x) - 3, Z(a.z) - 3, 6, 6);
  });
  // Active studs
  mc.fillStyle = '#ffd54f';
  ctx.SD.forEach(p => { if (p.on) mc.fillRect(X(p.x) - 1, Z(p.z) - 1, 2, 2); });
  // Rivals
  if (dr && dr.raceMode === 'race') {
    mc.fillStyle = '#ff1744';
    ctx.RV.forEach(r => { mc.beginPath(); mc.arc(X(r.g.position.x), Z(r.g.position.z), 3, 0, Math.PI * 2); mc.fill(); });
  }
  // Story waypoint
  const wp = ctx.wp();
  if (wp) {
    mc.fillStyle = '#ffea00';
    mc.fillRect(X(wp[0]) - 3.5, Z(wp[1]) - 3.5, 7, 7);
  }
  drawArrow(mc, X(px), Z(pz), heading);
}

function drawArrow(mc, x, y, rot) {
  mc.save();
  mc.translate(x, y);
  mc.rotate(rot);
  mc.fillStyle = '#ffffff';
  mc.strokeStyle = '#0d1b3d';
  mc.lineWidth = 1.5;
  mc.beginPath();
  mc.moveTo(5, 0);
  mc.lineTo(-4, -3.5);
  mc.lineTo(-2, 0);
  mc.lineTo(-4, 3.5);
  mc.closePath();
  mc.fill();
  mc.stroke();
  mc.restore();
}
