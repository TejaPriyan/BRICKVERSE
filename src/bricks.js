import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';

const G = {};
const RG = {};
const M = {};
const WG = {};
const SG2 = {};

// Subtle procedural toy-brick plastic bump/roughness texture for tactile ABS feel
function createBrickBump() {
  const c = document.createElement('canvas');
  c.width = 128;
  c.height = 128;
  const g = c.getContext('2d');
  g.fillStyle = '#c8c8c8';
  g.fillRect(0, 0, 128, 128);
  // Subtle recessed border seam on each face so stacked bricks clearly read as toy pieces
  g.strokeStyle = '#707070';
  g.lineWidth = 5;
  g.strokeRect(2.5, 2.5, 123, 123);
  g.strokeStyle = '#f2f2f2';
  g.lineWidth = 2;
  g.strokeRect(7, 7, 114, 114);
  const tex = new THREE.CanvasTexture(c);
  tex.needsUpdate = true;
  return tex;
}

const BRICK_BUMP = createBrickBump();
export const studGeo = new THREE.CylinderGeometry(0.3, 0.3, 0.2, 12);

export function mat(c, opts = null) {
  if (!opts && M[c]) return M[c];
  const m = new THREE.MeshStandardMaterial({
    color: c,
    roughness: 0.28,
    metalness: 0.06,
    bumpMap: BRICK_BUMP,
    bumpScale: 0.015,
    ...(opts || {})
  });
  if (!opts) M[c] = m;
  return m;
}

export function glassMat(c = 0x81d4fa) {
  const key = 'glass_' + c;
  if (M[key]) return M[key];
  M[key] = new THREE.MeshStandardMaterial({
    color: c,
    roughness: 0.08,
    metalness: 0.14,
    transparent: true,
    opacity: 0.56
  });
  return M[key];
}

export function box(w, h, d) {
  const k = `${w}_${h}_${d}`;
  return G[k] || (G[k] = new THREE.BoxGeometry(w, h, d));
}

// Beveled rounded toy-brick geometry (catches crisp specular highlights like real ABS plastic!)
export function rbox(w, h, d) {
  const rw = Math.max(0.1, w);
  const rh = Math.max(0.1, h);
  const rd = Math.max(0.1, d);
  const rad = Math.min(0.065, Math.min(rw, rh, rd) * 0.16);
  const k = `${rw.toFixed(2)}_${rh.toFixed(2)}_${rd.toFixed(2)}`;
  return RG[k] || (RG[k] = new RoundedBoxGeometry(rw, rh, rd, 2, rad));
}

export function at(o, x, y, z, p) {
  o.position.set(x, y, z);
  p.add(o);
  return o;
}

export function bx(w, h, d, c, x, y, z, p) {
  const m = new THREE.Mesh(box(w, h, d), mat(c));
  m.position.set(x, y, z);
  m.castShadow = true;
  m.receiveShadow = true;
  p.add(m);
  return m;
}

export function wedge(w, h, d) {
  const k = `${w}_${h}_${d}`;
  if (WG[k]) return WG[k];
  const x = w / 2 - 0.02;
  const z = d / 2 - 0.02;
  const A = [-x, 0, -z], B = [x, 0, -z], C = [x, 0, z], D = [-x, 0, z], E = [-x, h, -z], F = [x, h, -z];
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute([
    A, B, C, A, C, D,
    A, E, F, A, F, B,
    E, D, C, E, C, F,
    A, D, E, B, F, C
  ].flat(), 3));
  g.computeVertexNormals();
  return (WG[k] = g);
}

// Inverted slope (overhangs, eaves, underside arches, corbels)
export function invWedge(w, h, d) {
  const k = `inv_${w}_${h}_${d}`;
  if (WG[k]) return WG[k];
  const x = w / 2 - 0.02;
  const z = d / 2 - 0.02;
  // Top face full, bottom face half-back (-z)
  const A = [-x, h, -z], B = [x, h, -z], C = [x, h, z], D = [-x, h, z];
  const E = [-x, 0, -z], F = [x, 0, -z];
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute([
    A, D, C, A, C, B,
    A, B, F, A, F, E,
    E, F, C, E, C, D,
    A, E, D, B, C, F
  ].flat(), 3));
  g.computeVertexNormals();
  return (WG[k] = g);
}

// Fixed: handles fractional dimensions safely without floating off-center studs
export function studs(w, d) {
  const iw = Math.max(1, Math.floor(w));
  const id = Math.max(1, Math.floor(d));
  const k = `${iw}_${id}`;
  if (SG2[k]) return SG2[k];
  const pos = [];
  const nor = [];
  const idx = [];
  const sp = studGeo.attributes.position.array;
  const sn = studGeo.attributes.normal.array;
  const si = studGeo.index.array;
  const n = sp.length / 3;
  let o = 0;
  for (let i = 0; i < iw; i++) {
    for (let j = 0; j < id; j++) {
      const ox = i - (iw - 1) / 2;
      const oz = j - (id - 1) / 2;
      for (let v = 0; v < n; v++) {
        pos.push(sp[v * 3] + ox, sp[v * 3 + 1], sp[v * 3 + 2] + oz);
        nor.push(sn[v * 3], sn[v * 3 + 1], sn[v * 3 + 2]);
      }
      for (const x of si) idx.push(x + o);
      o += n;
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
  g.setIndex(idx);
  return (SG2[k] = g);
}

function brickRect(w, d, c, h = 1.2, ns = false, useGlass = false) {
  const g = new THREE.Group();
  const m = useGlass ? glassMat(c) : mat(c);
  const geo = useGlass ? box(Math.max(0.1, w - 0.04), h, Math.max(0.1, d - 0.04)) : rbox(w - 0.04, h, d - 0.04);
  const b = new THREE.Mesh(geo, m);
  b.position.y = h / 2;
  b.castShadow = !useGlass;
  b.receiveShadow = true;
  g.add(b);
  if (!ns && w >= 0.9 && d >= 0.9) {
    const s = new THREE.Mesh(studs(w, d), m);
    s.position.y = h + 0.1;
    g.add(s);
  }
  return g;
}

export function brick(w, d, c, h = 1.2, ns = false, k = null) {
  if (!k) return brickRect(w, d, c, h, ns, false);
  const g = new THREE.Group();
  if (k === 'glass') return brickRect(w, d, c === 0xffffff ? 0x81d4fa : c, h, ns, true);
  if (k === 'tile') return brickRect(w, d, c, Math.min(h, 0.4), true, false);
  if (k === 'plate') return brickRect(w, d, c, 0.4, ns, false);
  if (k === 'tree') {
    const trunk = new THREE.Mesh(box(0.85, 2.0, 0.85), mat(0x6d4c41));
    trunk.position.y = 1.0;
    trunk.castShadow = trunk.receiveShadow = true;
    g.add(trunk);
    const l1 = new THREE.Mesh(box(2.0 - 0.04, 1.1, 2.0 - 0.04), mat(c === 0x222222 ? 0x2e7d32 : c));
    l1.position.y = 2.4;
    l1.castShadow = l1.receiveShadow = true;
    g.add(l1);
    const l2 = new THREE.Mesh(box(1.3, 0.9, 1.3), mat(0x43a047));
    l2.position.y = 3.35;
    l2.castShadow = true;
    g.add(l2);
    const s = new THREE.Mesh(studs(1, 1), mat(0x43a047));
    s.position.y = 3.9;
    g.add(s);
    return g;
  }
  if (k === 'lamp') {
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.24, 2.6, 10), mat(0x455a64));
    pole.position.y = 1.3;
    pole.castShadow = true;
    g.add(pole);
    const base = new THREE.Mesh(box(1.0, 0.4, 1.0), mat(0x37474f));
    base.position.y = 0.2;
    g.add(base);
    const bulbMat = new THREE.MeshStandardMaterial({
      color: 0xfff59d,
      emissive: 0xffd54f,
      emissiveIntensity: 1.2,
      roughness: 0.2
    });
    const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.42, 12, 10), bulbMat);
    bulb.position.y = 2.85;
    g.add(bulb);
    return g;
  }

  let m;
  if (k === 'round') {
    m = new THREE.Mesh(new THREE.CylinderGeometry(w / 2 - 0.02, w / 2 - 0.02, h, 20), mat(c));
    m.position.y = h / 2;
  } else if (k === 'slope') {
    m = new THREE.Mesh(wedge(w, h, d), mat(c));
    m.position.y = 0;
  } else if (k === 'invslope') {
    m = new THREE.Mesh(invWedge(w, h, d), mat(c));
    m.position.y = 0;
  } else if (k === 'cone') {
    const rTop = Math.max(0.1, Math.min(w, d) * 0.14);
    const rBot = Math.max(0.2, Math.min(w, d) / 2 - 0.02);
    m = new THREE.Mesh(new THREE.CylinderGeometry(rTop, rBot, h, 16), mat(c));
    m.position.y = h / 2;
  } else if (k === 'dome') {
    const rad = Math.max(0.2, Math.min(w, d) / 2 - 0.02);
    const geo = new THREE.SphereGeometry(rad, 18, 12, 0, Math.PI * 2, 0, Math.PI / 2);
    m = new THREE.Mesh(geo, mat(c));
    m.scale.set(1, h / rad, d / w);
    m.position.y = 0;
  } else if (k === 'fence') {
    const rail = new THREE.Mesh(box(w - 0.04, h * 0.22, Math.max(0.18, d * 0.45)), mat(c));
    rail.position.y = h * 0.9;
    rail.castShadow = rail.receiveShadow = true;
    g.add(rail);
    const base = new THREE.Mesh(box(w - 0.04, h * 0.18, Math.max(0.18, d * 0.45)), mat(c));
    base.position.y = h * 0.09;
    g.add(base);
    const bars = Math.max(2, Math.round(w * 1.1));
    for (let i = 0; i < bars; i++) {
      const bx0 = -w / 2 + 0.18 + (i / Math.max(1, bars - 1)) * Math.max(0.1, w - 0.36);
      const post = new THREE.Mesh(box(0.14, h, 0.14), mat(c));
      post.position.set(bx0, h / 2, 0);
      post.castShadow = true;
      g.add(post);
    }
    return g;
  } else if (k === 'arch') {
    for (const s of [-1, 1]) {
      const p = new THREE.Mesh(box(w * 0.25, h, d - 0.04), mat(c));
      p.position.set(s * w * 0.375, h / 2, 0);
      p.castShadow = p.receiveShadow = true;
      g.add(p);
    }
    m = new THREE.Mesh(box(w - 0.04, h * 0.4, d - 0.04), mat(c));
    m.position.y = h * 0.8;
  } else {
    return brickRect(w, d, c, h, ns, false);
  }
  m.castShadow = m.receiveShadow = true;
  g.add(m);
  if (!ns && w >= 0.9 && d >= 0.9 && k !== 'cone' && k !== 'dome') {
    const sg = k === 'round'
      ? (w >= 4 ? studs(Math.max(1, Math.floor(w / 2)), Math.max(1, Math.floor(d / 2))) : studs(1, 1))
      : k === 'slope' ? studs(w, 1) : studs(w, d);
    const s = new THREE.Mesh(sg, mat(c));
    s.position.set(0, h + 0.1, k === 'slope' ? -(d - 1) / 2 : 0);
    g.add(s);
  }
  return g;
}

export function plate(w, d, c, x, y, z, scene) {
  const g = new THREE.Group();
  const m = new THREE.Mesh(box(w, 0.5, d), mat(c));
  m.position.y = -0.25;
  m.receiveShadow = true;
  g.add(m);
  const im = new THREE.InstancedMesh(studGeo, mat(c), w * d);
  const q = new THREE.Matrix4();
  let k = 0;
  for (let i = 0; i < w; i++) {
    for (let j = 0; j < d; j++) {
      im.setMatrixAt(k++, q.makeTranslation(i - (w - 1) / 2, 0.1, j - (d - 1) / 2));
    }
  }
  g.add(im);
  return at(g, x, y, z, scene);
}

export function wheel(r = 0.8, wd = 0.9) {
  const g = new THREE.Group();
  const tire = new THREE.Mesh(new THREE.CylinderGeometry(r, r, wd, 16), mat(0x1b1b1b));
  tire.rotation.x = Math.PI / 2;
  tire.castShadow = tire.receiveShadow = true;
  g.add(tire);
  const rim = new THREE.Mesh(new THREE.CylinderGeometry(r * 0.55, r * 0.55, wd + 0.04, 10), mat(0xcfd8dc));
  rim.rotation.x = Math.PI / 2;
  g.add(rim);
  const spoke = new THREE.Mesh(box(r * 1.15, r * 0.25, wd + 0.08), mat(0x78909c));
  g.add(spoke);
  return g;
}

export function flag(c) {
  const g = new THREE.Group();
  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 1.8, 8), mat(0x78909c));
  pole.position.y = 0.4;
  g.add(pole);
  const cloth = new THREE.Mesh(
    new THREE.PlaneGeometry(2.1, 1.15).translate(1.05, 0.8, 0),
    new THREE.MeshStandardMaterial({ color: c, side: THREE.DoubleSide, roughness: 0.5 })
  );
  g.add(cloth);
  return g;
}

export function label(t, bg = 'rgba(13,27,61,0.88)', border = '#fdd835', scaleW = 8, scaleH = 1.5) {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 96;
  const x = c.getContext('2d');
  // Rounded badge pill
  const r = 22;
  x.fillStyle = bg;
  x.beginPath();
  x.moveTo(r, 8);
  x.lineTo(512 - r, 8);
  x.quadraticCurveTo(504, 8, 504, 8 + r);
  x.lineTo(504, 88 - r);
  x.quadraticCurveTo(504, 88, 512 - r, 88);
  x.lineTo(r, 88);
  x.quadraticCurveTo(8, 88, 8, 88 - r);
  x.lineTo(8, 8 + r);
  x.quadraticCurveTo(8, 8, r, 8);
  x.closePath();
  x.fill();
  x.strokeStyle = border;
  x.lineWidth = 6;
  x.stroke();
  x.fillStyle = '#ffffff';
  x.font = 'bold 40px "Trebuchet MS", system-ui, sans-serif';
  x.textAlign = 'center';
  x.textBaseline = 'middle';
  x.fillText(t, 256, 49);
  const tex = new THREE.CanvasTexture(c);
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true }));
  s.scale.set(scaleW, scaleH, 1);
  return s;
}

// Safely dispose geometries/materials created inside a transient Group (fixes Mega GPU leak!)
export function disposeGroup(group) {
  const sharedMats = new Set(Object.values(M));
  const sharedGeos = new Set([...Object.values(G), ...Object.values(RG), ...Object.values(WG), ...Object.values(SG2), studGeo]);
  group.traverse(obj => {
    if (obj.geometry && !sharedGeos.has(obj.geometry)) {
      obj.geometry.dispose();
    }
    if (obj.material) {
      const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
      mats.forEach(m => {
        if (!sharedMats.has(m)) {
          if (m.map && m.map !== BRICK_BUMP) m.map.dispose();
          m.dispose();
        }
      });
    }
  });
  while (group.children.length) group.remove(group.children[0]);
}
