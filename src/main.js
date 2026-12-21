import './styles.css';
import * as THREE from 'three';
import {
  $, A, CL, CN, CQ, NEED, S, SHOP_ITEMS, SHOP_PAINTS, ST, ctx, hx, resetAll, save
} from './state.js';
import { initMusicLoop, tone, unlockAudio } from './audio.js';
import { burst, initEffects, shake, updateEffects, updateLighting } from './effects.js';
import { applyVehicleStyle, bayBuild, buildWorld, buildings, paintCar, updateWorld } from './world.js';
import { bindCameraControls, cam, goStage, setTarget, updateCamera } from './camera.js';
import { buildMemoryStage, pickMemory, pressMemoryBrick, replayPattern, startMemory, stopMemory } from './modes/memory.js';
import {
  buildFreeBuildStage, clearCollapseAnim, clearFree, exportFreeJSON, freeState, hideGhost,
  importFreeJSON, layFreeBuild, loadPreset, loadSlot, openFreeBuildMenu, placeFreeBrick,
  redoFree, saveSlot, toggleGrid, towerTest, undoFree, updateFreeHover
} from './modes/freebuild.js';
import {
  bb, bbTest, buildPuzzleStages, dropStackSlab, getNextBbIndex, getNextBpIndex, getNextShIndex,
  hintBP, launchPuzzle, pickPuzzle, setBpColor, shUndo, shp, sortPut, startBB, startBP,
  startSH, startSort, startStacker, stepBB, stepSort, stepStacker, stopAllPuzzles,
  updatePuzzleHover
} from './modes/puzzles/index.js';
import { getDriveState, getJobTarget, honkHorn, initDrive, startRace, stepDrive, stopDrive } from './modes/drive.js';
import { fpLook, fpStart, fpStop, getFpState, rebuildPlayerAvatar, stepFp, toggleFpFly, toggleThirdPerson, useInteract } from './modes/explore.js';
import { initKitGroup, openKitPicker, pickKitSlot, snapNextKitBrick, startKit, stopKitMode } from './modes/kitMode.js';
import { checkUrlBuildHash, copyShareLink, loadShareFromInput, openShareModal } from './modes/shareCode.js';
import { buildPlayableRides, openRidesMenu, rideHorn, startRide, stepRides, stopRide } from './modes/rides.js';
import {
  asm, assemble, buildMegaStage, built, enterMega, openModelPicker, recolorBody,
  setBuildGuideStep, skipAssembly, startBuildGuide, stepBuildGuide, stepMega, toggleExploded, trFor, walkInMega
} from './modes/mega.js';
import { MUSEUM_STAGE, buildMuseumStage, enterMuseum, openMuseumPlaceModal, placeInMuseum, updateMuseum } from './modes/museum.js';
import { buildTrophyStage, enterTrophyRoom, updateTrophyRoom } from './modes/trophy.js';
import {
  bar, capturePhoto, closePanel, closePhotoStudio, hud, openAvatarCustomizer, openBuilding,
  openInventory, openJournal, openPhotoStudio, openPuzzlePark, openSettings, openShortcuts,
  openWorldMap, panel, say, setMsg, setPhotoFilter, talk, toast, updateMinimap
} from './ui.js';

/* ---------- Title Animation & Save Preview ---------- */
$('#t').innerHTML = 'BRICKVERSE'
  .split('')
  .map((l, i) => `<i style="--c:${hx(CL[i % 5])};--d:${(i * 0.08).toFixed(2)}s">${l}</i>`)
  .join('');

if (S.score > 0 || S.bricks > 0 || S.free.length > 0) {
  const ss = $('#splash-save');
  ss.innerHTML = `<span>Lv ${1 + ((S.score / 100) | 0)}</span><span>★ ${S.score}</span><span>🧱 ${S.bricks}</span><span>🪙 ${S.studs}</span><span>${Object.keys(S.done).length}/10 Missions</span>`;
  ss.hidden = false;
  $('#go').textContent = 'Continue building';
}

const sharedLoaded = checkUrlBuildHash();

/* ---------- WebGL Renderer & Scene ---------- */
let R;
try {
  R = new THREE.WebGLRenderer({ canvas: $('#c'), antialias: true, powerPreference: 'high-performance' });
} catch (e) {
  document.body.innerHTML = '<div style="padding:32px;font-size:18px;max-width:520px;margin:60px auto;background:#16213a;border:3px solid #fdd835;border-radius:14px"><h3>WebGL Required</h3><p>BRICKVERSE needs WebGL, which this browser lacks or has disabled. Try Chrome, Edge, Safari, or Firefox.</p></div>';
  throw e;
}

R.outputColorSpace = THREE.SRGBColorSpace;
R.toneMapping = THREE.ACESFilmicToneMapping;
R.toneMappingExposure = 0.96;
R.shadowMap.enabled = true;
R.shadowMap.type = THREE.PCFSoftShadowMap;

const sc = new THREE.Scene();
sc.background = new THREE.Color(0x8fd3ff);
sc.fog = new THREE.Fog(0x8fd3ff, 120, 280);

const cm = new THREE.PerspectiveCamera(50, innerWidth / innerHeight, 0.1, 2200);
const hemi = new THREE.HemisphereLight(0xffffff, 0x6677aa, 1.55);
sc.add(hemi);

const sun = new THREE.DirectionalLight(0xffffff, 2.35);
sun.position.set(24, 42, 20);
sun.castShadow = true;
sun.shadow.mapSize.set(S.lo ? 1024 : 2048, S.lo ? 1024 : 2048);
Object.assign(sun.shadow.camera, { left: -45, right: 45, top: 45, bottom: -45, near: 4, far: 150 });
sun.shadow.bias = -0.0006;
const sunTarget = new THREE.Object3D();
sc.add(sun, sunTarget);
sun.target = sunTarget;

// Starfield dome
const SP = [];
for (let i = 0; i < 650; i++) {
  const a = Math.random() * Math.PI * 2;
  const b = Math.random() * 1.4 + 0.08;
  SP.push(Math.cos(a) * Math.cos(b) * 320, Math.sin(b) * 320, Math.sin(a) * Math.cos(b) * 320);
}
const stars = new THREE.Points(
  new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute(SP, 3)),
  new THREE.PointsMaterial({ color: 0xffffff, size: 2.2, sizeAttenuation: false, transparent: true, opacity: 0, fog: false })
);
stars.frustumCulled = false;
sc.add(stars);

/* ---------- Wire Shared Context ---------- */
Object.assign(ctx, {
  scene: sc,
  camera: cm,
  renderer: R,
  sun,
  sunTarget,
  hemi,
  stars,
  hud,
  bar,
  say,
  toast,
  panel,
  closePanel,
  setMsg,
  home,
  openBuilding,
  enter,
  talk,
  setTarget,
  goStage,
  driveState: getDriveState,
  fpState: getFpState,
  bayJobTarget: getJobTarget,
  wp: () => {
    const c = S.sp || 0;
    if (c >= 6) return null;
    if (ST[c][3]()) {
      const n = ctx.NP.find(q => q.userData.n === CN[c]);
      return n ? [n.position.x, n.position.z] : null;
    }
    return [[A[0].x, A[0].z], [A[2].x, A[2].z], [A[2].x, A[2].z], [A[4].x, A[4].z], [24, -198], [A[5].x, A[5].z]][c];
  }
});

function applyPerf() {
  R.setPixelRatio(S.lo ? 1 : Math.min(devicePixelRatio, 2));
  sun.castShadow = !S.lo;
  onResize();
}

function onResize() {
  R.setSize(innerWidth, innerHeight);
  cm.aspect = innerWidth / innerHeight;
  cm.updateProjectionMatrix();
}
addEventListener('resize', onResize);
applyPerf();

/* ---------- Build World & All Mini-Game Stages ---------- */
initEffects(sc);
ctx.burst = burst;
ctx.shake = shake;
buildWorld(sc);
initDrive(sc);
buildMemoryStage(sc);
buildFreeBuildStage(sc);
initKitGroup(sc);
buildPuzzleStages(sc);
buildTrophyStage(sc);
buildMegaStage(sc);
buildMuseumStage(sc);
buildPlayableRides(sc);
initMusicLoop();

/* ---------- Mode Switching ---------- */
let modeEnteredAt = performance.now();

function cleanupActiveMode() {
  stopMemory();
  stopDrive();
  fpStop();
  stopRide();
  stopKitMode();
  stopAllPuzzles();
  clearCollapseAnim();
  hideGhost();
  closePanel();
}

function enter(id) {
  const a = A.find(x => x.id === id);
  if (!a || (id === 'mega' && S.bricks < NEED && !S.unlockAll)) return;
  cleanupActiveMode();
  modeEnteredAt = performance.now();

  if (id === 'race') return startRace(false);
  if (id === 'puz') return openPuzzlePark();
  if (id === 'eng') {
    ctx.mode = 'room';
    ctx.auto = 0; ctx.tour = 0; ctx.tok++;
    goStage('room');
    cam.ph = 0.92;
    enterTrophyRoom();
    bar();
    return;
  }

  ctx.mode = id;
  ctx.auto = 0; ctx.tour = 0; ctx.tok++;
  goStage(id);
  cam.ph = 0.96;

  if (id === 'mem') startMemory();
  else if (id === 'free') {
    layFreeBuild();
    say('Tap the blue plate (or on top of bricks!) to build. Try Slots/Presets for instant starter builds!', 5500);
  } else if (id === 'mega') {
    enterMega();
  }
  bar();
}

function home() {
  cleanupActiveMode();
  ctx.tok++;
  ctx.mode = 'hub';
  ctx.auto = 0;
  ctx.tour = 0;
  modeEnteredAt = performance.now();
  goStage('hub');
  cam.ph = 1.05;
  bar();
  hud();
}

/* ---------- Picking & Hover ---------- */
function onPick(e) {
  if (ctx.mode === 'splash') return;
  unlockAudio();
  cam.rc.setFromCamera(
    new THREE.Vector2((e.clientX / innerWidth) * 2 - 1, -(e.clientY / innerHeight) * 2 + 1),
    cm
  );
  if (pickPuzzle(cam.rc)) return;
  if (ctx.mode === 'hub') {
    const h = cam.rc.intersectObjects(buildings.concat(ctx.NP), true)[0];
    if (h) {
      let o = h.object;
      while (o && !o.userData.a && o.userData.n === undefined) o = o.parent;
      if (o) {
        tone(660, 0.08, 'triangle');
        if (o.userData.a) openBuilding(o.userData.a);
        else talk(o.userData.n);
      }
    }
  } else if (ctx.mode === 'mem') {
    pickMemory(cam.rc);
  } else if (ctx.mode === 'free') {
    if (pickKitSlot(cam.rc)) return;
    placeFreeBrick(cam.rc);
  }
}

function onHover() {
  if (ctx.mode === 'splash') return;
  cam.rc.setFromCamera(cam.pointerNdc, cm);
  if (ctx.mode === 'free') updateFreeHover(cam.rc);
  else updatePuzzleHover(cam.rc);
}

bindCameraControls($('#c'), onPick, onHover, fpLook);

/* ---------- Touch Controls ---------- */
document.addEventListener('pointerdown', e => {
  const k = e.target.dataset && e.target.dataset.k;
  if (k) { unlockAudio(); ctx.TC[k] = 1; }
});
const tcOff = () => { for (const k in ctx.TC) ctx.TC[k] = 0; };
addEventListener('pointerup', tcOff);
addEventListener('pointercancel', tcOff);

// Smooth Virtual Thumbstick pointer control
const joyEl = $('#joy');
const joyKnob = $('#joy-knob');
let joyPtr = null;
const resetJoy = () => {
  joyPtr = null;
  if (joyKnob) joyKnob.style.transform = '';
  ctx.TC.u = ctx.TC.d = ctx.TC.l = ctx.TC.r = 0;
};
if (joyEl) {
  joyEl.addEventListener('pointerdown', e => {
    e.stopPropagation();
    joyEl.setPointerCapture(e.pointerId);
    joyPtr = e.pointerId;
  });
  joyEl.addEventListener('pointermove', e => {
    if (joyPtr !== e.pointerId) return;
    const rect = joyEl.getBoundingClientRect();
    const dx = e.clientX - (rect.left + rect.width / 2);
    const dy = e.clientY - (rect.top + rect.height / 2);
    const maxR = 28;
    const d = Math.hypot(dx, dy) || 1;
    const k = d > maxR ? maxR / d : 1;
    if (joyKnob) joyKnob.style.transform = `translate(${dx * k}px, ${dy * k}px)`;
    ctx.TC.u = dy < -10 ? 1 : 0;
    ctx.TC.d = dy > 10 ? 1 : 0;
    ctx.TC.l = dx < -10 ? 1 : 0;
    ctx.TC.r = dx > 10 ? 1 : 0;
  });
  joyEl.addEventListener('pointerup', resetJoy);
  joyEl.addEventListener('pointercancel', resetJoy);
}
$('#mini').addEventListener('click', () => { if (ctx.mode !== 'splash') openWorldMap(); });
$('#modal-bg').addEventListener('click', () => closePanel());
$('#import-file').addEventListener('change', e => {
  const f = e.target.files && e.target.files[0];
  if (!f) return;
  const fr = new FileReader();
  fr.onload = () => importFreeJSON(String(fr.result || ''));
  fr.readAsText(f);
  e.target.value = '';
});
document.addEventListener('change', e => {
  if (e.target && e.target.id === 'gd-rng') setBuildGuideStep(+e.target.value);
});

/* ---------- Keyboard Shortcuts ---------- */
addEventListener('keydown', e => {
  const k = e.key.toLowerCase();
  ctx.K[k] = 1;

  if (k === 'escape') {
    if (document.body.classList.contains('photo-mode')) closePhotoStudio();
    else if (!$('#panel').hidden) closePanel();
    else if (ctx.mode === 'fp') home();
    return;
  }
  if (e.key === '?' && ctx.mode !== 'splash') {
    openShortcuts();
    return;
  }
  if (ctx.mode === 'splash') {
    if (e.key === 'Enter' || e.key === ' ') startGame(false);
    return;
  }

  // Prevent scroll on arrows/Space in interactive modes
  if (['drive', 'fp', 'stack'].includes(ctx.mode) && [' ', 'arrowup', 'arrowdown', 'arrowleft', 'arrowright'].includes(k)) {
    e.preventDefault();
  }

  if (k === 'f' && (ctx.mode === 'hub' || ctx.mode === 'fp')) ctx.mode === 'fp' ? home() : fpStart();
  if (k === 'c' && ctx.mode === 'fp') toggleThirdPerson();
  if (k === 'v' && ctx.mode === 'fp') toggleFpFly();
  if (k === 'e' && (ctx.mode === 'fp' || ctx.mode === 'drive')) useInteract();
  if (k === 'h' && ctx.mode === 'drive') honkHorn();
  if (k === 'h' && ctx.mode === 'ride') rideHorn();
  if (k === 'n' && ctx.mode === 'free') snapNextKitBrick();
  if (k === 'p' && ctx.mode === 'fp') {
    const cv = $('#c');
    if (document.pointerLockElement === cv) document.exitPointerLock();
    else if (cv.requestPointerLock) cv.requestPointerLock();
  }
  if (ctx.mode === 'stack' && e.key === ' ') dropStackSlab();

  // Memory & Sorter hotkeys (1-4)
  if (ctx.mode === 'mem' && ['1', '2', '3', '4'].includes(k)) pressMemoryBrick(Number(k) - 1);
  if (ctx.mode === 'sort' && ['1', '2', '3'].includes(k)) sortPut(Number(k) - 1);

  // Free Build shortcuts
  if (ctx.mode === 'free') {
    if (k === 'r') { freeState.rr = (freeState.rr + 1) % 4; bar(); }
    if (k === 'x') { freeState.erase ^= 1; bar(); }
    if (k === 'g') { toggleGrid(); }
    if ((e.ctrlKey || e.metaKey) && k === 'z') { e.preventDefault(); undoFree(); }
    if ((e.ctrlKey || e.metaKey) && (k === 'y' || (e.shiftKey && k === 'z'))) { e.preventDefault(); redoFree(); }
  }
  // Shape Challenge rotate shortcut
  if (ctx.mode === 'sh' && k === 'r') { shp.rot ^= 1; bar(); }
});
addEventListener('keyup', e => { ctx.K[e.key.toLowerCase()] = 0; });

/* ---------- Click Action Dispatcher ---------- */
document.addEventListener('click', e => {
  const b = e.target.closest('[data-a]');
  if (!b) return;
  unlockAudio();
  const a = b.dataset.a;
  const i = +b.dataset.i;
  tone(480, 0.045, 'triangle', false, 0.03);

  const actions = {
    close: closePanel,
    enter: () => enter(b.dataset.id),
    home,
    mn: () => $('#hud').classList.toggle('open'),
    cfg: openSettings,
    help: openShortcuts,
    photo: capturePhoto,
    phopen: () => { closePanel(); openPhotoStudio(); },
    phexit: closePhotoStudio,
    phflt: () => setPhotoFilter(b.dataset.t),
    wth: () => { S.weather = b.dataset.t; save(); openSettings(); },
    uall: () => { S.unlockAll ^= 1; save(); toast(S.unlockAll ? '🔓 All Workshop models unlocked!' : '🔒 Progression mode active'); openSettings(); },
    avopen: openAvatarCustomizer,
    avset: () => { S.avatar[b.dataset.t] = i; save(); rebuildPlayerAvatar(); openAvatarCustomizer(); if (ctx.mode === 'room') enterTrophyRoom(); },
    dclaim: () => { if (S.daily && !S.daily.claimed) { S.daily.claimed = 1; S.bricks += i; S.studs += i * 2; save(); hud(); toast(`Daily reward! +${i} 🧱 +${i * 2} 🪙`); openJournal('daily'); } },
    fpfly: toggleFpFly,
    fptp: toggleThirdPerson,
    kitopen: openKitPicker,
    kitgo: () => startKit(b.dataset.b),
    kitsnap: snapNextKitBrick,
    kitexit: () => { stopKitMode(); bar(); },
    shopen: openShareModal,
    shcopy: copyShareLink,
    shload: loadShareFromInput,
    ridesopen: openRidesMenu,
    ridego: () => { cleanupActiveMode(); startRide(b.dataset.b); },
    ridehorn: rideHorn,
    vstyle: () => {
      const order = ['supercar', 'kart', 'monster'];
      S.vehicle = order[(order.indexOf(S.vehicle || 'supercar') + 1) % order.length];
      applyVehicleStyle();
      save();
      toast(`Vehicle: ${S.vehicle[0].toUpperCase() + S.vehicle.slice(1)}!`);
      bar();
    },
    musopen: () => openMuseumPlaceModal(ctx.kind),
    musset: () => { placeInMuseum(i, b.dataset.b); closePanel(); },
    snd: () => { S.snd ^= 1; save(); hud(); if (!$('#panel').hidden) openSettings(); },
    mus: () => { S.mus ^= 1; save(); hud(); if (!$('#panel').hidden) openSettings(); },
    tod: () => { S.tod = b.dataset.t; save(); openSettings(); },
    lo: () => { S.lo ^= 1; S.loManual = 1; save(); applyPerf(); hud(); if (!$('#panel').hidden) openSettings(); },
    rst: () => panel('<h3>Reset all progress?</h3><p>This erases bricks, score, unlocked upgrades, and saved builds.</p><div class="seg-row"><button class="bt" data-a="yes" style="--c:#c62828">Yes, reset</button><button class="bt" data-a="close" style="--c:#546e7a">Keep playing</button></div>'),
    yes: resetAll,
    inv: openInventory,
    jr: () => openJournal('story'),
    jrtab: () => openJournal(b.dataset.t),
    wm: openWorldMap,
    use: useInteract,
    fp: () => { cleanupActiveMode(); fpStart(); },
    lock: () => {
      const cv = $('#c');
      if (document.pointerLockElement === cv) document.exitPointerLock();
      else if (cv.requestPointerLock) cv.requestPointerLock();
    },
    bay: () => { cleanupActiveMode(); bayBuild(sc); startRace(true); },
    raceagain: () => { cleanupActiveMode(); startRace(false); },
    horn: honkHorn,
    tv: () => {
      cleanupActiveMode();
      [
        home,
        () => startRace(false),
        () => { bayBuild(sc); startRace(true); },
        () => { bayBuild(sc); fpStart(20, -176, 0); },
        () => enter('mega'),
        () => enter('eng'),
        () => enter('mem'),
        () => enter('free'),
        openPuzzlePark,
        () => {
          ctx.mode = 'museum'; ctx.auto = 1; ctx.tour = 0; ctx.tok++;
          cam.tT.set(MUSEUM_STAGE[0], MUSEUM_STAGE[1], MUSEUM_STAGE[2]);
          cam.tr = MUSEUM_STAGE[3]; cam.ph = 0.92;
          enterMuseum(); bar();
        }
      ][i]();
    },
    // Memory
    mrep: replayPattern,
    // Free Build
    col: () => { freeState.fc = i; bar(); },
    sz: () => { freeState.fsi = i; freeState.erase = 0; bar(); },
    rot: () => { freeState.rr = (freeState.rr + 1) % 4; bar(); },
    ers: () => { freeState.erase ^= 1; bar(); },
    und: undoFree,
    red: redoFree,
    clr: clearFree,
    grid: toggleGrid,
    tw: towerTest,
    fbmgr: openFreeBuildMenu,
    fbsave: () => { saveSlot(i); openFreeBuildMenu(); },
    fbload: () => { loadSlot(i); closePanel(); },
    fbpreset: () => { loadPreset(b.dataset.b); closePanel(); },
    fbexp: exportFreeJSON,
    fbimp: () => $('#import-file').click(),
    // Puzzles
    pz: () => { cleanupActiveMode(); modeEnteredAt = performance.now(); launchPuzzle(i); },
    dif: () => { S.df = i; save(); openPuzzlePark(); toast('Difficulty: ' + ['Easy', 'Normal', 'Hard'][i]); },
    sagain: startSort,
    pcol: () => setBpColor(i + 1),
    hint: hintBP,
    nxt: () => startBP(getNextBpIndex()),
    sht: () => { shp.sel = i; bar(); },
    shr: () => { shp.rot ^= 1; bar(); },
    shu: shUndo,
    shrst: () => startSH(shp.lv),
    shn: () => startSH(getNextShIndex()),
    bbt: () => { bb.tool = b.dataset.t; bar(); },
    bbrst: () => startBB(bb.lv),
    bbx: bbTest,
    bbn: () => startBB(getNextBbIndex()),
    stkdrop: dropStackSlab,
    stkagain: startStacker,
    // Story / Contracts / Shop
    ctk: () => {
      const k = (S.ci || 0) % CQ.length;
      S.ct = { k, b: CQ[k][1]() };
      save();
      toast('Side contract accepted!');
      closePanel();
    },
    ctc: () => {
      S.bricks += 2; S.studs += 4; S.ci = (S.ci || 0) + 1; S.ct = null;
      save(); hud(); toast('Contract complete! +2 🧱 +4 🪙');
      closePanel();
    },
    chap: () => {
      S.sp = (S.sp || 0) + 1;
      S.bricks += 3 + i;
      S.studs += 4 + i * 2;
      S.score += 60;
      save(); hud(); closePanel();
      say(`Jewel ${i + 1} restored! ` + (S.sp < 6 ? `Next: ${ST[S.sp][0]}.` : 'Forge the Brick Crown in the Workshop!'), 7500);
      tone(988, 0.3, 'triangle');
    },
    equip: () => {
      const p = SHOP_PAINTS[i];
      S.cp = p.color;
      paintCar(p.color);
      save();
      toast(`Equipped ${p.label}!`);
      talk(4);
    },
    buypaint: () => {
      const p = SHOP_PAINTS[i];
      if (S.studs < p.cost) return say('Not enough golden studs yet! Collect more in races or Neon Bay.', 3500);
      S.studs -= p.cost;
      S.owned['paint_' + p.color] = 1;
      S.cp = p.color;
      paintCar(p.color);
      save(); hud();
      toast(`Purchased & equipped ${p.label}!`);
      talk(4);
    },
    buyitem: () => {
      const it = SHOP_ITEMS[i];
      if (S.studs < it.cost) return say('Not enough golden studs yet!', 3500);
      S.studs -= it.cost;
      if (it.type === 'pack') S.bricks += it.amount;
      else S.upgrades[it.id] = 1;
      save(); hud();
      toast(`Purchased: ${it.label}!`);
      talk(4);
    },
    // Mega Workshop
    bm: () => { closePanel(); assemble(true, b.dataset.b); },
    rp: () => assemble(true),
    skipasm: skipAssembly,
    nb: openModelPicker,
    tt: () => { ctx.auto ^= 1; bar(); },
    tour: () => { ctx.tour ^= 1; ctx.auto = ctx.tour; if (!ctx.tour) cam.tr = trFor(ctx.kind); bar(); },
    expl: toggleExploded,
    ins: startBuildGuide,
    nx: () => stepBuildGuide(1),
    pv: () => stepBuildGuide(-1),
    ex: () => stepBuildGuide(null),
    walk: walkInMega,
    bc: () => recolorBody(CL[i])
  };
  if (actions[a]) actions[a]();
});

/* ---------- Start Game ---------- */
function startGame(skip) {
  if (ctx.mode !== 'splash') return;
  unlockAudio();
  const spl = $('#splash');
  spl.style.opacity = '0';
  setTimeout(() => { spl.hidden = true; }, 650);
  ctx.mode = 'hub';
  modeEnteredAt = performance.now();
  cam.tr = 46;
  if (skip) cam.r = cam.tr;
  $('#hud').hidden = false;
  $('#mini').hidden = false;
  hud();
  bar();
  say(
    sharedLoaded
      ? `Loaded shared build (${sharedLoaded} bricks)! Open Free Build Yard to explore it.`
      : S.bricks
        ? 'Welcome back! Your progress & builds are saved.'
        : 'Hi, I am Brix! Tap any building or character to explore. Collect 10 bricks to unlock the Workshop!',
    6500
  );
  tone(392, 0.1, 'triangle');
  setTimeout(() => tone(587, 0.22, 'triangle'), 90);
}

$('#go').onclick = () => startGame(false);
$('#sk').onclick = () => startGame(true);

/* ---------- Main Animation Loop ---------- */
const clk = new THREE.Clock();
let hubCarAng = 0;
let fpsA = 0, fpsC = 0, autoDowngraded = false;

(function loop() {
  requestAnimationFrame(loop);
  const rawDt = clk.getDelta();
  const dt = Math.min(rawDt, 0.05);
  const t = clk.elapsedTime;

  // Smart one-time adaptive quality (ignores tab-switch spikes, respects manual High toggle!)
  if (!autoDowngraded && !S.loManual && !S.lo && ctx.mode !== 'splash' && rawDt < 0.1 && performance.now() - modeEnteredAt > 4500) {
    fpsA += rawDt;
    fpsC++;
    if (fpsA > 4.0) {
      const av = fpsA / fpsC;
      fpsA = fpsC = 0;
      if (av > 0.042) {
        autoDowngraded = true;
        S.lo = 1;
        save();
        applyPerf();
        hud();
        toast('Switched to Low graphics for smoother FPS (change anytime in ⚙️)');
      }
    }
  }

  // Update active mode physics
  if (ctx.mode === 'drive') {
    stepDrive(dt, t);
  } else {
    hubCarAng += dt * 0.55;
    ctx.car.position.set(Math.cos(hubCarAng) * 7.5, 0, Math.sin(hubCarAng) * 7.5);
    ctx.car.rotation.y = -hubCarAng - Math.PI / 2;
    ctx.car.userData.w.forEach(w => { w.rotation.z -= dt * 5; });
  }

  if (ctx.mode === 'fp') stepFp(dt);
  if (ctx.mode === 'sort') stepSort(dt);
  if (ctx.mode === 'bb') stepBB(dt);
  if (ctx.mode === 'stack') stepStacker(dt);
  if (ctx.mode === 'room') updateTrophyRoom(t);
  if (ctx.mode === 'museum') updateMuseum(t);
  stepRides(dt, t);

  ctx.mg.visible = ctx.mode === 'mega' || (ctx.mode === 'fp' && !!ctx.fpW);
  if (ctx.mode === 'mega' || asm || built) stepMega(dt, t);

  const driveSpd = ctx.mode === 'drive' ? getDriveState().v : 0;
  updateCamera(dt, t, driveSpd, trFor(ctx.kind));
  updateWorld(dt, t);
  updateEffects(dt, cam.T);
  const isMetroView = ctx.kind === 'metro' && (ctx.mode === 'mega' || (ctx.mode === 'fp' && !!ctx.fpW));
  updateLighting(t, cam.T, isMetroView);
  updateMinimap();

  R.render(sc, cm);
})();
