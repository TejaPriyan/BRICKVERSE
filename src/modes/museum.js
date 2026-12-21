import * as THREE from 'three';
import { S, ctx, save } from '../state.js';
import { at, bx, disposeGroup, label, plate } from '../bricks.js';
import { sfxFanfare } from '../audio.js';
import { KN, buildMegaGroup } from './mega.js';

const MX = 185;
const MZ = 120;
const SLOT_OFFS = [
  [-24, -22], [24, -22],
  [-24, 22], [24, 22]
];

let museumGroup = null;
const slotContainers = [];

export function buildMuseumStage(scene) {
  plate(84, 78, 0x37474f, MX, 0, MZ, scene);
  // Decorative golden promenade walkways
  bx(76, 0.14, 7, 0xcfd8dc, MX, 0.08, MZ, scene);
  bx(7, 0.14, 70, 0xcfd8dc, MX, 0.08, MZ, scene);
  at(label('🏛️ BRICK MUSEUM DISTRICT', 'rgba(13,27,61,0.92)', '#fdd835', 14, 2.3), MX, 12, MZ, scene);

  museumGroup = new THREE.Group();
  scene.add(museumGroup);

  SLOT_OFFS.forEach(([ox, oz], idx) => {
    const px = MX + ox;
    const pz = MZ + oz;
    bx(28, 1.2, 28, 0x455a64, px, 0.6, pz, scene);
    bx(29, 0.35, 29, 0xfdd835, px, 1.25, pz, scene);
    const holder = new THREE.Group();
    holder.position.set(px, 1.45, pz);
    museumGroup.add(holder);
    slotContainers.push({ holder, px, pz, idx, currentId: null });
  });

  refreshMuseum();
}

export function refreshMuseum() {
  if (!slotContainers.length) return;
  slotContainers.forEach(slot => {
    const id = S.museum[slot.idx] || null;
    if (id === slot.currentId) return;
    disposeGroup(slot.holder);
    slot.currentId = id;
    if (!id) {
      at(label(`Slot ${slot.idx + 1} · Empty`, 'rgba(13,27,61,0.8)', '#90a4ae', 8, 1.4), 0, 5.2, 0, slot.holder);
      return;
    }
    const model = buildMegaGroup(id, id === 'grand' || id === 'tower' ? 0.36 : 0.45);
    slot.holder.add(model);
    at(label(KN[id] || id, 'rgba(13,27,61,0.9)', '#fdd835', 9.2, 1.5), 0, 24, 0, slot.holder);
  });
}

export function placeInMuseum(slotIdx, modelId) {
  if (modelId === 'metro') {
    ctx.toast('The 100k-brick Metropolis is too colossal for a pedestal — try any other set!');
    return;
  }
  S.museum[slotIdx] = modelId;
  save();
  refreshMuseum();
  sfxFanfare();
  ctx.toast(`🏛️ Placed ${KN[modelId] || modelId} in Museum Slot ${slotIdx + 1}!`);
}

export function openMuseumPlaceModal(modelId) {
  const rows = [0, 1, 2, 3].map(i => {
    const cur = S.museum[i] ? KN[S.museum[i]] || S.museum[i] : 'Empty';
    return `<div class="list-row"><span><b>Pedestal ${i + 1}</b><small>Currently: ${cur}</small></span><button class="bt bt-sm" data-a="musset" data-i="${i}" data-b="${modelId}" style="--c:#43a047">Place here</button></div>`;
  }).join('');
  ctx.panel(`
    <h3>🏛️ Display in Museum District</h3>
    <p>Choose a showcase pedestal for <b>${KN[modelId] || modelId}</b>:</p>
    ${rows}
    <div class="seg-row">
      <button class="bt bt-sm" data-a="tv" data-i="9" style="--c:#0277bd">Visit Museum</button>
      <button class="bt bt-sm" data-a="close" style="--c:#546e7a">Cancel</button>
    </div>
  `);
}

export function enterMuseum() {
  refreshMuseum();
  ctx.setMsg(`Museum District · ${S.museum.filter(Boolean).length}/4 Pedestals filled`);
  ctx.say('Welcome to your personal Museum District! Place any Workshop model here via the "Museum" button.', 6000);
}

export function updateMuseum(t) {
  if (ctx.mode !== 'museum') return;
  slotContainers.forEach((s, i) => {
    if (s.currentId) s.holder.rotation.y = t * 0.25 + i * 0.8;
  });
}

export const MUSEUM_STAGE = [MX, 10, MZ, 82];
