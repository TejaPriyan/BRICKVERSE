import * as THREE from 'three';
import { CL } from '../../state.js';
import { at, box, brick, bx, label, plate } from '../../bricks.js';

export const BX = 70;
export const BZ = 70;
export const STK_X = -70;
export const STK_Z = -70;

export const pz = {
  bpTok: 0,
  sortBelt: null,
  SBK: [],
  SBK_GLOW: [],
  TL: [],
  PV: [],
  BG: null,
  SHG: null,
  mk: null,
  hoverTile: null,
  BBG: null,
  bbGuide: null,
  BBT: [],
  bbCar: null,
  STK_G: null,
  STK_FALL: null
};

export function buildPuzzleStages(scene) {
  // Brick Sorter Island (0, 0, 70)
  plate(26, 12, 0x455a64, 0, 0, 70, scene);
  const bc = document.createElement('canvas');
  bc.width = 128; bc.height = 64;
  const bg = bc.getContext('2d');
  bg.fillStyle = '#263238'; bg.fillRect(0, 0, 128, 64);
  bg.fillStyle = '#546e7a';
  for (let i = 0; i < 128; i += 32) {
    bg.beginPath();
    bg.moveTo(i, 6); bg.lineTo(i + 14, 32); bg.lineTo(i, 58);
    bg.lineTo(i + 10, 58); bg.lineTo(i + 24, 32); bg.lineTo(i + 10, 6);
    bg.closePath();
    bg.fill();
  }
  const btex = new THREE.CanvasTexture(bc);
  btex.wrapS = THREE.RepeatWrapping;
  btex.repeat.set(8, 1);
  pz.sortBelt = new THREE.Mesh(box(24, 0.3, 3.2), new THREE.MeshStandardMaterial({ map: btex, roughness: 0.7 }));
  pz.sortBelt.position.set(0, 0.15, 69);
  pz.sortBelt.receiveShadow = true;
  scene.add(pz.sortBelt);

  ['1 · RED', '2 · BLUE', '3 · YELLOW'].forEach((lbl, i) => {
    const g = new THREE.Group();
    bx(4.4, 0.3, 3.2, CL[i], 0, 0.15, 0, g);
    bx(4.4, 1.3, 0.3, CL[i], 0, 0.8, -1.45, g);
    bx(4.4, 1.3, 0.3, CL[i], 0, 0.8, 1.45, g);
    bx(0.3, 1.3, 3.2, CL[i], -2.05, 0.8, 0, g);
    bx(0.3, 1.3, 3.2, CL[i], 2.05, 0.8, 0, g);
    at(label(lbl, 'rgba(13,27,61,0.88)', '#' + CL[i].toString(16).padStart(6, '0'), 4.6, 0.9), 0, 2.5, 0, g);
    const glow = new THREE.Mesh(box(4.6, 0.18, 3.4), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0 }));
    glow.position.y = 1.5;
    g.add(glow);
    pz.SBK_GLOW.push(glow);
    g.userData.k = i;
    pz.SBK.push(at(g, (i - 1) * 7, 0, 74, scene));
  });

  // Blueprint / Missing Brick / Shape Island (70, 0, 70)
  plate(14, 14, 0x37474f, BX, 0, BZ, scene);
  pz.BG = new THREE.Group();
  pz.SHG = new THREE.Group();
  scene.add(pz.BG, pz.SHG);
  for (let n = 0; n < 36; n++) {
    const i = n % 6, j = (n / 6) | 0;
    const m = bx(1.9, 0.12, 1.9, (i + j) % 2 ? 0x546e7a : 0x607d8b, BX - 5 + 2 * i, 0.1, BZ - 5 + 2 * j, scene);
    m.userData.c = n;
    pz.TL.push(m);
    const v = new THREE.Mesh(box(0.95, 0.95, 0.35), new THREE.MeshStandardMaterial({ transparent: true, opacity: 0.9 }));
    v.position.set(BX - 2.5 + i, 9 - j, BZ - 8);
    v.visible = false;
    scene.add(v);
    pz.PV.push(v);
  }
  const mk = bx(1.95, 0.45, 1.95, 0xffffff, BX, 0.3, BZ, scene);
  mk.material = mk.material.clone();
  mk.material.transparent = true;
  mk.material.opacity = 0.55;
  mk.material.emissive.setHex(0xffffff);
  mk.visible = false;
  pz.mk = mk;

  pz.hoverTile = new THREE.Mesh(box(1.92, 0.18, 1.92), new THREE.MeshBasicMaterial({ color: 0xfdd835, transparent: true, opacity: 0.45 }));
  pz.hoverTile.visible = false;
  scene.add(pz.hoverTile);

  // Bridge Builder Island (70, 0, -70)
  pz.BBG = new THREE.Group();
  pz.bbGuide = new THREE.Group();
  scene.add(pz.BBG, pz.bbGuide);
  pz.bbCar = new THREE.Group();
  at(brick(4, 2, 0xe53935, 1), 0, 0.6, 0, pz.bbCar);
  at(brick(2, 2, 0xffffff, 1), -0.5, 1.6, 0, pz.bbCar);
  pz.bbCar.visible = false;
  scene.add(pz.bbCar);

  // Tower Stacker Island (-70, 0, -70)
  plate(14, 14, 0x263238, STK_X, 0, STK_Z, scene);
  pz.STK_G = new THREE.Group();
  pz.STK_FALL = new THREE.Group();
  scene.add(pz.STK_G, pz.STK_FALL);
}
