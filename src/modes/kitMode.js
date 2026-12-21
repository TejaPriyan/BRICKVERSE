import * as THREE from 'three';
import { RED, S, ctx, save } from '../state.js';
import { brick, disposeGroup } from '../bricks.js';
import { sfxFanfare, sfxSnap } from '../audio.js';
import { burst, fireworks } from '../effects.js';
import { FN, layFreeBuild, snapUndo } from './freebuild.js';

const B = (x, z, w, d, c, y, k = null, h = 1.2) => ({ x, z, w, d, ow: w, od: d, r: 0, c, k, y, h });

export const KITS = [
  {
    id: 'mini_eiffel', name: 'Mini Eiffel Tower', icon: '🗼',
    bricks: [
      // 4 stone base legs
      B(4, 4, 2, 2, 0x90a4ae, 0), B(10, 4, 2, 2, 0x90a4ae, 0),
      B(4, 10, 2, 2, 0x90a4ae, 0), B(10, 10, 2, 2, 0x90a4ae, 0),
      // Iron legs tapering inward
      B(5, 5, 2, 2, 0x8d6e63, 1.2), B(9, 5, 2, 2, 0x8d6e63, 1.2),
      B(5, 9, 2, 2, 0x8d6e63, 1.2), B(9, 9, 2, 2, 0x8d6e63, 1.2),
      // 1st deck platform
      B(5, 5, 4, 2, 0x795548, 2.4, 'plate', 0.4), B(5, 7, 4, 2, 0x795548, 2.4, 'plate', 0.4),
      B(9, 5, 2, 4, 0x795548, 2.4, 'plate', 0.4), B(5, 9, 6, 2, 0x795548, 2.4, 'plate', 0.4),
      // Mid shaft
      B(6, 6, 4, 4, 0x8d6e63, 2.8), B(7, 7, 2, 2, 0xa1887f, 4.0),
      B(7, 7, 2, 2, 0x8d6e63, 5.2), B(7, 7, 2, 2, 0x81d4fa, 6.4, 'glass'),
      // Spire & beacon
      B(7, 7, 2, 2, 0xcfd8dc, 7.6, 'cone', 2.2),
      B(7, 7, 1, 1, 0xff1744, 9.8, 'round', 0.8)
    ]
  },
  {
    id: 'mini_taj', name: 'Mini Taj Mahal', icon: '🕌',
    bricks: [
      // White marble plinth
      B(3, 3, 4, 4, 0xf5f5f5, 0, 'plate', 0.4), B(7, 3, 4, 4, 0xf5f5f5, 0, 'plate', 0.4),
      B(3, 7, 4, 4, 0xf5f5f5, 0, 'plate', 0.4), B(7, 7, 4, 4, 0xf5f5f5, 0, 'plate', 0.4),
      // Pool reflection tile
      B(6, 11, 2, 4, 0x26c6da, 0, 'glass', 0.4),
      // 4 Minarets
      B(3, 3, 1, 1, 0xf5f5f5, 0.4, 'round', 3.6), B(10, 3, 1, 1, 0xf5f5f5, 0.4, 'round', 3.6),
      B(3, 10, 1, 1, 0xf5f5f5, 0.4, 'round', 3.6), B(10, 10, 1, 1, 0xf5f5f5, 0.4, 'round', 3.6),
      // Mausoleum walls + arch entrance
      B(5, 5, 4, 2, 0xf5f5f5, 0.4), B(5, 7, 4, 2, 0xeee8d5, 0.4, 'arch'),
      B(5, 5, 4, 4, 0xf5f5f5, 1.6),
      // Central onion dome + gold finial
      B(5, 5, 4, 4, 0xf5f5f5, 2.8, 'dome', 2.4),
      B(7, 7, 1, 1, 0xffc107, 5.2, 'cone', 1.5)
    ]
  },
  {
    id: 'mini_man', name: 'Mini Brick Man', icon: '🧍',
    bricks: [
      // Boots & legs
      B(5, 7, 2, 2, 0x37474f, 0), B(8, 7, 2, 2, 0x37474f, 0),
      B(5, 7, 2, 2, 0x37474f, 1.2), B(8, 7, 2, 2, 0x37474f, 1.2),
      // Belt & blue jacket torso
      B(5, 7, 5, 2, 0x6d4c41, 2.4, 'plate', 0.4),
      B(5, 7, 5, 2, 0x1e88e5, 2.8), B(5, 7, 5, 2, 0x1e88e5, 4.0),
      // Arms + hands
      B(3, 7, 2, 2, 0x1e88e5, 4.0), B(10, 7, 2, 2, 0x1e88e5, 4.0),
      B(3, 7, 1, 1, 0xfdd835, 2.8, 'round', 1.0), B(10, 7, 1, 1, 0xfdd835, 2.8, 'round', 1.0),
      // Yellow cylindrical head & red cap!
      B(6, 6, 3, 3, 0xfdd835, 5.2, 'round', 2.2),
      B(6, 6, 3, 3, RED, 7.4, 'dome', 1.2),
      B(6, 9, 3, 1, 0xc62828, 7.4, 'tile', 0.4)
    ]
  },
  {
    id: 'mini_house', name: 'Cozy Cottage Kit', icon: '🏠',
    bricks: [
      B(4, 4, 4, 2, 0xffffff, 0), B(8, 4, 4, 2, 0xffffff, 0),
      B(4, 6, 2, 4, 0xffffff, 0), B(10, 6, 2, 4, 0xffffff, 0),
      B(6, 10, 4, 2, 0x8d6e63, 0, 'arch'),
      B(4, 4, 4, 2, 0xffffff, 1.2), B(8, 4, 4, 2, 0x81d4fa, 1.2, 'glass'),
      B(4, 6, 2, 4, 0x81d4fa, 1.2, 'glass'), B(10, 6, 2, 4, 0xffffff, 1.2),
      B(4, 4, 4, 4, RED, 2.4), B(8, 4, 4, 4, RED, 2.4),
      B(4, 8, 4, 4, RED, 2.4), B(8, 8, 4, 4, RED, 2.4),
      B(6, 6, 4, 4, 0xc62828, 3.6, 'cone', 2.0),
      B(1, 10, 2, 2, 0x43a047, 0, 'tree', 3.6),
      B(12, 11, 1, 1, 0xfdd835, 0, 'lamp', 3.0)
    ]
  },
  {
    id: 'mini_castle', name: 'Castle Keep Kit', icon: '🏰',
    bricks: [
      B(3, 3, 2, 2, 0x90a4ae, 0, 'round'), B(11, 3, 2, 2, 0x90a4ae, 0, 'round'),
      B(3, 11, 2, 2, 0x90a4ae, 0, 'round'), B(11, 11, 2, 2, 0x90a4ae, 0, 'round'),
      B(6, 11, 4, 2, 0x90a4ae, 0, 'arch'),
      B(5, 3, 6, 2, 0xb0bec5, 0), B(3, 5, 2, 6, 0xb0bec5, 0), B(11, 5, 2, 6, 0xb0bec5, 0),
      B(3, 3, 2, 2, RED, 1.2, 'cone', 1.8), B(11, 3, 2, 2, RED, 1.2, 'cone', 1.8),
      B(3, 11, 2, 2, RED, 1.2, 'cone', 1.8), B(11, 11, 2, 2, RED, 1.2, 'cone', 1.8),
      B(6, 6, 4, 4, 0xffffff, 0), B(6, 6, 4, 4, 0x1e88e5, 1.2),
      B(7, 7, 2, 2, 0xfdd835, 2.4, 'cone', 1.8)
    ]
  },
  {
    id: 'mini_rocket', name: 'Launch Rocket Kit', icon: '🚀',
    bricks: [
      B(6, 6, 2, 2, 0x90a4ae, 0, 'round'), B(8, 6, 2, 2, 0x90a4ae, 0, 'round'),
      B(6, 8, 2, 2, 0x90a4ae, 0, 'round'), B(8, 8, 2, 2, 0x90a4ae, 0, 'round'),
      B(7, 7, 2, 2, 0xffffff, 1.2, 'round'), B(7, 7, 2, 2, 0xffffff, 2.4, 'round'),
      B(7, 7, 2, 2, 0x81d4fa, 3.6, 'glass'), B(7, 7, 2, 2, RED, 4.8, 'round'),
      B(7, 7, 2, 2, 0xfdd835, 6.0, 'cone', 2.4)
    ]
  }
];

let kitGroup = null;
export const kitState = { active: null, idx: 0, slotMeshes: [] };

export function initKitGroup(scene) {
  kitGroup = new THREE.Group();
  scene.add(kitGroup);
}

export function stopKitMode() {
  kitState.active = null;
  kitState.idx = 0;
  kitState.slotMeshes = [];
  if (kitGroup) disposeGroup(kitGroup);
}

export function startKit(kitId) {
  const kit = KITS.find(k => k.id === kitId);
  if (!kit) return;
  stopKitMode();
  snapUndo();
  S.free = [];
  layFreeBuild();
  kitState.active = kit;
  kitState.idx = 0;
  ctx.closePanel();
  showCurrentSlot();
  ctx.say(`Kit Booklet: ${kit.name}! Click the glowing brick slot (or press N) to snap each piece in!`, 6000);
  ctx.bar();
}

function showCurrentSlot() {
  if (!kitGroup) return;
  disposeGroup(kitGroup);
  kitState.slotMeshes = [];
  const kit = kitState.active;
  if (!kit || kitState.idx >= kit.bricks.length) return;
  const b = kit.bricks[kitState.idx];
  const g = brick(b.ow || b.w, b.od || b.d, 0x00e5ff, b.h || 1.2, true, b.k);
  g.traverse(o => {
    if (o.isMesh) {
      o.material = new THREE.MeshBasicMaterial({ color: 0x00e5ff, transparent: true, opacity: 0.45, wireframe: false, depthWrite: false });
      o.userData.kitSlot = true;
    }
  });
  g.position.set(70 - FN / 2 + b.x + b.w / 2, b.y || 0, -FN / 2 + b.z + b.d / 2);
  kitGroup.add(g);
  kitState.slotMeshes.push(g);
}

export function snapNextKitBrick() {
  const kit = kitState.active;
  if (!kit || kitState.idx >= kit.bricks.length) return false;
  const b = kit.bricks[kitState.idx];
  S.free.push({ ...b });
  S.stats.placed = (S.stats.placed || 0) + 1;
  layFreeBuild();
  sfxSnap();
  burst(70 - FN / 2 + b.x + b.w / 2, (b.y || 0) + (b.h || 1.2), -FN / 2 + b.z + b.d / 2, b.c, 10, 5, 4);
  kitState.idx++;
  if (kitState.idx >= kit.bricks.length) {
    const first = !S.kitsDone[kit.id];
    S.kitsDone[kit.id] = 1;
    S.bricks += first ? 4 : 1;
    S.studs += first ? 6 : 2;
    S.score += first ? 150 : 50;
    save();
    ctx.hud();
    sfxFanfare();
    fireworks(70, 5, 0, 2);
    ctx.toast(`📖 Kit Complete: ${kit.name}! +${first ? 4 : 1} 🧱 +${first ? 6 : 2} 🪙`);
    ctx.say(`Amazing! You built ${kit.name} brick-by-brick! Keep editing in Free Build or pick another kit.`, 6000);
    stopKitMode();
  } else {
    showCurrentSlot();
  }
  ctx.bar();
  return true;
}

export function pickKitSlot(rc) {
  if (!kitState.active || !kitState.slotMeshes.length) return false;
  const h = rc.intersectObjects(kitState.slotMeshes, true)[0];
  if (h) return snapNextKitBrick();
  return false;
}

export function openKitPicker() {
  const cards = KITS.map(k =>
    `<button class="model-card${S.kitsDone[k.id] ? ' mc-crown' : ''}" data-a="kitgo" data-b="${k.id}"><span class="mc-ico">${k.icon}</span><span class="mc-name">${k.name}</span><span class="mc-meta">${k.bricks.length} steps ${S.kitsDone[k.id] ? '· ✅' : ''}</span></button>`
  ).join('');
  ctx.panel(`
    <h3>📖 Instruction Booklet Kits</h3>
    <p>Build iconic mini sets step-by-step by snapping bricks into glowing ghost slots!</p>
    <div class="panel-grid">${cards}</div>
    <button class="bt" data-a="close" style="--c:#546e7a">Close</button>
  `, true);
}
