import * as THREE from 'three';
import { MISSIONS, S, ctx } from '../state.js';
import { at, brick, bx, disposeGroup, label, mat, plate } from '../bricks.js';

let RG = null;
const spinTrophies = [];
let crownDisp = null;
let avatarDisp = null;

export function buildTrophyStage(scene) {
  plate(18, 16, 0x5d4037, -70, 0, 70, scene);
  // Checkered marble floor
  for (let i = 0; i < 6; i++) {
    for (let j = 0; j < 4; j++) {
      bx(2.6, 0.08, 2.6, (i + j) % 2 ? 0xeceff1 : 0xcfd8dc, -76.5 + i * 2.6, 0.04, 67 + j * 2.6, scene);
    }
  }
  // Red velvet carpet
  bx(14, 0.1, 3.2, 0xc62828, -70, 0.09, 71.5, scene);
  // Back & side grand walls
  bx(18, 7.5, 0.6, 0xffcc80, -70, 3.75, 62.25, scene);
  bx(0.6, 7.5, 16, 0xffe0b2, -78.75, 3.75, 70, scene);
  bx(0.6, 7.5, 16, 0xffe0b2, -61.25, 3.75, 70, scene);
  // Crown molding trim
  bx(18.6, 0.5, 1.0, 0x6d4c41, -70, 7.6, 62.4, scene);
  // Two-tier display shelves for all 10 trophies!
  bx(15.5, 0.4, 2.0, 0x4e342e, -70, 2.0, 63.6, scene);
  bx(15.5, 0.4, 2.0, 0x4e342e, -70, 4.4, 63.6, scene);

  RG = new THREE.Group();
  scene.add(RG);
}

export function enterTrophyRoom() {
  disposeGroup(RG);
  spinTrophies.length = 0;
  crownDisp = null;

  let earned = 0;
  MISSIONS.forEach(([key, name], i) => {
    const done = !!S.done[key];
    if (done) earned++;
    const row = i < 5 ? 0 : 1;
    const col = i % 5;
    const x = -75.6 + col * 2.8;
    const y = row === 0 ? 2.2 : 4.6;
    const z = 63.6;

    const c = done ? 0xfdd835 : 0x78909c;
    const ped = new THREE.Group();
    // Base pedestal
    at(brick(1.6, 1.2, 0x263238, 0.4, true), 0, 0, 0, ped);
    const cup = new THREE.Group();
    at(brick(1.2, 0.8, c, 0.45, true), 0, 0, 0, cup);
    at(brick(0.6, 0.6, c, 0.75, true), 0, 0.45, 0, cup);
    at(brick(1.3, 0.9, c, 0.55, false), 0, 1.2, 0, cup);
    if (done) {
      cup.traverse(o => {
        if (o.isMesh) {
          o.material = new THREE.MeshStandardMaterial({
            color: 0xffd54f,
            emissive: 0xffa000,
            emissiveIntensity: 0.4,
            metalness: 0.75,
            roughness: 0.18
          });
        }
      });
      spinTrophies.push(cup);
    }
    cup.position.y = 0.4;
    ped.add(cup);
    ped.position.set(x, y, z);
    RG.add(ped);
  });

  // Brick Crown center pedestal
  bx(3.2, 1.4, 3.2, 0x37474f, -70, 0.7, 71.5, RG);
  bx(2.6, 0.2, 2.6, 0xfdd835, -70, 1.45, 71.5, RG);

  // Live Custom Player Avatar Pedestal on the right side!
  bx(2.6, 0.8, 2.6, 0x455a64, -64.5, 0.4, 67.5, RG);
  avatarDisp = new THREE.Group();
  const av = S.avatar || { skin: 0xfdd835, shirt: 0x1e88e5, pants: 0x37474f, hat: 0xe53935 };
  bx(0.5, 0.8, 0.55, av.pants, -0.32, 0.4, 0, avatarDisp);
  bx(0.5, 0.8, 0.55, av.pants, 0.32, 0.4, 0, avatarDisp);
  bx(1.3, 1.2, 0.8, av.shirt, 0, 1.4, 0, avatarDisp);
  bx(0.35, 1.0, 0.4, av.shirt, -0.84, 1.4, 0, avatarDisp);
  bx(0.35, 1.0, 0.4, av.shirt, 0.84, 1.4, 0, avatarDisp);
  const hd = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.55, 0.95, 14), mat(av.skin));
  hd.position.y = 2.45;
  avatarDisp.add(hd);
  const hat = new THREE.Mesh(new THREE.CylinderGeometry(0.62, 0.62, 0.35, 14), mat(av.hat));
  hat.position.y = 3.05;
  avatarDisp.add(hat);
  avatarDisp.position.set(-64.5, 0.8, 67.5);
  RG.add(avatarDisp);
  at(label('Your Minifig', 'rgba(13,27,61,0.85)', '#4fc3f7', 3.8, 0.72), -64.5, 4.6, 67.5, RG);
  if (S.won) {
    crownDisp = new THREE.Group();
    const cr = new THREE.Mesh(
      new THREE.TorusGeometry(0.9, 0.25, 10, 20),
      new THREE.MeshStandardMaterial({ color: 0xffca28, emissive: 0xff8f00, emissiveIntensity: 0.55, metalness: 0.85, roughness: 0.15 })
    );
    cr.rotation.x = Math.PI / 2;
    crownDisp.add(cr);
    [0xe53935, 0x1e88e5, 0x43a047, 0xab47bc, 0x00e5ff, 0xff7043].forEach((jc, i) => {
      const a = (i / 6) * Math.PI * 2;
      const gem = new THREE.Mesh(new THREE.OctahedronGeometry(0.28), new THREE.MeshStandardMaterial({ color: jc, emissive: jc, emissiveIntensity: 0.6 }));
      gem.position.set(Math.cos(a) * 0.9, 0.42, Math.sin(a) * 0.9);
      crownDisp.add(gem);
    });
    crownDisp.position.set(-70, 2.8, 71.5);
    RG.add(crownDisp);
    at(label('👑 BRICK CROWN', 'rgba(13,27,61,0.9)', '#fdd835', 5.2, 1.0), -70, 4.4, 71.5, RG);
  } else {
    at(label('Crown: ' + (S.sp || 0) + '/6 Jewels', 'rgba(13,27,61,0.85)', '#90a4ae', 5.2, 0.95), -70, 3.0, 71.5, RG);
  }

  // Cozy sofa & trophy table
  at(brick(6, 2, 0x1e88e5), -75, 0, 74.5, RG);
  at(brick(6, 1, 0x1565c0, 2.4), -75, 0, 75.7, RG);
  at(brick(3, 3, 0x6d4c41, 0.9), -64.5, 0, 72, RG);
  const lamp = new THREE.Mesh(new THREE.SphereGeometry(0.55, 12, 10), mat(0xfff59d));
  lamp.position.set(-64.5, 1.5, 72);
  RG.add(lamp);

  ctx.setMsg(`Trophies ${earned}/${MISSIONS.length} · Achievements ${Object.keys(S.ac || {}).length}/8`);
  ctx.say(earned ? `You have earned ${earned}/${MISSIONS.length} gleaming trophies!` : 'Complete missions to light up trophies gold!', 5000);
}

export function updateTrophyRoom(t) {
  if (ctx.mode !== 'room') return;
  spinTrophies.forEach((cup, i) => {
    cup.rotation.y = t * 1.4 + i * 0.6;
  });
  if (crownDisp) {
    crownDisp.rotation.y = t * 1.1;
    crownDisp.position.y = 2.8 + Math.sin(t * 2.5) * 0.2;
  }
  if (avatarDisp) {
    avatarDisp.rotation.y = t * 0.9;
  }
}
