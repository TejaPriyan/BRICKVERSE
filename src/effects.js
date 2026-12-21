import * as THREE from 'three';
import { CL, S, clamp, ctx } from './state.js';

const MAX_P = 280;
const parts = [];
let pim = null;
const dm = new THREE.Object3D();
const tmpCol = new THREE.Color();

let shakeMag = 0;
let weatherPts = null;
const WEATHER_COUNT = 420;
const weatherPos = new Float32Array(WEATHER_COUNT * 3);

export function initEffects(scene) {
  const geo = new THREE.BoxGeometry(0.42, 0.34, 0.42);
  const mat = new THREE.MeshStandardMaterial({ roughness: 0.3, metalness: 0.1 });
  pim = new THREE.InstancedMesh(geo, mat, MAX_P);
  pim.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
  pim.frustumCulled = false;
  pim.count = 0;
  for (let i = 0; i < MAX_P; i++) {
    pim.setColorAt(i, tmpCol.setHex(CL[i % CL.length]));
  }
  scene.add(pim);

  // Weather particle cloud (Rain / Snow around camera focus!)
  for (let i = 0; i < WEATHER_COUNT; i++) {
    weatherPos[i * 3] = (Math.random() - 0.5) * 90;
    weatherPos[i * 3 + 1] = Math.random() * 44;
    weatherPos[i * 3 + 2] = (Math.random() - 0.5) * 90;
  }
  const wGeo = new THREE.BufferGeometry();
  wGeo.setAttribute('position', new THREE.BufferAttribute(weatherPos, 3));
  weatherPts = new THREE.Points(
    wGeo,
    new THREE.PointsMaterial({ color: 0xe3f2fd, size: 0.55, transparent: true, opacity: 0.72, depthWrite: false })
  );
  weatherPts.frustumCulled = false;
  weatherPts.visible = false;
  scene.add(weatherPts);
}

export function burst(x, y, z, color = null, count = 14, speed = 8, up = 6) {
  if (!pim) return;
  for (let i = 0; i < count; i++) {
    if (parts.length >= MAX_P) parts.shift();
    const ang = Math.random() * Math.PI * 2;
    const sp = (0.4 + Math.random() * 0.8) * speed;
    const col = color === null ? CL[(Math.random() * CL.length) | 0] : (Array.isArray(color) ? color[i % color.length] : color);
    parts.push({
      x, y, z,
      vx: Math.cos(ang) * sp,
      vy: up * (0.5 + Math.random() * 0.8),
      vz: Math.sin(ang) * sp,
      rx: Math.random() * 6,
      ry: Math.random() * 6,
      vr: 4 + Math.random() * 6,
      life: 0.55 + Math.random() * 0.55,
      age: 0,
      scale: 0.7 + Math.random() * 0.7,
      col
    });
  }
}

export function fireworks(x, y, z, waves = 3) {
  for (let w = 0; w < waves; w++) {
    setTimeout(() => {
      burst(
        x + (Math.random() - 0.5) * 14,
        y + 5 + Math.random() * 8,
        z + (Math.random() - 0.5) * 14,
        [0xe53935, 0xfdd835, 0x00e5ff, 0x43a047, 0xff4081],
        28,
        12,
        8
      );
    }, w * 280);
  }
}

export function shake(amount = 0.35) {
  shakeMag = Math.max(shakeMag, amount);
}

export function getShakeOffset() {
  if (shakeMag <= 0.005) return [0, 0, 0];
  return [
    (Math.random() - 0.5) * shakeMag,
    (Math.random() - 0.5) * shakeMag,
    (Math.random() - 0.5) * shakeMag
  ];
}

export function updateEffects(dt, focusVec = null) {
  shakeMag *= Math.pow(0.84, dt * 60);
  if (shakeMag < 0.004) shakeMag = 0;

  // Dynamic Rain / Snow weather around active camera focus
  if (weatherPts) {
    const mode = S.weather || 'clear';
    const show = mode === 'rain' || mode === 'snow';
    weatherPts.visible = show;
    if (show && focusVec) {
      weatherPts.position.set(focusVec.x, 0, focusVec.z);
      weatherPts.material.color.setHex(mode === 'rain' ? 0x81d4fa : 0xffffff);
      weatherPts.material.size = mode === 'rain' ? 0.38 : 0.75;
      const fallSpd = mode === 'rain' ? 42 : 6.5;
      const drift = mode === 'rain' ? 2.5 : Math.sin(performance.now() * 0.001) * 3.0;
      for (let i = 0; i < WEATHER_COUNT; i++) {
        weatherPos[i * 3 + 1] -= fallSpd * dt;
        weatherPos[i * 3] += drift * dt;
        if (weatherPos[i * 3 + 1] < 0) {
          weatherPos[i * 3 + 1] = 44;
          weatherPos[i * 3] = (Math.random() - 0.5) * 90;
          weatherPos[i * 3 + 2] = (Math.random() - 0.5) * 90;
        }
      }
      weatherPts.geometry.attributes.position.needsUpdate = true;
    }
  }

  if (!pim) return;
  let i = 0;
  for (let k = parts.length - 1; k >= 0; k--) {
    const p = parts[k];
    p.age += dt;
    if (p.age >= p.life) {
      parts.splice(k, 1);
      continue;
    }
    p.vy -= 18 * dt;
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    p.z += p.vz * dt;
    if (p.y < 0.15) {
      p.y = 0.15;
      p.vy *= -0.35;
      p.vx *= 0.7;
      p.vz *= 0.7;
    }
    const s = p.scale * (1 - p.age / p.life);
    dm.position.set(p.x, p.y, p.z);
    dm.rotation.set(p.rx + p.age * p.vr, p.ry + p.age * p.vr * 0.7, 0);
    dm.scale.set(s, s, s);
    dm.updateMatrix();
    pim.setMatrixAt(i, dm.matrix);
    pim.setColorAt(i, tmpCol.setHex(p.col));
    i++;
  }
  pim.count = i;
  pim.instanceMatrix.needsUpdate = true;
  if (pim.instanceColor) pim.instanceColor.needsUpdate = true;
}

// Sky + Time-of-Day + Dynamic Shadow Camera Tracking!
export function updateLighting(t, targetVec, isMetroView) {
  const { scene, sun, sunTarget, stars, hemi } = ctx;
  if (!scene || !sun) return;

  let dk; // 1 = bright day, 0.45 = sunset, 0 = night
  if (S.weather === 'golden') dk = 0.42;
  else if (S.tod === 'day') dk = 0.95;
  else if (S.tod === 'sunset') dk = 0.38;
  else if (S.tod === 'night') dk = 0.04;
  else dk = 0.5 + 0.5 * Math.sin(t * 0.035);

  const isNight = dk < 0.3;
  const isSunset = (dk >= 0.25 && dk < 0.58) || S.weather === 'golden';

  if (stars) {
    stars.material.opacity = clamp((0.46 - dk) * 3.0, 0, 1);
  }

  // Rich sky gradient shift: crisp blue day -> warm coral/amber sunset -> deep indigo night
  if (isSunset) {
    const f = 1 - Math.abs(dk - 0.42) / 0.17;
    scene.background.setHSL(0.58 - 0.51 * clamp(f, 0, 1) * 0.88, 0.68, 0.24 + 0.34 * dk);
  } else {
    scene.background.setHSL(0.58, isNight ? 0.58 : 0.62, 0.10 + 0.56 * dk);
  }
  scene.fog.color.copy(scene.background);
  scene.fog.far = isMetroView ? 1500 : (ctx.mode === 'drive' ? 340 : 280);
  scene.fog.near = isMetroView ? 280 : 120;

  // Dynamic Sun + Target follows camera focus so EVERY island gets crisp soft shadows!
  const angle = S.tod === 'day' ? 0.6 : S.tod === 'sunset' ? 1.38 : S.tod === 'night' ? 2.4 : t * 0.035;
  const ox = Math.cos(angle) * 36;
  const oy = 22 + 26 * dk;
  const oz = 24;
  sun.position.set(targetVec.x + ox, oy, targetVec.z + oz);
  if (sunTarget) {
    sunTarget.position.set(targetVec.x, 0, targetVec.z);
    sunTarget.updateMatrixWorld();
  }

  sun.intensity = 0.65 + 2.15 * dk;
  if (isSunset) sun.color.setHex(0xffb74d);
  else if (isNight) sun.color.setHex(0x90caf9);
  else sun.color.setHex(0xffffff);

  if (hemi) {
    hemi.intensity = 0.75 + 1.15 * dk;
  }

  // Toggle emissive streetlamps & car headlights smoothly at night!
  if (ctx.nightLights) {
    const glow = clamp((0.55 - dk) * 2.2, 0, 1);
    ctx.nightLights.forEach(l => {
      if (l.material && l.material.emissiveIntensity !== undefined) {
        l.material.emissiveIntensity = 0.35 + glow * 1.4;
      }
      if (l.isSpotLight || l.isPointLight) {
        l.intensity = glow * (l.userData.maxInt || 2.2);
      }
    });
  }
  if (ctx.windowGlowMat) {
    const glow = clamp((0.6 - dk) * 2.0, 0, 1);
    ctx.windowGlowMat.emissiveIntensity = 0.15 + glow * 1.1;
  }
}
