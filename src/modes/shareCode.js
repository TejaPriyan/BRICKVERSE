import { S, ctx } from '../state.js';
import { sfxError } from '../audio.js';
import { layFreeBuild, snapUndo } from './freebuild.js';

// Compact lossless build codec -> URL-safe base64 (#build=...)
export function encodeBuildCode(bricks = S.free) {
  const compact = bricks.map(b => [
    b.x, b.z, b.w, b.d,
    b.ow || b.w, b.od || b.d,
    b.r || 0, b.c,
    b.k || '',
    typeof b.y === 'number' ? Math.round(b.y * 100) / 100 : -1,
    typeof b.h === 'number' ? Math.round(b.h * 100) / 100 : -1
  ]);
  const json = JSON.stringify(compact);
  const bytes = new TextEncoder().encode(json);
  let bin = '';
  for (let i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]);
  return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

export function decodeBuildCode(code) {
  const clean = code.trim().replace(/^.*#build=/, '').replace(/-/g, '+').replace(/_/g, '/');
  const padded = clean + '==='.slice((clean.length + 3) % 4);
  const bin = atob(padded);
  const bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
  const arr = JSON.parse(new TextDecoder().decode(bytes));
  if (!Array.isArray(arr)) throw new Error('Invalid code');
  return arr.filter(t => Array.isArray(t) && t.length >= 8).map(t => {
    const obj = { x: +t[0], z: +t[1], w: +t[2], d: +t[3], ow: +t[4], od: +t[5], r: +t[6], c: +t[7] };
    if (t[8]) obj.k = String(t[8]);
    if (t[9] !== undefined && t[9] >= 0) obj.y = +t[9];
    if (t[10] !== undefined && t[10] >= 0) obj.h = +t[10];
    return obj;
  });
}

export function getShareUrl() {
  const code = encodeBuildCode(S.free);
  return `${location.origin}${location.pathname}#build=${code}`;
}

export function openShareModal() {
  const code = S.free.length ? encodeBuildCode(S.free) : '';
  const url = code ? getShareUrl() : '';
  ctx.panel(`
    <h3>🔗 Share Your Build</h3>
    <p>${S.free.length ? `Your ${S.free.length}-brick creation is packed into a shareable link:` : 'Place some bricks in Free Build first, or paste a friend’s code below!'}</p>
    ${url ? `<textarea id="share-out" readonly style="width:100%;height:68px;border-radius:8px;padding:8px;background:#0d1b3d;color:#ffe082;border:1px solid #546e7a;font:12px monospace">${url}</textarea>
      <div class="seg-row"><button class="bt bt-sm" data-a="shcopy" style="--c:#43a047">📋 Copy Share Link</button></div>` : ''}
    <h4>Load a Friend's Build Code / Link</h4>
    <textarea id="share-in" placeholder="Paste #build=... link or code here" style="width:100%;height:54px;border-radius:8px;padding:8px;background:#0d1b3d;color:#fff;border:1px solid #546e7a;font:12px monospace"></textarea>
    <div class="seg-row">
      <button class="bt bt-sm" data-a="shload" style="--c:#0277bd">📥 Load Build</button>
      <button class="bt bt-sm" data-a="close" style="--c:#546e7a">Close</button>
    </div>
  `);
}

export function copyShareLink() {
  const out = document.querySelector('#share-out');
  if (!out) return;
  const text = out.value;
  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(text).then(() => ctx.toast('📋 Share link copied!')).catch(() => {
      out.select();
      ctx.toast('Select & copy the link above!');
    });
  } else {
    out.select();
    ctx.toast('Select & copy the link above!');
  }
}

export function loadShareFromInput() {
  const inp = document.querySelector('#share-in');
  if (!inp || !inp.value.trim()) return ctx.toast('Paste a build code first!');
  try {
    const bricks = decodeBuildCode(inp.value);
    if (!bricks.length) throw new Error('Empty');
    snapUndo();
    S.free = bricks;
    layFreeBuild();
    ctx.closePanel();
    ctx.bar();
    ctx.toast(`📥 Loaded shared build (${bricks.length} bricks)!`);
  } catch (_) {
    sfxError();
    ctx.toast('Invalid build code!');
  }
}

export function checkUrlBuildHash() {
  if (typeof location === 'undefined' || !location.hash.includes('#build=')) return false;
  try {
    const bricks = decodeBuildCode(location.hash);
    if (!bricks.length) return false;
    S.free = bricks;
    history.replaceState(null, '', location.pathname);
    return bricks.length;
  } catch (_) {
    return false;
  }
}
