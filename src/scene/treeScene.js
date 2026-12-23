import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import {
  createCircularPhotoTexture,
  createOrnamentLibrary,
  MAX_ORNAMENTS,
  PHOTO_ORNAMENTS,
} from './ornaments.js';

export const GDG_COLORS = Object.freeze({
  blue: 0x4285f4,
  red: 0xea4335,
  yellow: 0xfbbc04,
  green: 0x34a853,
  navy: 0x0f2544,
  ice: 0xdbeafe,
  white: 0xffffff,
  gold: 0xf5b731,
  warmLight: 0xffe49a,
});

export const THEMES = Object.freeze({
  classic: {
    id: 'classic',
    label: '經典聖誕',
    envIntensity: 0.85,
    hemiSky: 0xe0f0ff,
    hemiGround: 0xc9dced,
    hemiIntensity: 1.05,
    keyColor: 0xfff5e4,
    keyIntensity: 2.05,
    rimColor: 0x93c5fd,
    rimIntensity: 1.15,
    fillColor: 0xeef6ff,
    fillIntensity: 0.6,
    exposure: 1.08,
    moundColor: 0xf4f9ff,
    shadowOpacity: 0.85,
    foliageRamp: [0x0b6436, 0x15803d, 0x229954, 0x34a853, 0x52c474, 0xa6e8be],
    foliageTip: 0xe0f7eb,
    tierColors: [0x0f5a33, 0x136a3c, 0x167843, 0x1a864a, 0x1e9452, 0x22a35b, 0x2cb366],
    accentPalette: [0x4285f4, 0xea4335, 0xfbbc04, 0x34a853],
    warmBulb: 0xffe49a,
    starColor: 0xffcc44,
    starEmissive: 0xf59e0b,
    starPointColor: 0xfde68a,
    snowTint: 0xffffff,
    wireColor: 0x3b6e52,
    galaxyPalette: [0x4285f4, 0xea4335, 0xfbbc04, 0x34a853, 0x7dd3a2],
    gifts: [
      { box: 0x4285f4, rib: 0xffffff },
      { box: 0xea4335, rib: 0xfde047 },
      { box: 0xfbbc04, rib: 0x0f2544 },
      { box: 0x34a853, rib: 0xffffff },
      { box: 0xf8fbff, rib: 0xea4335 },
      { box: 0xdbeafe, rib: 0x4285f4 },
      { box: 0x0f2544, rib: 0xfbbc04 },
    ],
  },
  champagne: {
    id: 'champagne',
    label: '香檳星光',
    envIntensity: 1.0,
    hemiSky: 0xfff7e6,
    hemiGround: 0xdccbb0,
    hemiIntensity: 1.05,
    keyColor: 0xffe8c2,
    keyIntensity: 2.2,
    rimColor: 0xfcd38d,
    rimIntensity: 1.2,
    fillColor: 0xfffaf0,
    fillIntensity: 0.68,
    exposure: 1.1,
    moundColor: 0xfaf3e6,
    shadowOpacity: 0.68,
    foliageRamp: [0x3c5a4a, 0x4f735e, 0x6b8f74, 0x90ad8b, 0xc9b583, 0xf2e1b8],
    foliageTip: 0xfff4d6,
    tierColors: [0x375243, 0x40604e, 0x4b6e58, 0x577c64, 0x668b72, 0x799a80, 0x94ad92],
    accentPalette: [0xd9a74a, 0xf3d48c, 0xc88a7d, 0xf7efe0],
    warmBulb: 0xfff1c9,
    starColor: 0xffe08a,
    starEmissive: 0xd99b26,
    starPointColor: 0xffe6a8,
    snowTint: 0xfff8e8,
    wireColor: 0x9c824c,
    galaxyPalette: [0xd9a74a, 0xf6d88b, 0xfff4d2, 0xd4958a, 0xb8ccb2],
    gifts: [
      { box: 0xd9a74a, rib: 0xfff8e7 },
      { box: 0xfaf3e6, rib: 0xc89236 },
      { box: 0xc99287, rib: 0xfef3c7 },
      { box: 0x5f7d69, rib: 0xf3d48c },
      { box: 0xe6d4b3, rib: 0x5c4732 },
      { box: 0xfffdf8, rib: 0xd9a74a },
      { box: 0x3b3126, rib: 0xf3d48c },
    ],
  },
  aurora: {
    id: 'aurora',
    label: '極光雪夜',
    envIntensity: 0.72,
    hemiSky: 0x3b82f6,
    hemiGround: 0x0f2544,
    hemiIntensity: 0.9,
    keyColor: 0xd8f3ff,
    keyIntensity: 1.55,
    rimColor: 0x2dd4bf,
    rimIntensity: 2.0,
    fillColor: 0x38bdf8,
    fillIntensity: 0.72,
    exposure: 1.18,
    moundColor: 0xcbe0f5,
    shadowOpacity: 0.52,
    foliageRamp: [0x064e3b, 0x0d6f5c, 0x0f9a82, 0x18c4a5, 0x38bdf8, 0xa5f3fc],
    foliageTip: 0xe0f2fe,
    tierColors: [0x063b3a, 0x074b49, 0x0a5e5a, 0x0d726b, 0x0f867b, 0x149d90, 0x1db8a6],
    accentPalette: [0x38bdf8, 0x34d399, 0x818cf8, 0xf0abfc],
    warmBulb: 0x99f6e4,
    starColor: 0xe0f2fe,
    starEmissive: 0x38bdf8,
    starPointColor: 0x7dd3fc,
    snowTint: 0xe0f2fe,
    wireColor: 0x38bdf8,
    galaxyPalette: [0x38bdf8, 0x34d399, 0x818cf8, 0xe0f2fe, 0x2dd4bf],
    gifts: [
      { box: 0x1d4ed8, rib: 0x7dd3fc },
      { box: 0x0d9488, rib: 0xe0f2fe },
      { box: 0x4f46e5, rib: 0x99f6e4 },
      { box: 0x1e293b, rib: 0x38bdf8 },
      { box: 0xdbeafe, rib: 0x0284c7 },
      { box: 0x0f766e, rib: 0xa5b4fc },
      { box: 0x312e81, rib: 0x34d399 },
    ],
  },
  pink: {
    id: 'pink',
    label: '粉紅愛心',
    envIntensity: 0.92,
    hemiSky: 0xfff0f6,
    hemiGround: 0xf2c6d9,
    hemiIntensity: 1.08,
    keyColor: 0xfff5f8,
    keyIntensity: 2.0,
    rimColor: 0xf9a8d4,
    rimIntensity: 1.25,
    fillColor: 0xfdebf2,
    fillIntensity: 0.7,
    exposure: 1.06,
    moundColor: 0xfff5f9,
    shadowOpacity: 0.62,
    foliageRamp: [0xd685a8, 0xe7a2bf, 0xf2bdd3, 0xf9d4e3, 0xfde5ef, 0xfff2f7],
    foliageTip: 0xfff5f9,
    tierColors: [0xc67698, 0xd487a8, 0xe09bb8, 0xeaafc8, 0xf1c2d6, 0xf5cde0, 0xf9d4e3],
    accentPalette: [0xea4335, 0xfbbc04, 0xffffff, 0xf472b6],
    warmBulb: 0xffe4ec,
    starColor: 0xffe066,
    starEmissive: 0xf59e0b,
    starPointColor: 0xfde68a,
    snowTint: 0xfff0f5,
    wireColor: 0xb9688b,
    galaxyPalette: [0xf9d4e3, 0xf472b6, 0xffe49a, 0xffffff, 0xfda4af],
    gifts: [
      { box: 0xf9d4e3, rib: 0xea4335 },
      { box: 0xea4335, rib: 0xfff0f5 },
      { box: 0xffffff, rib: 0xf472b6 },
      { box: 0xf472b6, rib: 0xffe066 },
      { box: 0xfdebf2, rib: 0x34a853 },
      { box: 0xfbbc04, rib: 0xffffff },
      { box: 0x9d174d, rib: 0xf9d4e3 },
    ],
  },
});

const DEFAULT_CAMERA_POS = new THREE.Vector3(0, 3.3, 11.6);
const DEFAULT_TARGET = new THREE.Vector3(0, 2.55, 0);

// Reusable math helpers outside render loop (zero GC churn)
const _tempObj = new THREE.Object3D();
const _tempColor = new THREE.Color();
const _tempColorB = new THREE.Color();
const _vec3 = new THREE.Vector3();

function detectSoftwareWebGL() {
  try {
    const probeCanvas = document.createElement('canvas');
    const gl = probeCanvas.getContext('webgl2') || probeCanvas.getContext('webgl');
    if (!gl) return true;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param) || '');
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
  } catch {
    return true;
  }
}

function mulberry32(seed) {
  let a = seed >>> 0;
  return function nextRandom() {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function createRadialTexture(innerColor, midColor, outerColor, size = 128) {
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (!ctx) return new THREE.CanvasTexture(canvas);
  const half = size / 2;
  const grad = ctx.createRadialGradient(half, half, 0, half, half, half);
  grad.addColorStop(0, innerColor);
  grad.addColorStop(0.42, midColor);
  grad.addColorStop(1, outerColor);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createSnowflakeTexture(size = 96) {
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (!ctx) return new THREE.CanvasTexture(canvas);
  const c = size / 2;
  ctx.clearRect(0, 0, size, size);

  const glow = ctx.createRadialGradient(c, c, 0, c, c, c * 0.9);
  glow.addColorStop(0, 'rgba(255, 255, 255, 0.96)');
  glow.addColorStop(0.35, 'rgba(186, 220, 255, 0.65)');
  glow.addColorStop(1, 'rgba(186, 220, 255, 0)');
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(c, c, c * 0.9, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = 'rgba(255, 255, 255, 0.94)';
  ctx.lineWidth = 2.6;
  ctx.lineCap = 'round';
  for (let i = 0; i < 6; i++) {
    const angle = (i * Math.PI) / 3;
    ctx.beginPath();
    ctx.moveTo(c, c);
    ctx.lineTo(c + Math.cos(angle) * c * 0.56, c + Math.sin(angle) * c * 0.56);
    ctx.stroke();

    const bx = c + Math.cos(angle) * c * 0.34;
    const by = c + Math.sin(angle) * c * 0.34;
    const arm = c * 0.14;
    for (const side of [-1, 1]) {
      const a = angle + side * 0.72;
      ctx.beginPath();
      ctx.moveTo(bx, by);
      ctx.lineTo(bx + Math.cos(a) * arm, by + Math.sin(a) * arm);
      ctx.stroke();
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createAppleSnowTexture(size = 160) {
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (!ctx) return new THREE.CanvasTexture(canvas);

  const cx = size / 2;
  const cy = size * 0.56;
  const r = size * 0.31;

  // Soft white glow halo so red apples read crisply against #f9d4e3 foliage
  ctx.save();
  ctx.beginPath();
  ctx.arc(cx, cy - size * 0.02, r * 1.32, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(255, 252, 253, 0.88)';
  ctx.fill();
  ctx.restore();

  // Plump apple body (subtle dual lobes)
  const appleGrad = ctx.createRadialGradient(
    cx - r * 0.32,
    cy - r * 0.32,
    r * 0.12,
    cx,
    cy + r * 0.05,
    r * 1.25
  );
  appleGrad.addColorStop(0, '#ff6b63');
  appleGrad.addColorStop(0.5, '#ea4335');
  appleGrad.addColorStop(1, '#b31b1b');

  ctx.save();
  ctx.fillStyle = appleGrad;
  ctx.beginPath();
  ctx.moveTo(cx, cy - r * 0.72);
  ctx.bezierCurveTo(cx + r * 0.72, cy - r * 1.08, cx + r * 1.26, cy - r * 0.15, cx + r * 0.82, cy + r * 0.65);
  ctx.bezierCurveTo(cx + r * 0.52, cy + r * 1.08, cx + r * 0.12, cy + r * 0.94, cx, cy + r * 0.86);
  ctx.bezierCurveTo(cx - r * 0.12, cy + r * 0.94, cx - r * 0.52, cy + r * 1.08, cx - r * 0.82, cy + r * 0.65);
  ctx.bezierCurveTo(cx - r * 1.26, cy - r * 0.15, cx - r * 0.72, cy - r * 1.08, cx, cy - r * 0.72);
  ctx.closePath();
  ctx.fill();

  // Glossy specular shine
  ctx.fillStyle = 'rgba(255, 255, 255, 0.58)';
  ctx.beginPath();
  ctx.ellipse(cx - r * 0.42, cy - r * 0.28, r * 0.16, r * 0.3, -0.45, 0, Math.PI * 2);
  ctx.fill();

  // Stem
  ctx.strokeStyle = '#6d4124';
  ctx.lineWidth = Math.max(4, size * 0.042);
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(cx, cy - r * 0.68);
  ctx.quadraticCurveTo(cx + r * 0.08, cy - r * 1.15, cx + r * 0.22, cy - r * 1.22);
  ctx.stroke();

  // Green leaf
  ctx.fillStyle = '#34a853';
  ctx.beginPath();
  ctx.moveTo(cx + r * 0.08, cy - r * 0.98);
  ctx.quadraticCurveTo(cx + r * 0.68, cy - r * 1.32, cx + r * 0.74, cy - r * 0.78);
  ctx.quadraticCurveTo(cx + r * 0.32, cy - r * 0.64, cx + r * 0.08, cy - r * 0.98);
  ctx.closePath();
  ctx.fill();
  ctx.restore();

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createStarFlareTexture(size = 256) {
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (!ctx) return new THREE.CanvasTexture(canvas);
  const c = size / 2;

  const halo = ctx.createRadialGradient(c, c, 0, c, c, c);
  halo.addColorStop(0, 'rgba(255, 250, 232, 0.96)');
  halo.addColorStop(0.24, 'rgba(255, 232, 168, 0.56)');
  halo.addColorStop(0.54, 'rgba(255, 224, 150, 0.15)');
  halo.addColorStop(1, 'rgba(255, 224, 150, 0)');
  ctx.fillStyle = halo;
  ctx.fillRect(0, 0, size, size);

  ctx.save();
  ctx.translate(c, c);
  for (let i = 0; i < 4; i++) {
    ctx.rotate(Math.PI / 4);
    const spikeLen = i % 2 === 0 ? c * 0.9 : c * 0.52;
    const spikeW = i % 2 === 0 ? 5.5 : 3.2;
    const sg = ctx.createLinearGradient(-spikeLen, 0, spikeLen, 0);
    sg.addColorStop(0, 'rgba(255, 245, 214, 0)');
    sg.addColorStop(0.5, 'rgba(255, 252, 238, 0.78)');
    sg.addColorStop(1, 'rgba(255, 245, 214, 0)');
    ctx.fillStyle = sg;
    ctx.beginPath();
    ctx.ellipse(0, 0, spikeLen, spikeW, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function getTreeRadiusAtHeight(y, treeBaseY = 0.58, treeHeight = 4.62) {
  const t = THREE.MathUtils.clamp((y - treeBaseY) / treeHeight, 0, 1);
  const baseProfile = Math.pow(1 - t, 0.88) * 1.98 + 0.08 * (1 - t);
  const tierWave = 1 + 0.18 * Math.sin(t * Math.PI * 7.0 + 0.3) * (1 - t * 0.55);
  return baseProfile * tierWave;
}

function createStarShape(outerR = 0.46, innerR = 0.21, points = 5) {
  const shape = new THREE.Shape();
  for (let i = 0; i < points * 2; i++) {
    const r = i % 2 === 0 ? outerR : innerR;
    const angle = (i * Math.PI) / points - Math.PI / 2;
    const x = Math.cos(angle) * r;
    const y = Math.sin(angle) * r;
    if (i === 0) shape.moveTo(x, y);
    else shape.lineTo(x, y);
  }
  shape.closePath();
  return shape;
}

function createGiftBox({ width, height, depth, boxColor, ribbonColor, disposables }) {
  const group = new THREE.Group();

  const boxMat = new THREE.MeshStandardMaterial({
    color: boxColor,
    roughness: 0.78,
    metalness: 0.04,
  });
  const ribbonMat = new THREE.MeshStandardMaterial({
    color: ribbonColor,
    roughness: 0.28,
    metalness: 0.18,
  });
  disposables.push(boxMat, ribbonMat);

  const bodyGeo = new THREE.BoxGeometry(width, height, depth);
  const body = new THREE.Mesh(bodyGeo, boxMat);
  body.position.y = height / 2;
  body.castShadow = true;
  body.receiveShadow = true;
  group.add(body);
  disposables.push(bodyGeo);

  const lidH = Math.max(0.08, height * 0.22);
  const lidPad = 0.045;
  const lidGeo = new THREE.BoxGeometry(width + lidPad, lidH, depth + lidPad);
  const lid = new THREE.Mesh(lidGeo, boxMat);
  lid.position.y = height - lidH * 0.35;
  lid.castShadow = true;
  lid.receiveShadow = true;
  group.add(lid);
  disposables.push(lidGeo);

  const bandThick = Math.min(width, depth) * 0.18;
  const bandH = height + lidH * 0.18 + 0.012;
  const bandGeoX = new THREE.BoxGeometry(width + lidPad + 0.02, bandH, bandThick);
  const bandX = new THREE.Mesh(bandGeoX, ribbonMat);
  bandX.position.y = bandH / 2;
  bandX.castShadow = true;
  group.add(bandX);

  const bandGeoZ = new THREE.BoxGeometry(bandThick, bandH, depth + lidPad + 0.02);
  const bandZ = new THREE.Mesh(bandGeoZ, ribbonMat);
  bandZ.position.y = bandH / 2;
  bandZ.castShadow = true;
  group.add(bandZ);
  disposables.push(bandGeoX, bandGeoZ);

  const bowTopY = height + lidH * 0.15 + 0.02;
  const loopGeo = new THREE.TorusGeometry(Math.min(width, depth) * 0.16, 0.026, 10, 22);
  const knotGeo = new THREE.SphereGeometry(0.042, 12, 12);
  disposables.push(loopGeo, knotGeo);

  const knot = new THREE.Mesh(knotGeo, ribbonMat);
  knot.position.y = bowTopY + 0.022;
  knot.scale.set(1.15, 0.75, 1.15);
  group.add(knot);

  for (let i = 0; i < 4; i++) {
    const loop = new THREE.Mesh(loopGeo, ribbonMat);
    const angle = (i * Math.PI) / 2 + Math.PI / 4;
    const dist = Math.min(width, depth) * 0.13;
    loop.position.set(Math.cos(angle) * dist, bowTopY + 0.055, Math.sin(angle) * dist);
    loop.rotation.y = -angle;
    loop.rotation.x = 0.58;
    loop.scale.set(1.15, 0.78, 0.85);
    loop.castShadow = true;
    group.add(loop);
  }

  return { group, boxMat, ribbonMat };
}

/**
 * Mounts the Gesture Tree 3D scene with smooth galaxy morph, snow, lighting, and theme controls.
 * @param {HTMLElement} container
 * @param {object} [options]
 * @param {(reason: string) => void} [options.onContextLost]
 * @param {() => void} [options.onContextRestored]
 */
export function createGestureTreeScene(container, options = {}) {
  const isSoftwareGl = detectSoftwareWebGL();
  const isCompactViewport = window.innerWidth < 768;

  const reducedMotionQuery =
    typeof window !== 'undefined' && window.matchMedia
      ? window.matchMedia('(prefers-reduced-motion: reduce)')
      : null;

  const rng = mulberry32(20261225);
  const disposables = [];

  const initialTheme = THEMES.classic;

  const state = {
    autoRotate: !(reducedMotionQuery?.matches) && !isSoftwareGl,
    lightsGlowing: true,
    snowEnabled: true,
    mode: 'tree', // 'tree' | 'galaxy'
    themeId: 'classic',
    reducedMotion: Boolean(reducedMotionQuery?.matches),
    disposed: false,
    userInteracting: false,
    resumeAutoRotateAt: 0,
    resettingCamera: false,
    contextLost: false,
    // Gesture knob rotation velocity & smooth deceleration
    gestureVelocity: 0,
    gestureDamping: 4.8,
    gestureEngaged: false,
    gestureLastDeltaAt: 0,
    // Open-palm wind & snow dynamics (smoothly relaxed when hand leaves)
    gestureWindTarget: 0,
    gestureWindCurrent: 0,
    gestureSnowBoostTarget: 0,
    gestureSnowBoostCurrent: 0,
    gestureWindActive: false,
    // Smoothly damped animation scalars
    scatter: 0, // 0 = tree, 1 = galaxy
    lightLevel: 1, // 0.18 = dimmed, 1 = bright
    snowOpacity: 1, // 0 = off, 1 = falling
    appleSnowMix: 0, // 0 = white + photo snow, 1 = apple snow (pink mode)
    themeDirty: true,
    // Active damped color targets
    targetHemiSky: new THREE.Color(initialTheme.hemiSky),
    targetHemiGround: new THREE.Color(initialTheme.hemiGround),
    targetKeyColor: new THREE.Color(initialTheme.keyColor),
    targetRimColor: new THREE.Color(initialTheme.rimColor),
    targetFillColor: new THREE.Color(initialTheme.fillColor),
    targetMoundColor: new THREE.Color(initialTheme.moundColor),
    targetStarColor: new THREE.Color(initialTheme.starColor),
    targetStarEmissive: new THREE.Color(initialTheme.starEmissive),
    targetStarPointColor: new THREE.Color(initialTheme.starPointColor),
    targetSnowTint: new THREE.Color(initialTheme.snowTint),
    targetWireColor: new THREE.Color(initialTheme.wireColor),
    targetTierColors: initialTheme.tierColors.map((c) => new THREE.Color(c)),
    targetAccentColors: initialTheme.accentPalette.map((c) => new THREE.Color(c)),
    targetWarmBulb: new THREE.Color(initialTheme.warmBulb),
    targetGiftColors: initialTheme.gifts.map((g) => ({
      box: new THREE.Color(g.box),
      rib: new THREE.Color(g.rib),
    })),
    activeTheme: initialTheme,
  };

  // --- Renderer ---
  const renderer = new THREE.WebGLRenderer({
    antialias: !isSoftwareGl,
    alpha: true,
    powerPreference: 'high-performance',
  });
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = initialTheme.exposure;
  renderer.setClearColor(0x000000, 0);
  renderer.setPixelRatio(
    isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, isCompactViewport ? 1.5 : 2)
  );
  renderer.shadowMap.enabled = !isSoftwareGl;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.domElement.style.display = 'block';
  renderer.domElement.style.width = '100%';
  renderer.domElement.style.height = '100%';
  renderer.domElement.style.touchAction = 'none';
  renderer.domElement.setAttribute('aria-label', '可拖曳旋轉的 3D 粒子聖誕樹場景');
  container.appendChild(renderer.domElement);

  const initialWidth = Math.max(container.clientWidth, 1);
  const initialHeight = Math.max(container.clientHeight, 1);
  renderer.setSize(initialWidth, initialHeight, false);

  // --- Scene & Camera ---
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(40, initialWidth / initialHeight, 0.1, 80);
  camera.position.copy(DEFAULT_CAMERA_POS);
  if (isCompactViewport) {
    camera.position.set(0, 3.25, 13.4);
  }

  // --- Studio Environment Reflections ---
  const pmremGenerator = new THREE.PMREMGenerator(renderer);
  const roomEnv = new RoomEnvironment();
  const envTarget = pmremGenerator.fromScene(roomEnv, 0.04);
  scene.environment = envTarget.texture;
  scene.environmentIntensity = initialTheme.envIntensity;
  pmremGenerator.dispose();
  roomEnv.dispose();
  disposables.push(envTarget);

  // --- Lighting Rig ---
  const hemiLight = new THREE.HemisphereLight(
    initialTheme.hemiSky,
    initialTheme.hemiGround,
    initialTheme.hemiIntensity
  );
  scene.add(hemiLight);

  const keyLight = new THREE.DirectionalLight(initialTheme.keyColor, initialTheme.keyIntensity);
  keyLight.position.set(5.5, 9.5, 6.2);
  if (!isSoftwareGl) {
    keyLight.castShadow = true;
    keyLight.shadow.mapSize.set(1024, 1024);
    keyLight.shadow.camera.near = 2;
    keyLight.shadow.camera.far = 22;
    const d = 4.6;
    keyLight.shadow.camera.left = -d;
    keyLight.shadow.camera.right = d;
    keyLight.shadow.camera.top = d;
    keyLight.shadow.camera.bottom = -d;
    keyLight.shadow.bias = -0.0005;
    keyLight.shadow.normalBias = 0.025;
  }
  scene.add(keyLight);

  const rimLight = new THREE.DirectionalLight(initialTheme.rimColor, initialTheme.rimIntensity);
  rimLight.position.set(-6.0, 5.2, -5.5);
  scene.add(rimLight);

  const fillLight = new THREE.DirectionalLight(initialTheme.fillColor, initialTheme.fillIntensity);
  fillLight.position.set(-4.5, 2.2, 5.0);
  scene.add(fillLight);

  const starPointLight = new THREE.PointLight(initialTheme.starPointColor, 3.6, 6.0, 1.6);
  starPointLight.position.set(0, 5.55, 0.2);
  scene.add(starPointLight);

  // --- OrbitControls (Smooth Horizontal Drag & Touch) ---
  const controls = new OrbitControls(camera, renderer.domElement);
  controls.target.copy(DEFAULT_TARGET);
  controls.enableDamping = !isSoftwareGl;
  controls.dampingFactor = 0.06;
  controls.enablePan = false;
  controls.enableZoom = true;
  controls.minDistance = 5.4;
  controls.maxDistance = 16.5;
  controls.minPolarAngle = Math.PI * 0.18;
  controls.maxPolarAngle = Math.PI * 0.52;
  controls.rotateSpeed = 0.72;
  controls.zoomSpeed = 0.75;
  controls.update();

  const heroGroup = new THREE.Group();
  scene.add(heroGroup);

  // --- User-Placed 3D Ornaments System ---
  const ornamentLib = createOrnamentLibrary();
  disposables.push(ornamentLib);

  const userOrnamentsGroup = new THREE.Group();
  heroGroup.add(userOrnamentsGroup);
  const placedOrnaments = [];
  let autoPlaceIndex = 0;

  // Invisible hit-proxy cone inside heroGroup for accurate 3D raycast placement
  const hitConeGeo = new THREE.ConeGeometry(2.15, 4.75, 24, 1, false);
  const hitConeMat = new THREE.MeshBasicMaterial({ visible: false });
  const hitCone = new THREE.Mesh(hitConeGeo, hitConeMat);
  hitCone.position.y = 0.58 + 4.75 / 2;
  heroGroup.add(hitCone);
  disposables.push(hitConeGeo, hitConeMat);

  const raycaster = new THREE.Raycaster();
  const pointerNdc = new THREE.Vector2();
  let selectedOrnamentType = 'bauble';
  let tapStartX = 0;
  let tapStartY = 0;
  let tapStartTime = 0;

  function notifyOrnamentCount() {
    if (typeof options.onOrnamentCountChange === 'function') {
      options.onOrnamentCountChange(placedOrnaments.length, MAX_ORNAMENTS);
    }
  }

  function addOrnamentAtLocalPoint(type, localPoint) {
    if (placedOrnaments.length >= MAX_ORNAMENTS) {
      if (typeof options.onOrnamentLimit === 'function') {
        options.onOrnamentLimit(MAX_ORNAMENTS);
      }
      return false;
    }

    const ornamentType = type || selectedOrnamentType || 'bauble';
    const clampedY = THREE.MathUtils.clamp(localPoint.y, 0.85, 4.82);
    const angle = Math.atan2(localPoint.z, localPoint.x);
    const surfaceR = getTreeRadiusAtHeight(clampedY, 0.58, 4.62) * 1.07;

    const tx = Math.cos(angle) * surfaceR;
    const ty = clampedY;
    const tz = Math.sin(angle) * surfaceR;

    const variant = placedOrnaments.length;
    const mesh = ornamentLib.build(ornamentType, variant);
    const targetScale = 1.08 + (variant % 3) * 0.08;
    const outwardRotY = Math.atan2(tx, tz);
    mesh.position.set(tx, ty, tz);
    mesh.rotation.y = outwardRotY;
    mesh.scale.setScalar(0.01); // Smooth pop-in scale
    userOrnamentsGroup.add(mesh);

    // Floating galaxy coordinates for scatter morph
    const gAngle = angle + 0.8;
    const gR = 2.0 + (variant % 5) * 0.55;
    placedOrnaments.push({
      mesh,
      type: ornamentType,
      tx,
      ty,
      tz,
      gx: Math.cos(gAngle) * gR,
      gy: 2.6 + Math.sin(variant * 1.7) * 1.45,
      gz: Math.sin(gAngle) * gR,
      baseRotY: outwardRotY,
      phase: variant * 0.9,
      targetScale,
      currentScale: 0.01,
    });

    notifyOrnamentCount();
    return true;
  }

  function hangOrnamentAuto(type) {
    if (placedOrnaments.length >= MAX_ORNAMENTS) {
      if (typeof options.onOrnamentLimit === 'function') {
        options.onOrnamentLimit(MAX_ORNAMENTS);
      }
      return false;
    }
    const idx = autoPlaceIndex++;
    // Golden-angle vertical & radial spiral facing viewer smoothly
    const heightT = 0.14 + ((idx * 0.31) % 0.72);
    const y = 0.58 + heightT * 4.42;
    const angle = idx * 2.39996 + (heroGroup.rotation.y * -1);
    const r = getTreeRadiusAtHeight(y, 0.58, 4.62) * 1.07;
    const localPt = new THREE.Vector3(Math.cos(angle) * r, y, Math.sin(angle) * r);
    return addOrnamentAtLocalPoint(type || selectedOrnamentType, localPt);
  }

  function clearAllOrnaments() {
    while (placedOrnaments.length > 0) {
      const entry = placedOrnaments.pop();
      userOrnamentsGroup.remove(entry.mesh);
    }
    autoPlaceIndex = 0;
    notifyOrnamentCount();
  }

  // Floating 3D ornament preview that follows thumb+index pinch in mid-air
  let pinchPreviewMesh = null;
  let pinchPreviewType = null;
  let pinchPreviewActive = false;
  const pinchPreviewTargetPos = new THREE.Vector3(0, 2.7, 2.4);

  function mapNormToTreeSnapLocal(normPt) {
    // Forgiving screen-space mapping centered around the tree
    const clampedX = THREE.MathUtils.clamp((normPt.x - 0.5) * 4.4, -2.15, 2.15);
    const clampedY = THREE.MathUtils.clamp(5.15 - normPt.y * 4.4, 0.9, 4.78);
    const radius = getTreeRadiusAtHeight(clampedY, 0.58, 4.62) * 1.07;

    // Project onto front-facing hemisphere of tree cone in world coordinates, then convert to heroGroup local space
    const horiz = THREE.MathUtils.clamp(clampedX / Math.max(radius, 0.35), -0.92, 0.92);
    const worldX = horiz * radius;
    const worldZ = Math.sqrt(Math.max(0.05, 1 - horiz * horiz)) * radius;
    const worldPt = new THREE.Vector3(worldX, clampedY, worldZ);
    return heroGroup.worldToLocal(worldPt);
  }

  function updatePinchPreview(normPt, type) {
    if (!normPt) {
      pinchPreviewActive = false;
      if (pinchPreviewMesh) pinchPreviewMesh.visible = false;
      return;
    }
    const desiredType = type || selectedOrnamentType || 'bauble';
    if (!pinchPreviewMesh || pinchPreviewType !== desiredType) {
      if (pinchPreviewMesh) scene.remove(pinchPreviewMesh);
      pinchPreviewMesh = ornamentLib.build(desiredType, placedOrnaments.length);
      pinchPreviewType = desiredType;
      pinchPreviewMesh.scale.setScalar(1.38);
      scene.add(pinchPreviewMesh);
    }
    pinchPreviewActive = true;
    pinchPreviewMesh.visible = true;
    const wx = THREE.MathUtils.clamp((normPt.x - 0.5) * 5.2, -2.8, 2.8);
    const wy = THREE.MathUtils.clamp(5.25 - normPt.y * 4.6, 0.85, 5.1);
    pinchPreviewTargetPos.set(wx, wy, 2.65);
  }

  function dropPinchOrnament(normPt, type) {
    pinchPreviewActive = false;
    if (pinchPreviewMesh) pinchPreviewMesh.visible = false;
    if (!normPt) return false;
    if (state.mode === 'galaxy') {
      state.mode = 'tree';
    }
    const localPt = mapNormToTreeSnapLocal(normPt);
    return addOrnamentAtLocalPoint(type || selectedOrnamentType, localPt);
  }

  // --- 1. Ground Contact Shadow & Snowy Plinth ---
  const shadowTex = createRadialTexture(
    'rgba(15, 37, 68, 0.24)',
    'rgba(15, 37, 68, 0.09)',
    'rgba(15, 37, 68, 0.0)',
    256
  );
  disposables.push(shadowTex);
  const shadowPlaneGeo = new THREE.PlaneGeometry(7.2, 7.2);
  const shadowPlaneMat = new THREE.MeshBasicMaterial({
    map: shadowTex,
    transparent: true,
    depthWrite: false,
    opacity: initialTheme.shadowOpacity,
  });
  const shadowPlane = new THREE.Mesh(shadowPlaneGeo, shadowPlaneMat);
  shadowPlane.rotation.x = -Math.PI / 2;
  shadowPlane.position.y = -0.025;
  heroGroup.add(shadowPlane);
  disposables.push(shadowPlaneGeo, shadowPlaneMat);

  const moundProfile = [
    new THREE.Vector2(0.0, 0.14),
    new THREE.Vector2(0.9, 0.135),
    new THREE.Vector2(1.75, 0.105),
    new THREE.Vector2(2.45, 0.055),
    new THREE.Vector2(2.75, 0.0),
    new THREE.Vector2(2.72, -0.03),
    new THREE.Vector2(0.0, -0.03),
  ];
  const moundGeo = new THREE.LatheGeometry(moundProfile, 56);
  const moundMat = new THREE.MeshStandardMaterial({
    color: initialTheme.moundColor,
    roughness: 0.9,
    metalness: 0.02,
  });
  const mound = new THREE.Mesh(moundGeo, moundMat);
  mound.receiveShadow = true;
  heroGroup.add(mound);
  disposables.push(moundGeo, moundMat);

  const plinthArcs = [];
  const arcRadius = 2.79;
  for (let i = 0; i < 4; i++) {
    const startAngle = i * (Math.PI / 2) + 0.09;
    const arcLen = Math.PI / 2 - 0.18;
    const arcGeo = new THREE.TorusGeometry(arcRadius, 0.024, 8, 36, arcLen);
    const arcMat = new THREE.MeshStandardMaterial({
      color: initialTheme.accentPalette[i],
      roughness: 0.35,
      metalness: 0.25,
    });
    const arc = new THREE.Mesh(arcGeo, arcMat);
    arc.rotation.x = Math.PI / 2;
    arc.rotation.z = startAngle;
    arc.position.y = 0.012;
    heroGroup.add(arc);
    plinthArcs.push(arcMat);
    disposables.push(arcGeo, arcMat);
  }

  // --- 2. Solid Core Group (scales/fades softly during galaxy scatter) ---
  const solidTreeGroup = new THREE.Group();
  heroGroup.add(solidTreeGroup);

  const trunkProfile = [
    new THREE.Vector2(0.32, 0.0),
    new THREE.Vector2(0.27, 0.25),
    new THREE.Vector2(0.23, 0.7),
    new THREE.Vector2(0.18, 1.35),
    new THREE.Vector2(0.0, 1.35),
  ];
  const trunkGeo = new THREE.LatheGeometry(trunkProfile, 16);
  const trunkMat = new THREE.MeshStandardMaterial({
    color: 0x6b442a,
    roughness: 0.92,
    metalness: 0.02,
    transparent: true,
    opacity: 1,
  });
  const trunk = new THREE.Mesh(trunkGeo, trunkMat);
  trunk.position.y = 0.05;
  trunk.castShadow = true;
  trunk.receiveShadow = true;
  solidTreeGroup.add(trunk);
  disposables.push(trunkGeo, trunkMat);

  const tierMats = [];
  const snowLipMats = [];
  const tierCount = 7;
  const treeBaseY = 0.58;
  const treeHeight = 4.62;
  for (let i = 0; i < tierCount; i++) {
    const t0 = i / tierCount;
    const tierY = treeBaseY + t0 * treeHeight * 0.89;
    const tierH = treeHeight * (0.28 - t0 * 0.015);
    const tierR = getTreeRadiusAtHeight(tierY + tierH * 0.14, treeBaseY, treeHeight) * 0.81;

    const coneGeo = new THREE.ConeGeometry(Math.max(tierR, 0.18), tierH, 24, 1, false);
    const coneMat = new THREE.MeshStandardMaterial({
      color: initialTheme.tierColors[i],
      roughness: 0.84,
      metalness: 0.04,
      transparent: true,
      opacity: 1,
    });
    const cone = new THREE.Mesh(coneGeo, coneMat);
    cone.position.y = tierY + tierH * 0.5;
    cone.rotation.y = (i * Math.PI) / 7;
    cone.castShadow = true;
    cone.receiveShadow = true;
    solidTreeGroup.add(cone);
    tierMats.push(coneMat);
    disposables.push(coneGeo, coneMat);

    if (i < tierCount - 1) {
      const snowLipGeo = new THREE.ConeGeometry(
        Math.max(tierR * 1.015, 0.2),
        tierH * 0.22,
        24,
        1,
        true
      );
      const snowLipMat = new THREE.MeshStandardMaterial({
        color: 0xe6f4ec,
        roughness: 0.88,
        metalness: 0.0,
        transparent: true,
        opacity: 0.34,
        side: THREE.DoubleSide,
      });
      const lip = new THREE.Mesh(snowLipGeo, snowLipMat);
      lip.position.y = tierY + tierH * 0.11;
      solidTreeGroup.add(lip);
      snowLipMats.push(snowLipMat);
      disposables.push(snowLipGeo, snowLipMat);
    }
  }

  // --- 3. Hero Particle Tree + Galaxy Target Positions ---
  const leafCount = isCompactViewport ? 2200 : 3800;
  const leafPos = new Float32Array(leafCount * 3);
  const leafTreePos = new Float32Array(leafCount * 3);
  const leafGalaxyPos = new Float32Array(leafCount * 3);
  const leafColors = new Float32Array(leafCount * 3);
  const leafShellFactor = new Float32Array(leafCount);
  const leafPhases = new Float32Array(leafCount);
  const leafTipFlag = new Uint8Array(leafCount);

  for (let i = 0; i < leafCount; i++) {
    const u = rng();
    const t = 1 - Math.pow(u, 0.62);
    const y = treeBaseY + t * treeHeight;
    const outerR = getTreeRadiusAtHeight(y, treeBaseY, treeHeight);
    const angle = rng() * Math.PI * 2;
    const shell = 0.68 + Math.pow(rng(), 0.45) * 0.42;
    const r = outerR * shell;
    const droop = Math.max(0, shell - 0.78) * 0.24 * (1 - t * 0.65);

    const tx = Math.cos(angle) * r;
    const ty = y - droop;
    const tz = Math.sin(angle) * r;
    leafTreePos[i * 3] = tx;
    leafTreePos[i * 3 + 1] = ty;
    leafTreePos[i * 3 + 2] = tz;
    leafPos[i * 3] = tx;
    leafPos[i * 3 + 1] = ty;
    leafPos[i * 3 + 2] = tz;

    // Sculpted 3-arm tilted spiral galaxy coordinates around tree center
    const arm = i % 3;
    const armBaseAngle = (arm * Math.PI * 2) / 3;
    const gDist = 0.9 + Math.pow(rng(), 0.68) * 4.55;
    const swirl = armBaseAngle + gDist * 0.78 + (rng() - 0.5) * 0.92;
    const flatY = (rng() - 0.5) * (0.35 + (1 - gDist / 5.5) * 1.45);
    // Gentle diagonal galactic tilt
    const gx = Math.cos(swirl) * gDist;
    const gz = Math.sin(swirl) * gDist;
    const tilt = 0.34;
    const gy = 2.68 + flatY * Math.cos(tilt) + gz * Math.sin(tilt);
    const gzTilted = gz * Math.cos(tilt) - flatY * Math.sin(tilt);

    leafGalaxyPos[i * 3] = gx;
    leafGalaxyPos[i * 3 + 1] = gy;
    leafGalaxyPos[i * 3 + 2] = gzTilted;

    leafShellFactor[i] = shell;
    leafTipFlag[i] = shell > 1.0 && rng() > 0.72 ? 1 : 0;
    leafPhases[i] = rng() * Math.PI * 2;
  }

  const leafGeo = new THREE.BufferGeometry();
  leafGeo.setAttribute('position', new THREE.BufferAttribute(leafPos, 3));
  leafGeo.setAttribute('color', new THREE.BufferAttribute(leafColors, 3));

  const leafSpriteTex = createRadialTexture(
    'rgba(255, 255, 255, 1.0)',
    'rgba(255, 255, 255, 0.86)',
    'rgba(255, 255, 255, 0.0)',
    64
  );
  disposables.push(leafGeo, leafSpriteTex);

  const leafMat = new THREE.PointsMaterial({
    size: isCompactViewport ? 0.145 : 0.13,
    map: leafSpriteTex,
    vertexColors: true,
    transparent: true,
    alphaTest: 0.06,
    depthWrite: false,
    opacity: 0.96,
    sizeAttenuation: true,
  });
  disposables.push(leafMat);

  const treeParticles = new THREE.Points(leafGeo, leafMat);
  treeParticles.frustumCulled = false;
  heroGroup.add(treeParticles);

  // Shimmer micro-particles woven around the tree and drifting wider in galaxy mode
  const shimmerCount = isCompactViewport ? 100 : 160;
  const shimmerPos = new Float32Array(shimmerCount * 3);
  const shimmerTreePos = new Float32Array(shimmerCount * 3);
  const shimmerGalaxyPos = new Float32Array(shimmerCount * 3);
  const shimmerColors = new Float32Array(shimmerCount * 3);
  const shimmerPhases = new Float32Array(shimmerCount);
  const shimmerColorIndex = new Uint8Array(shimmerCount);

  for (let i = 0; i < shimmerCount; i++) {
    const t = Math.pow(rng(), 0.78);
    const y = treeBaseY + 0.15 + t * (treeHeight - 0.1);
    const r = getTreeRadiusAtHeight(y, treeBaseY, treeHeight) * (1.03 + rng() * 0.28);
    const angle = rng() * Math.PI * 2;
    const tx = Math.cos(angle) * r;
    const tz = Math.sin(angle) * r;
    shimmerTreePos[i * 3] = tx;
    shimmerTreePos[i * 3 + 1] = y;
    shimmerTreePos[i * 3 + 2] = tz;
    shimmerPos[i * 3] = tx;
    shimmerPos[i * 3 + 1] = y;
    shimmerPos[i * 3 + 2] = tz;

    // Wide spherical stardust shell in galaxy mode
    const phi = Math.acos(2 * rng() - 1);
    const theta = rng() * Math.PI * 2;
    const gr = 2.6 + rng() * 3.8;
    shimmerGalaxyPos[i * 3] = Math.sin(phi) * Math.cos(theta) * gr;
    shimmerGalaxyPos[i * 3 + 1] = 2.7 + Math.cos(phi) * gr * 0.68;
    shimmerGalaxyPos[i * 3 + 2] = Math.sin(phi) * Math.sin(theta) * gr;

    shimmerColorIndex[i] = i % 5; // 4 = warm bulb, 0..3 = palette
    shimmerPhases[i] = rng() * Math.PI * 2;
  }

  const shimmerGeo = new THREE.BufferGeometry();
  shimmerGeo.setAttribute('position', new THREE.BufferAttribute(shimmerPos, 3));
  shimmerGeo.setAttribute('color', new THREE.BufferAttribute(shimmerColors, 3));
  const shimmerMat = new THREE.PointsMaterial({
    size: isCompactViewport ? 0.19 : 0.17,
    map: leafSpriteTex,
    vertexColors: true,
    transparent: true,
    depthWrite: false,
    opacity: 0.85,
    sizeAttenuation: true,
  });
  const shimmerPoints = new THREE.Points(shimmerGeo, shimmerMat);
  shimmerPoints.frustumCulled = false;
  heroGroup.add(shimmerPoints);
  disposables.push(shimmerGeo, shimmerMat);

  // --- 4. Spiral Fairy Light Garland (Cord + Twinkling Bulbs) ---
  const spiralPoints = [];
  const spiralTurns = 5.4;
  const spiralSamples = 140;
  for (let i = 0; i <= spiralSamples; i++) {
    const t = i / spiralSamples;
    const y = treeBaseY + 0.16 + t * (treeHeight - 0.34);
    const r = getTreeRadiusAtHeight(y, treeBaseY, treeHeight) * 1.035;
    const angle = t * Math.PI * 2 * spiralTurns;
    spiralPoints.push(new THREE.Vector3(Math.cos(angle) * r, y, Math.sin(angle) * r));
  }
  const spiralCurve = new THREE.CatmullRomCurve3(spiralPoints);
  const wireGeo = new THREE.TubeGeometry(spiralCurve, 180, 0.014, 6, false);
  const wireMat = new THREE.MeshStandardMaterial({
    color: initialTheme.wireColor,
    roughness: 0.55,
    metalness: 0.35,
    transparent: true,
    opacity: 1,
  });
  const spiralWire = new THREE.Mesh(wireGeo, wireMat);
  heroGroup.add(spiralWire);
  disposables.push(wireGeo, wireMat);

  const bulbCount = isCompactViewport ? 64 : 88;
  const bulbGeo = new THREE.SphereGeometry(0.068, 12, 12);
  const bulbMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    emissive: 0xffffff,
    emissiveIntensity: 0.85,
    roughness: 0.2,
    metalness: 0.1,
  });
  const bulbs = new THREE.InstancedMesh(bulbGeo, bulbMat, bulbCount);
  bulbs.frustumCulled = false;

  const bulbHaloTex = createRadialTexture(
    'rgba(255, 255, 255, 0.96)',
    'rgba(255, 255, 255, 0.4)',
    'rgba(255, 255, 255, 0.0)',
    96
  );
  const bulbHalos = [];
  const bulbData = [];

  for (let i = 0; i < bulbCount; i++) {
    const t = i / (bulbCount - 1);
    const pt = spiralCurve.getPointAt(t);
    const colorSlot = i % 5 === 4 ? 4 : i % 4;

    _vec3.set(pt.x, 0, pt.z).normalize();
    const bx = pt.x + _vec3.x * 0.04;
    const by = pt.y - 0.02;
    const bz = pt.z + _vec3.z * 0.04;

    // Galaxy floating position for each bulb
    const ga = t * Math.PI * 6 + rng() * 0.5;
    const gr = 1.6 + t * 3.1 + rng() * 0.6;
    const gx = Math.cos(ga) * gr;
    const gz = Math.sin(ga) * gr;
    const gy = 2.65 + (rng() - 0.5) * 1.9 + gz * 0.28;

    const currentColor = new THREE.Color(
      colorSlot === 4 ? initialTheme.warmBulb : initialTheme.accentPalette[colorSlot]
    );

    const haloMat = new THREE.SpriteMaterial({
      map: bulbHaloTex,
      color: currentColor.clone(),
      transparent: true,
      depthWrite: false,
      opacity: 0.58,
    });
    const halo = new THREE.Sprite(haloMat);
    halo.position.set(bx, by, bz);
    halo.scale.setScalar(0.38);
    heroGroup.add(halo);
    bulbHalos.push(halo);
    disposables.push(haloMat);

    bulbData.push({
      tx: bx,
      ty: by,
      tz: bz,
      gx,
      gy,
      gz,
      colorSlot,
      currentColor,
      phase: i * 0.62 + rng() * 1.1,
      speed: 1.55 + rng() * 1.15,
    });
  }
  heroGroup.add(bulbs);
  disposables.push(bulbGeo, bulbMat, bulbHaloTex);

  // --- 5. Glossy Metallic Four-Color Ornaments ---
  const ornamentCount = isCompactViewport ? 22 : 30;
  const ornamentGeo = new THREE.SphereGeometry(0.115, 18, 18);
  const ornamentMat = new THREE.MeshPhysicalMaterial({
    color: 0xffffff,
    roughness: 0.18,
    metalness: 0.72,
    clearcoat: 1.0,
    clearcoatRoughness: 0.12,
  });
  const ornaments = new THREE.InstancedMesh(ornamentGeo, ornamentMat, ornamentCount);
  ornaments.frustumCulled = false;

  const capGeo = new THREE.CylinderGeometry(0.028, 0.032, 0.05, 8);
  const capMat = new THREE.MeshStandardMaterial({
    color: 0xf5d06c,
    roughness: 0.25,
    metalness: 0.9,
  });
  const ornamentCaps = new THREE.InstancedMesh(capGeo, capMat, ornamentCount);
  ornamentCaps.frustumCulled = false;

  const ornamentData = [];
  for (let i = 0; i < ornamentCount; i++) {
    const t = 0.09 + (i / ornamentCount) * 0.78;
    const y = treeBaseY + t * treeHeight;
    const r = getTreeRadiusAtHeight(y, treeBaseY, treeHeight) * 0.97;
    const angle = i * 2.39996 + 0.4;
    const ox = Math.cos(angle) * r;
    const oz = Math.sin(angle) * r;
    const scale = 0.85 + rng() * 0.34;

    const ga = angle + 1.1;
    const gr = 2.0 + rng() * 2.8;
    ornamentData.push({
      tx: ox,
      ty: y,
      tz: oz,
      gx: Math.cos(ga) * gr,
      gy: 2.65 + (rng() - 0.5) * 2.2,
      gz: Math.sin(ga) * gr,
      scale,
      colorSlot: i % 4,
      currentColor: new THREE.Color(initialTheme.accentPalette[i % 4]),
      phase: rng() * Math.PI * 2,
    });
  }
  ornaments.castShadow = true;
  heroGroup.add(ornaments, ornamentCaps);
  disposables.push(ornamentGeo, ornamentMat, capGeo, capMat);

  // --- 6. Glowing Composite Topper Star ---
  const starGroup = new THREE.Group();
  const starTreeY = treeBaseY + treeHeight + 0.28;
  starGroup.position.set(0, starTreeY, 0);
  heroGroup.add(starGroup);

  const finialGeo = new THREE.CylinderGeometry(0.032, 0.068, 0.34, 12);
  const goldMat = new THREE.MeshPhysicalMaterial({
    color: initialTheme.starColor,
    emissive: initialTheme.starEmissive,
    emissiveIntensity: 0.42,
    roughness: 0.18,
    metalness: 0.9,
    clearcoat: 0.6,
  });
  const finial = new THREE.Mesh(finialGeo, goldMat);
  finial.position.y = -0.34;
  starGroup.add(finial);
  disposables.push(finialGeo, goldMat);

  const starShape = createStarShape(0.46, 0.21, 5);
  const starExtrude = new THREE.ExtrudeGeometry(starShape, {
    depth: 0.11,
    bevelEnabled: true,
    bevelSegments: 3,
    steps: 1,
    bevelSize: 0.04,
    bevelThickness: 0.04,
  });
  starExtrude.center();
  starExtrude.rotateZ(Math.PI);
  const mainStar = new THREE.Mesh(starExtrude, goldMat);
  mainStar.castShadow = true;
  starGroup.add(mainStar);
  disposables.push(starExtrude);

  const innerStarGeo = new THREE.OctahedronGeometry(0.16, 0);
  const innerStarMat = new THREE.MeshStandardMaterial({
    color: 0xfff8dc,
    emissive: 0xfde047,
    emissiveIntensity: 1.0,
    roughness: 0.12,
    metalness: 0.3,
  });
  const innerStar = new THREE.Mesh(innerStarGeo, innerStarMat);
  starGroup.add(innerStar);
  disposables.push(innerStarGeo, innerStarMat);

  const starFlareTex = createStarFlareTexture(256);
  const starFlareMat = new THREE.SpriteMaterial({
    map: starFlareTex,
    color: initialTheme.starPointColor,
    transparent: true,
    depthWrite: false,
    opacity: 0.92,
  });
  const starFlare = new THREE.Sprite(starFlareMat);
  starFlare.scale.set(2.35, 2.35, 1);
  starGroup.add(starFlare);
  disposables.push(starFlareTex, starFlareMat);

  const orbiters = [];
  for (let i = 0; i < 4; i++) {
    const oGeo = new THREE.OctahedronGeometry(0.052, 0);
    const oMat = new THREE.MeshStandardMaterial({
      color: initialTheme.accentPalette[i],
      emissive: initialTheme.accentPalette[i],
      emissiveIntensity: 0.55,
      roughness: 0.2,
      metalness: 0.5,
    });
    const orb = new THREE.Mesh(oGeo, oMat);
    starGroup.add(orb);
    orbiters.push({
      mesh: orb,
      mat: oMat,
      angle: (i * Math.PI) / 2,
      radius: 0.66,
      yOff: (i % 2 === 0 ? 1 : -1) * 0.08,
    });
    disposables.push(oGeo, oMat);
  }

  // --- 7. Gifts Nestled Beneath the Tree ---
  const giftsGroup = new THREE.Group();
  heroGroup.add(giftsGroup);

  const giftSpecs = [
    { x: -1.18, z: 1.15, w: 0.72, h: 0.56, d: 0.72, rot: 0.34 },
    { x: 1.05, z: 1.12, w: 0.66, h: 0.68, d: 0.66, rot: -0.42 },
    { x: 0.02, z: 1.56, w: 0.62, h: 0.44, d: 0.52, rot: 0.14 },
    { x: -1.62, z: -0.18, w: 0.64, h: 0.52, d: 0.64, rot: 0.78 },
    { x: 1.62, z: -0.25, w: 0.68, h: 0.46, d: 0.58, rot: -0.62 },
    { x: -0.65, z: -1.48, w: 0.76, h: 0.58, d: 0.62, rot: -0.24 },
    { x: 0.78, z: -1.42, w: 0.56, h: 0.48, d: 0.56, rot: 0.55 },
  ];

  const getMoundHeightAt = (x, z) => {
    const dist = Math.hypot(x, z);
    if (dist <= 0.9) return 0.135;
    if (dist <= 1.75) return THREE.MathUtils.lerp(0.135, 0.105, (dist - 0.9) / 0.85);
    if (dist <= 2.45) return THREE.MathUtils.lerp(0.105, 0.055, (dist - 1.75) / 0.7);
    return 0.02;
  };

  const giftRefs = [];
  giftSpecs.forEach((spec, i) => {
    const colors = initialTheme.gifts[i % initialTheme.gifts.length];
    const { group, boxMat, ribbonMat } = createGiftBox({
      width: spec.w,
      height: spec.h,
      depth: spec.d,
      boxColor: colors.box,
      ribbonColor: colors.rib,
      disposables,
    });
    group.position.set(spec.x, getMoundHeightAt(spec.x, spec.z) - 0.022, spec.z);
    group.rotation.y = spec.rot;
    giftsGroup.add(group);
    giftRefs.push({ boxMat, ribbonMat });
  });

  // --- 8. Drifting 3D Snowflakes ---
  const snowCount = isCompactViewport ? 110 : 200;
  const snowPos = new Float32Array(snowCount * 3);
  const snowSpeed = new Float32Array(snowCount);
  const snowDrift = new Float32Array(snowCount);
  const snowBounds = { x: 14, y: 10.5, z: 12 };

  for (let i = 0; i < snowCount; i++) {
    snowPos[i * 3] = (rng() - 0.5) * snowBounds.x;
    snowPos[i * 3 + 1] = rng() * snowBounds.y - 0.4;
    snowPos[i * 3 + 2] = (rng() - 0.5) * snowBounds.z;
    snowSpeed[i] = 0.34 + rng() * 0.46;
    snowDrift[i] = rng() * Math.PI * 2;
  }

  const snowGeo = new THREE.BufferGeometry();
  snowGeo.setAttribute('position', new THREE.BufferAttribute(snowPos, 3));
  const snowTex = createSnowflakeTexture(96);
  const snowMat = new THREE.PointsMaterial({
    size: isCompactViewport ? 0.24 : 0.22,
    map: snowTex,
    color: initialTheme.snowTint,
    transparent: true,
    depthWrite: false,
    opacity: 0.78,
    sizeAttenuation: true,
  });
  const snowPoints = new THREE.Points(snowGeo, snowMat);
  scene.add(snowPoints);
  disposables.push(snowGeo, snowTex, snowMat);

  // --- 8b. Drifting User Photo Snow Charms (randomized across all added photos) ---
  const perPhotoSnowCount = isCompactViewport ? 9 : 14;
  const photoSnowLayers = PHOTO_ORNAMENTS.map((photo, layerIdx) => {
    const pos = new Float32Array(perPhotoSnowCount * 3);
    const speed = new Float32Array(perPhotoSnowCount);
    const drift = new Float32Array(perPhotoSnowCount);

    for (let i = 0; i < perPhotoSnowCount; i++) {
      pos[i * 3] = (rng() - 0.5) * (snowBounds.x - 1.0);
      pos[i * 3 + 1] = rng() * snowBounds.y - 0.4;
      pos[i * 3 + 2] = (rng() - 0.5) * (snowBounds.z - 1.4);
      speed[i] = 0.26 + rng() * 0.36;
      drift[i] = rng() * Math.PI * 2 + layerIdx * 1.9;
    }

    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    const tex = createCircularPhotoTexture(photo.url, 256, '#ffffff', photo.crop);
    const mat = new THREE.PointsMaterial({
      size: isCompactViewport ? 0.84 : 0.98,
      map: tex,
      transparent: true,
      alphaTest: 0.08,
      depthWrite: false,
      opacity: 0.94,
      sizeAttenuation: true,
    });
    const points = new THREE.Points(geo, mat);
    scene.add(points);
    disposables.push(geo, tex, mat);

    return { geo, mat, points, speed, drift, count: perPhotoSnowCount };
  });

  // --- 8c. Glossy Red Apple Snow Layer (activated smoothly with Pink Half-Heart theme) ---
  const appleSnowCount = isCompactViewport ? 22 : 36;
  const appleSnowPos = new Float32Array(appleSnowCount * 3);
  const appleSnowSpeed = new Float32Array(appleSnowCount);
  const appleSnowDrift = new Float32Array(appleSnowCount);

  for (let i = 0; i < appleSnowCount; i++) {
    appleSnowPos[i * 3] = (rng() - 0.5) * (snowBounds.x - 0.8);
    appleSnowPos[i * 3 + 1] = rng() * snowBounds.y - 0.4;
    appleSnowPos[i * 3 + 2] = (rng() - 0.5) * (snowBounds.z - 1.2);
    appleSnowSpeed[i] = 0.32 + rng() * 0.42;
    appleSnowDrift[i] = rng() * Math.PI * 2;
  }

  const appleSnowGeo = new THREE.BufferGeometry();
  appleSnowGeo.setAttribute('position', new THREE.BufferAttribute(appleSnowPos, 3));
  const appleSnowTex = createAppleSnowTexture(160);
  const appleSnowMat = new THREE.PointsMaterial({
    size: isCompactViewport ? 0.56 : 0.62,
    map: appleSnowTex,
    transparent: true,
    alphaTest: 0.08,
    depthWrite: false,
    opacity: 0,
    sizeAttenuation: true,
  });
  const appleSnowPoints = new THREE.Points(appleSnowGeo, appleSnowMat);
  appleSnowPoints.visible = false;
  scene.add(appleSnowPoints);
  disposables.push(appleSnowGeo, appleSnowTex, appleSnowMat);

  // Pre-build initial color buffer for leaf particles
  const leafRampObjs = initialTheme.foliageRamp.map((c) => new THREE.Color(c));
  const galaxyRampObjs = initialTheme.galaxyPalette.map((c) => new THREE.Color(c));
  const targetTipObj = new THREE.Color(initialTheme.foliageTip);
  const leafTargetColors = new Float32Array(leafCount * 3);
  const leafTreeColors = new Float32Array(leafCount * 3);
  const leafGalaxyColors = new Float32Array(leafCount * 3);

  function computeLeafThemeColors(theme) {
    for (let i = 0; i < 6; i++) {
      leafRampObjs[i].setHex(theme.foliageRamp[i]);
    }
    for (let i = 0; i < theme.galaxyPalette.length; i++) {
      galaxyRampObjs[i].setHex(theme.galaxyPalette[i]);
    }
    targetTipObj.setHex(theme.foliageTip);

    for (let i = 0; i < leafCount; i++) {
      const shell = leafShellFactor[i];
      const idx = THREE.MathUtils.clamp(
        Math.floor(((shell - 0.66) / 0.42) * 4.5 + ((i * 73) % 97) / 105),
        0,
        5
      );
      _tempColor.copy(leafRampObjs[idx]);
      if (leafTipFlag[i]) {
        _tempColor.lerp(targetTipObj, 0.55);
      }
      leafTreeColors[i * 3] = _tempColor.r;
      leafTreeColors[i * 3 + 1] = _tempColor.g;
      leafTreeColors[i * 3 + 2] = _tempColor.b;

      const gIdx = i % galaxyRampObjs.length;
      _tempColorB.copy(galaxyRampObjs[gIdx]);
      if (i % 7 === 0) _tempColorB.lerp(targetTipObj, 0.62);
      leafGalaxyColors[i * 3] = _tempColorB.r;
      leafGalaxyColors[i * 3 + 1] = _tempColorB.g;
      leafGalaxyColors[i * 3 + 2] = _tempColorB.b;
    }
  }

  computeLeafThemeColors(initialTheme);
  // Seed initial buffer immediately
  const initColAttr = leafGeo.attributes.color;
  for (let i = 0; i < leafCount; i++) {
    leafColors[i * 3] = leafTreeColors[i * 3];
    leafColors[i * 3 + 1] = leafTreeColors[i * 3 + 1];
    leafColors[i * 3 + 2] = leafTreeColors[i * 3 + 2];
  }
  initColAttr.needsUpdate = true;

  function applyThemeTargets(themeId) {
    const theme = THEMES[themeId] || THEMES.classic;
    state.themeId = theme.id;
    state.activeTheme = theme;
    state.targetHemiSky.setHex(theme.hemiSky);
    state.targetHemiGround.setHex(theme.hemiGround);
    state.targetKeyColor.setHex(theme.keyColor);
    state.targetRimColor.setHex(theme.rimColor);
    state.targetFillColor.setHex(theme.fillColor);
    state.targetMoundColor.setHex(theme.moundColor);
    state.targetStarColor.setHex(theme.starColor);
    state.targetStarEmissive.setHex(theme.starEmissive);
    state.targetStarPointColor.setHex(theme.starPointColor);
    state.targetSnowTint.setHex(theme.snowTint);
    state.targetWireColor.setHex(theme.wireColor);
    for (let i = 0; i < tierCount; i++) {
      state.targetTierColors[i].setHex(theme.tierColors[i]);
    }
    for (let i = 0; i < 4; i++) {
      state.targetAccentColors[i].setHex(theme.accentPalette[i]);
    }
    state.targetWarmBulb.setHex(theme.warmBulb);
    for (let i = 0; i < giftRefs.length; i++) {
      const g = theme.gifts[i % theme.gifts.length];
      state.targetGiftColors[i].box.setHex(g.box);
      state.targetGiftColors[i].rib.setHex(g.rib);
    }
    computeLeafThemeColors(theme);
    state.themeDirty = true;
  }

  if (!isSoftwareGl) {
    renderer.compile(scene, camera);
  }

  // --- Event Listeners ---
  const handleReducedMotionChange = (e) => {
    state.reducedMotion = e.matches;
    if (e.matches) {
      state.autoRotate = false;
    }
  };
  reducedMotionQuery?.addEventListener?.('change', handleReducedMotionChange);

  const handleControlStart = () => {
    state.userInteracting = true;
    state.resettingCamera = false;
    state.gestureVelocity = 0;
    state.gestureEngaged = false;
  };
  const handleControlEnd = () => {
    state.userInteracting = false;
    state.resumeAutoRotateAt = performance.now() + 2600;
  };
  controls.addEventListener('start', handleControlStart);
  controls.addEventListener('end', handleControlEnd);

  const handleResize = () => {
    if (state.disposed) return;
    const width = Math.max(container.clientWidth, 1);
    const height = Math.max(container.clientHeight, 1);
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
    renderer.setSize(width, height, false);
  };
  const resizeObserver = new ResizeObserver(handleResize);
  resizeObserver.observe(container);
  window.addEventListener('resize', handleResize);

  const handleContextLost = (e) => {
    e.preventDefault();
    state.contextLost = true;
    if (typeof options.onContextLost === 'function') {
      options.onContextLost('WebGL 繪圖內容暫時中斷');
    }
  };
  const handleContextRestored = () => {
    state.contextLost = false;
    if (typeof options.onContextRestored === 'function') {
      options.onContextRestored();
    }
  };
  renderer.domElement.addEventListener('webglcontextlost', handleContextLost);
  renderer.domElement.addEventListener('webglcontextrestored', handleContextRestored);

  // Pointer tap-vs-drag detection for placing ornaments directly onto the 3D tree
  const handleCanvasPointerDown = (e) => {
    if (e.button !== 0 && e.pointerType === 'mouse') return;
    tapStartX = e.clientX;
    tapStartY = e.clientY;
    tapStartTime = performance.now();
  };

  const handleCanvasPointerUp = (e) => {
    if (!selectedOrnamentType) return;
    if (state.mode !== 'tree') return;
    const dx = e.clientX - tapStartX;
    const dy = e.clientY - tapStartY;
    const elapsedTap = performance.now() - tapStartTime;
    // Only count crisp tap/click (not drag rotation)
    if (Math.hypot(dx, dy) > 10 || elapsedTap > 450) return;

    const rect = renderer.domElement.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return;
    pointerNdc.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    pointerNdc.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;

    raycaster.setFromCamera(pointerNdc, camera);
    const hits = raycaster.intersectObject(hitCone, false);
    if (hits.length > 0) {
      const localPt = heroGroup.worldToLocal(hits[0].point.clone());
      addOrnamentAtLocalPoint(selectedOrnamentType, localPt);
    }
  };
  renderer.domElement.addEventListener('pointerdown', handleCanvasPointerDown);
  renderer.domElement.addEventListener('pointerup', handleCanvasPointerUp);

  // --- Animation Loop ---
  let frameId = 0;
  let elapsed = 0;
  let lastTime = performance.now();

  function afterDraw(cb) {
    const gl = renderer.getContext();
    if (!gl || typeof gl.fenceSync !== 'function') {
      frameId = window.setTimeout(cb, 80);
      return;
    }
    const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
    gl.flush();
    const poll = () => {
      if (state.disposed) {
        if (sync) gl.deleteSync(sync);
        return;
      }
      const status = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
      if (status === gl.UNSIGNALED) {
        frameId = window.setTimeout(poll, 6);
      } else {
        if (sync) gl.deleteSync(sync);
        frameId = window.setTimeout(cb, 80);
      }
    };
    frameId = window.setTimeout(poll, 6);
  }

  function updateScene(dt) {
    const motionScale = state.reducedMotion ? 0.22 : 1.0;
    elapsed += dt * motionScale;

    // 1. Smoothly damp core control scalars (never jump abruptly)
    const targetScatter = state.mode === 'galaxy' ? 1 : 0;
    const targetLight = state.lightsGlowing ? 1 : 0.16;
    const targetSnow = state.snowEnabled ? 1 : 0;

    state.scatter = THREE.MathUtils.damp(state.scatter, targetScatter, 3.2, dt);
    state.lightLevel = THREE.MathUtils.damp(state.lightLevel, targetLight, 5.0, dt);
    state.snowOpacity = THREE.MathUtils.damp(state.snowOpacity, targetSnow, 4.2, dt);

    const s = state.scatter;
    const sEase = s * s * (3 - 2 * s); // smoothstep easing for organic morph
    const lLvl = state.lightLevel;
    const theme = state.activeTheme;
    const colorDamp = 1 - Math.exp(-4.8 * dt);

    // 2. Smoothly damp lighting rig & material theme colors
    hemiLight.color.lerp(state.targetHemiSky, colorDamp);
    hemiLight.groundColor.lerp(state.targetHemiGround, colorDamp);
    hemiLight.intensity = THREE.MathUtils.damp(hemiLight.intensity, theme.hemiIntensity, 4.2, dt);
    keyLight.color.lerp(state.targetKeyColor, colorDamp);
    keyLight.intensity = THREE.MathUtils.damp(keyLight.intensity, theme.keyIntensity, 4.2, dt);
    rimLight.color.lerp(state.targetRimColor, colorDamp);
    rimLight.intensity = THREE.MathUtils.damp(rimLight.intensity, theme.rimIntensity, 4.2, dt);
    fillLight.color.lerp(state.targetFillColor, colorDamp);
    fillLight.intensity = THREE.MathUtils.damp(fillLight.intensity, theme.fillIntensity, 4.2, dt);
    renderer.toneMappingExposure = THREE.MathUtils.damp(
      renderer.toneMappingExposure,
      theme.exposure,
      4.0,
      dt
    );
    scene.environmentIntensity = THREE.MathUtils.damp(
      scene.environmentIntensity,
      theme.envIntensity,
      4.0,
      dt
    );

    moundMat.color.lerp(state.targetMoundColor, colorDamp);
    shadowPlaneMat.opacity = THREE.MathUtils.damp(
      shadowPlaneMat.opacity,
      theme.shadowOpacity * (1 - sEase * 0.45),
      4.0,
      dt
    );
    snowMat.color.lerp(state.targetSnowTint, colorDamp);
    goldMat.color.lerp(state.targetStarColor, colorDamp);
    goldMat.emissive.lerp(state.targetStarEmissive, colorDamp);
    starPointLight.color.lerp(state.targetStarPointColor, colorDamp);
    starFlareMat.color.lerp(state.targetStarPointColor, colorDamp);
    wireMat.color.lerp(state.targetWireColor, colorDamp);

    for (let i = 0; i < 4; i++) {
      plinthArcs[i].color.lerp(state.targetAccentColors[i], colorDamp);
      orbiters[i].mat.color.lerp(state.targetAccentColors[i], colorDamp);
      orbiters[i].mat.emissive.lerp(state.targetAccentColors[i], colorDamp);
    }

    for (let i = 0; i < tierMats.length; i++) {
      tierMats[i].color.lerp(state.targetTierColors[i], colorDamp);
      tierMats[i].opacity = THREE.MathUtils.clamp(1 - sEase * 1.15, 0, 1);
      tierMats[i].visible = tierMats[i].opacity > 0.02;
    }
    for (let i = 0; i < snowLipMats.length; i++) {
      snowLipMats[i].opacity = 0.34 * THREE.MathUtils.clamp(1 - sEase * 1.35, 0, 1);
      snowLipMats[i].visible = snowLipMats[i].opacity > 0.02;
    }
    trunkMat.opacity = THREE.MathUtils.clamp(1 - sEase * 1.25, 0, 1);
    trunkMat.visible = trunkMat.opacity > 0.02;
    solidTreeGroup.scale.setScalar(THREE.MathUtils.lerp(1, 0.72, sEase));
    wireMat.opacity = THREE.MathUtils.clamp(1 - sEase * 1.2, 0, 1);
    spiralWire.visible = wireMat.opacity > 0.02;

    for (let i = 0; i < giftRefs.length; i++) {
      giftRefs[i].boxMat.color.lerp(state.targetGiftColors[i].box, colorDamp);
      giftRefs[i].ribbonMat.color.lerp(state.targetGiftColors[i].rib, colorDamp);
    }

    // 3. Gesture coasting deceleration OR gentle showcase auto-rotation (never fighting each other)
    const now = performance.now();
    if (!state.userInteracting) {
      if (Math.abs(state.gestureVelocity) > 0.002) {
        heroGroup.rotation.y += state.gestureVelocity * dt;
        state.gestureVelocity = THREE.MathUtils.damp(
          state.gestureVelocity,
          0,
          state.gestureEngaged ? state.gestureDamping * 0.85 : state.gestureDamping,
          dt
        );
      } else {
        state.gestureVelocity = 0;
      }

      if (
        state.autoRotate &&
        !state.reducedMotion &&
        !state.gestureEngaged &&
        Math.abs(state.gestureVelocity) < 0.02 &&
        now >= state.resumeAutoRotateAt
      ) {
        const spinSpeed = THREE.MathUtils.lerp(0.22, 0.34, sEase);
        heroGroup.rotation.y += dt * spinSpeed;
      }
    }

    // 4. Smooth camera reset interpolation
    if (state.resettingCamera) {
      const targetCam =
        window.innerWidth < 768 ? _vec3.set(0, 3.25, 13.4) : DEFAULT_CAMERA_POS;
      camera.position.x = THREE.MathUtils.damp(camera.position.x, targetCam.x, 5.2, dt);
      camera.position.y = THREE.MathUtils.damp(camera.position.y, targetCam.y, 5.2, dt);
      camera.position.z = THREE.MathUtils.damp(camera.position.z, targetCam.z, 5.2, dt);
      controls.target.x = THREE.MathUtils.damp(controls.target.x, DEFAULT_TARGET.x, 5.2, dt);
      controls.target.y = THREE.MathUtils.damp(controls.target.y, DEFAULT_TARGET.y, 5.2, dt);
      controls.target.z = THREE.MathUtils.damp(controls.target.z, DEFAULT_TARGET.z, 5.2, dt);
      heroGroup.rotation.y = THREE.MathUtils.damp(heroGroup.rotation.y, 0, 4.5, dt);
      if (
        camera.position.distanceTo(targetCam) < 0.03 &&
        Math.abs(heroGroup.rotation.y) < 0.01
      ) {
        state.resettingCamera = false;
      }
    }

    // 5. Morph Tree Particles <-> Galaxy Spiral + Blend Theme Colors smoothly
    const leafPosAttr = leafGeo.attributes.position;
    const leafColAttr = leafGeo.attributes.color;
    const leafFloatAmp = state.reducedMotion ? 0.02 : 0.09;
    const galaxySpin = sEase > 0.005 ? Math.sin(elapsed * 0.25) * 0.06 * sEase : 0;

    for (let i = 0; i < leafCount; i++) {
      const i3 = i * 3;
      const p = leafPhases[i];
      const bob = sEase * Math.sin(elapsed * 1.1 + p) * leafFloatAmp;

      // Subtle spiral arc twist during morph so scattering feels fluid and alive
      const lx = THREE.MathUtils.lerp(leafTreePos[i3], leafGalaxyPos[i3], sEase);
      const ly = THREE.MathUtils.lerp(leafTreePos[i3 + 1], leafGalaxyPos[i3 + 1], sEase) + bob;
      const lz = THREE.MathUtils.lerp(leafTreePos[i3 + 2], leafGalaxyPos[i3 + 2], sEase);
      leafPosAttr.setXYZ(i, lx + galaxySpin, ly, lz);

      const tr = THREE.MathUtils.lerp(leafTreeColors[i3], leafGalaxyColors[i3], sEase);
      const tg = THREE.MathUtils.lerp(leafTreeColors[i3 + 1], leafGalaxyColors[i3 + 1], sEase);
      const tb = THREE.MathUtils.lerp(leafTreeColors[i3 + 2], leafGalaxyColors[i3 + 2], sEase);

      leafColAttr.setXYZ(
        i,
        THREE.MathUtils.lerp(leafColAttr.getX(i), tr, colorDamp),
        THREE.MathUtils.lerp(leafColAttr.getY(i), tg, colorDamp),
        THREE.MathUtils.lerp(leafColAttr.getZ(i), tb, colorDamp)
      );
    }
    leafPosAttr.needsUpdate = true;
    leafColAttr.needsUpdate = true;
    leafMat.size = (isCompactViewport ? 0.145 : 0.13) * THREE.MathUtils.lerp(1.0, 1.28, sEase);

    // 6. Shimmer Particles morph & theme color blend
    const shimmerPosAttr = shimmerGeo.attributes.position;
    const shimmerColAttr = shimmerGeo.attributes.color;
    for (let i = 0; i < shimmerCount; i++) {
      const i3 = i * 3;
      const w = 0.45 + 0.55 * Math.sin(elapsed * 1.8 + shimmerPhases[i]);
      const brightness = THREE.MathUtils.lerp(0.32, 0.72 + 0.45 * w, lLvl);

      shimmerPosAttr.setXYZ(
        i,
        THREE.MathUtils.lerp(shimmerTreePos[i3], shimmerGalaxyPos[i3], sEase),
        THREE.MathUtils.lerp(shimmerTreePos[i3 + 1], shimmerGalaxyPos[i3 + 1], sEase) +
          Math.sin(elapsed * 0.9 + shimmerPhases[i]) * 0.06 * sEase,
        THREE.MathUtils.lerp(shimmerTreePos[i3 + 2], shimmerGalaxyPos[i3 + 2], sEase)
      );

      const cIdx = shimmerColorIndex[i];
      const targetCol = cIdx === 4 ? state.targetWarmBulb : state.targetAccentColors[cIdx];
      shimmerColAttr.setXYZ(
        i,
        THREE.MathUtils.lerp(shimmerColAttr.getX(i), targetCol.r * brightness, colorDamp),
        THREE.MathUtils.lerp(shimmerColAttr.getY(i), targetCol.g * brightness, colorDamp),
        THREE.MathUtils.lerp(shimmerColAttr.getZ(i), targetCol.b * brightness, colorDamp)
      );
    }
    shimmerPosAttr.needsUpdate = true;
    shimmerColAttr.needsUpdate = true;
    shimmerMat.opacity = THREE.MathUtils.lerp(0.28, 0.88, lLvl);

    // 7. Topper Star floats calmly toward galaxy core when scattered
    starGroup.position.y = THREE.MathUtils.lerp(starTreeY, 2.72, sEase);
    const starPulse = THREE.MathUtils.lerp(0.68, 1.0 + 0.09 * Math.sin(elapsed * 2.3), lLvl);
    starFlare.scale.set(2.35 * starPulse, 2.35 * starPulse, 1);
    starFlareMat.opacity = THREE.MathUtils.lerp(0.2, 0.86 + 0.12 * Math.sin(elapsed * 2.3), lLvl);
    starPointLight.intensity = THREE.MathUtils.lerp(0.55, 3.6 + 0.75 * Math.sin(elapsed * 2.1), lLvl);
    goldMat.emissiveIntensity = THREE.MathUtils.lerp(0.08, 0.56, lLvl);
    innerStarMat.emissiveIntensity = THREE.MathUtils.lerp(0.18, 1.1, lLvl);
    finial.scale.setScalar(THREE.MathUtils.clamp(1 - sEase * 1.1, 0.001, 1));
    mainStar.rotation.y = Math.sin(elapsed * 0.8) * 0.16 + sEase * elapsed * 0.35;
    innerStar.rotation.y = elapsed * 0.9;
    innerStar.rotation.x = elapsed * 0.45;

    for (let i = 0; i < orbiters.length; i++) {
      const o = orbiters[i];
      const orbitR = THREE.MathUtils.lerp(o.radius, 1.35, sEase);
      const a = o.angle + elapsed * 0.92;
      o.mesh.position.set(
        Math.cos(a) * orbitR,
        Math.sin(elapsed * 1.8 + i) * 0.09 + o.yOff,
        Math.sin(a) * orbitR
      );
      o.mesh.rotation.y = elapsed * 1.7;
      o.mat.emissiveIntensity = THREE.MathUtils.lerp(0.12, 0.7, lLvl);
    }

    // 8. Spiral Fairy Bulbs (smooth morph + twinkle + brightness)
    for (let i = 0; i < bulbData.length; i++) {
      const b = bulbData[i];
      const halo = bulbHalos[i];
      const bx = THREE.MathUtils.lerp(b.tx, b.gx, sEase);
      const by =
        THREE.MathUtils.lerp(b.ty, b.gy, sEase) +
        Math.sin(elapsed * 1.0 + b.phase) * 0.08 * sEase;
      const bz = THREE.MathUtils.lerp(b.tz, b.gz, sEase);

      const wave = 0.58 + 0.42 * Math.sin(elapsed * b.speed + b.phase);
      const bulbScale = THREE.MathUtils.lerp(0.82, 0.92 + 0.32 * wave, lLvl);

      _tempObj.position.set(bx, by, bz);
      _tempObj.rotation.set(0, 0, 0);
      _tempObj.scale.setScalar(bulbScale);
      _tempObj.updateMatrix();
      bulbs.setMatrixAt(i, _tempObj.matrix);

      const targetBulbColor =
        b.colorSlot === 4 ? state.targetWarmBulb : state.targetAccentColors[b.colorSlot];
      b.currentColor.lerp(targetBulbColor, colorDamp);
      _tempColor.copy(b.currentColor).multiplyScalar(THREE.MathUtils.lerp(0.45, 0.78 + 0.45 * wave, lLvl));
      bulbs.setColorAt(i, _tempColor);

      halo.position.set(bx, by, bz);
      halo.material.color.copy(b.currentColor);
      halo.material.opacity = THREE.MathUtils.lerp(0.02, 0.3 + 0.48 * wave, lLvl);
      halo.scale.setScalar(THREE.MathUtils.lerp(0.24, 0.32 + 0.22 * wave, lLvl));
    }
    bulbs.instanceMatrix.needsUpdate = true;
    if (bulbs.instanceColor) bulbs.instanceColor.needsUpdate = true;
    bulbMat.emissiveIntensity = THREE.MathUtils.lerp(0.14, 0.96, lLvl);

    // 9. Metallic Ornaments (smooth morph + theme colors)
    for (let i = 0; i < ornamentData.length; i++) {
      const o = ornamentData[i];
      const ox = THREE.MathUtils.lerp(o.tx, o.gx, sEase);
      const oy =
        THREE.MathUtils.lerp(o.ty, o.gy, sEase) +
        Math.sin(elapsed * 0.95 + o.phase) * 0.07 * sEase;
      const oz = THREE.MathUtils.lerp(o.tz, o.gz, sEase);
      const oScale = o.scale * THREE.MathUtils.lerp(1, 0.82, sEase);

      _tempObj.position.set(ox, oy, oz);
      _tempObj.rotation.set(0, 0, 0);
      _tempObj.scale.setScalar(oScale);
      _tempObj.updateMatrix();
      ornaments.setMatrixAt(i, _tempObj.matrix);

      o.currentColor.lerp(state.targetAccentColors[o.colorSlot], colorDamp);
      ornaments.setColorAt(i, o.currentColor);

      _tempObj.position.set(ox, oy + 0.118 * oScale, oz);
      _tempObj.scale.setScalar(oScale * THREE.MathUtils.clamp(1 - sEase, 0.001, 1));
      _tempObj.updateMatrix();
      ornamentCaps.setMatrixAt(i, _tempObj.matrix);
    }
    ornaments.instanceMatrix.needsUpdate = true;
    if (ornaments.instanceColor) ornaments.instanceColor.needsUpdate = true;
    ornamentCaps.instanceMatrix.needsUpdate = true;

    // 10. Drifting 3D Snowflakes with smooth fade + open-palm wind & height boost
    state.gestureWindCurrent = THREE.MathUtils.damp(
      state.gestureWindCurrent,
      state.gestureWindActive ? state.gestureWindTarget : 0,
      3.4,
      dt
    );
    state.gestureSnowBoostCurrent = THREE.MathUtils.damp(
      state.gestureSnowBoostCurrent,
      state.gestureWindActive ? state.gestureSnowBoostTarget : 0,
      2.8,
      dt
    );

    // Smoothly crossfade regular/photo snow into apple snow when Pink Half-Heart mode is active
    state.appleSnowMix = THREE.MathUtils.damp(
      state.appleSnowMix,
      state.themeId === 'pink' ? 1 : 0,
      3.2,
      dt
    );
    const boostedSnow = THREE.MathUtils.clamp(
      state.snowOpacity + state.gestureSnowBoostCurrent * 0.92,
      0,
      1.0
    );
    const whiteSnowScale = THREE.MathUtils.lerp(1.0, 0.28, state.appleSnowMix);
    snowMat.opacity = THREE.MathUtils.lerp(0.0, 0.92, boostedSnow) * whiteSnowScale;
    snowMat.size = (isCompactViewport ? 0.24 : 0.22) * (1 + state.gestureSnowBoostCurrent * 0.36);
    snowPoints.visible = snowMat.opacity > 0.01;
    if (snowPoints.visible) {
      const posAttr = snowGeo.attributes.position;
      const fallFactor = (state.reducedMotion ? 0.25 : 1.0) * (1 + state.gestureSnowBoostCurrent * 1.15);
      const windX = state.gestureWindCurrent * (state.reducedMotion ? 0.8 : 3.2);
      for (let i = 0; i < snowCount; i++) {
        let sx = posAttr.getX(i);
        let sy = posAttr.getY(i);
        let sz = posAttr.getZ(i);
        sy -= snowSpeed[i] * dt * fallFactor;
        sx += (Math.sin(elapsed * 0.72 + snowDrift[i]) * 0.13 + windX) * dt;
        sz += Math.cos(elapsed * 0.62 + snowDrift[i]) * 0.09 * dt;
        if (sy < -0.5) {
          sy = snowBounds.y - 0.5;
          sx = (rng() - 0.5) * snowBounds.x;
          sz = (rng() - 0.5) * snowBounds.z;
        }
        if (sx > snowBounds.x * 0.5) sx = -snowBounds.x * 0.5;
        if (sx < -snowBounds.x * 0.5) sx = snowBounds.x * 0.5;
        posAttr.setXYZ(i, sx, sy, sz);
      }
      posAttr.needsUpdate = true;
    }

    // Mirror smooth fade, wind & snow boost across all randomized photo snow layers (fades out during apple snow)
    const photoOpacity =
      THREE.MathUtils.lerp(0.0, 0.96, boostedSnow) * (1 - state.appleSnowMix);
    const photoSize =
      (isCompactViewport ? 0.84 : 0.98) * (1 + state.gestureSnowBoostCurrent * 0.28);
    const photoFallFactor =
      (state.reducedMotion ? 0.22 : 1.0) * (1 + state.gestureSnowBoostCurrent * 1.05);
    const photoWindX = state.gestureWindCurrent * (state.reducedMotion ? 0.7 : 2.8);

    for (let l = 0; l < photoSnowLayers.length; l++) {
      const layer = photoSnowLayers[l];
      layer.mat.opacity = photoOpacity;
      layer.mat.size = photoSize;
      layer.points.visible = photoOpacity > 0.02;
      if (!layer.points.visible) continue;

      const pAttr = layer.geo.attributes.position;
      for (let i = 0; i < layer.count; i++) {
        let px = pAttr.getX(i);
        let py = pAttr.getY(i);
        let pz = pAttr.getZ(i);
        py -= layer.speed[i] * dt * photoFallFactor;
        px += (Math.sin(elapsed * 0.64 + layer.drift[i]) * 0.17 + photoWindX) * dt;
        pz += Math.cos(elapsed * 0.55 + layer.drift[i]) * 0.09 * dt;
        if (py < -0.5) {
          py = snowBounds.y - 0.5 + rng() * 0.8;
          px = (rng() - 0.5) * (snowBounds.x - 1.0);
          pz = (rng() - 0.5) * (snowBounds.z - 1.4);
        }
        if (px > snowBounds.x * 0.5) px = -snowBounds.x * 0.5;
        if (px < -snowBounds.x * 0.5) px = snowBounds.x * 0.5;
        pAttr.setXYZ(i, px, py, pz);
      }
      pAttr.needsUpdate = true;
    }

    // Animate glossy red apple snow when Pink Half-Heart mode is active
    const appleOpacity =
      THREE.MathUtils.lerp(0.0, 0.98, boostedSnow) * state.appleSnowMix;
    appleSnowMat.opacity = appleOpacity;
    appleSnowMat.size =
      (isCompactViewport ? 0.56 : 0.62) * (1 + state.gestureSnowBoostCurrent * 0.3);
    appleSnowPoints.visible = appleOpacity > 0.02;
    if (appleSnowPoints.visible) {
      const aAttr = appleSnowGeo.attributes.position;
      for (let i = 0; i < appleSnowCount; i++) {
        let ax = aAttr.getX(i);
        let ay = aAttr.getY(i);
        let az = aAttr.getZ(i);
        ay -= appleSnowSpeed[i] * dt * photoFallFactor;
        ax += (Math.sin(elapsed * 0.7 + appleSnowDrift[i]) * 0.18 + photoWindX) * dt;
        az += Math.cos(elapsed * 0.58 + appleSnowDrift[i]) * 0.09 * dt;
        if (ay < -0.5) {
          ay = snowBounds.y - 0.5 + rng() * 0.6;
          ax = (rng() - 0.5) * (snowBounds.x - 0.8);
          az = (rng() - 0.5) * (snowBounds.z - 1.2);
        }
        if (ax > snowBounds.x * 0.5) ax = -snowBounds.x * 0.5;
        if (ax < -snowBounds.x * 0.5) ax = snowBounds.x * 0.5;
        aAttr.setXYZ(i, ax, ay, az);
      }
      aAttr.needsUpdate = true;
    }

    // Smoothly glide floating pinch preview mesh toward fingertip
    if (pinchPreviewMesh && pinchPreviewActive) {
      pinchPreviewMesh.position.x = THREE.MathUtils.damp(
        pinchPreviewMesh.position.x,
        pinchPreviewTargetPos.x,
        14,
        dt
      );
      pinchPreviewMesh.position.y = THREE.MathUtils.damp(
        pinchPreviewMesh.position.y,
        pinchPreviewTargetPos.y,
        14,
        dt
      );
      pinchPreviewMesh.position.z = THREE.MathUtils.damp(
        pinchPreviewMesh.position.z,
        pinchPreviewTargetPos.z,
        14,
        dt
      );
      pinchPreviewMesh.rotation.y = Math.sin(elapsed * 3.0) * 0.35;
    }

    // 10b. User-placed 3D ornaments (pop-in scale, gentle sway, galaxy morph)
    for (let i = 0; i < placedOrnaments.length; i++) {
      const o = placedOrnaments[i];
      o.currentScale = THREE.MathUtils.damp(o.currentScale, o.targetScale, 8.5, dt);
      const sway = state.reducedMotion ? 0 : Math.sin(elapsed * 1.6 + o.phase) * 0.06;
      const ox = THREE.MathUtils.lerp(o.tx, o.gx, sEase);
      const oy =
        THREE.MathUtils.lerp(o.ty, o.gy, sEase) +
        (state.reducedMotion ? 0 : Math.sin(elapsed * 1.1 + o.phase) * 0.06 * sEase);
      const oz = THREE.MathUtils.lerp(o.tz, o.gz, sEase);
      o.mesh.position.set(ox, oy, oz);
      o.mesh.rotation.y = o.baseRotY + sEase * elapsed * 0.35;
      o.mesh.rotation.z = sway;
      o.mesh.scale.setScalar(o.currentScale * THREE.MathUtils.lerp(1, 0.88, sEase));
    }

    controls.update();
  }

  function tick() {
    if (state.disposed) return;
    const now = performance.now();
    const dt = Math.min((now - lastTime) / 1000, 0.05);
    lastTime = now;

    if (!state.contextLost) {
      updateScene(dt);
      renderer.render(scene, camera);
    }

    if (isSoftwareGl) {
      afterDraw(tick);
    } else {
      frameId = requestAnimationFrame(tick);
    }
  }

  frameId = requestAnimationFrame(tick);

  // --- Public Control API ---
  return {
    resetView() {
      state.resettingCamera = true;
      state.resumeAutoRotateAt = performance.now() + 2000;
    },
    resetAll() {
      state.mode = 'tree';
      state.snowEnabled = true;
      state.lightsGlowing = true;
      state.autoRotate = !state.reducedMotion && !isSoftwareGl;
      applyThemeTargets('classic');
      state.resettingCamera = true;
      state.resumeAutoRotateAt = performance.now() + 1800;
    },
    rotateBy(deltaRadians) {
      if (!Number.isFinite(deltaRadians)) return;
      heroGroup.rotation.y += deltaRadians;
      state.resumeAutoRotateAt = performance.now() + 2400;
    },
    applyGestureRotation(deltaRadians, isActive, damping = 4.8) {
      const now = performance.now();
      state.gestureEngaged = Boolean(isActive);
      state.gestureDamping = Number.isFinite(damping) ? damping : 4.8;
      if (isActive) {
        state.resumeAutoRotateAt = now + 2600;
        state.resettingCamera = false;
      }
      if (Number.isFinite(deltaRadians) && Math.abs(deltaRadians) > 0) {
        const clamped = THREE.MathUtils.clamp(deltaRadians, -0.45, 0.45);
        heroGroup.rotation.y += clamped * 0.55;
        // Blend velocity for silky momentum coast when releasing wrist
        const instVel = THREE.MathUtils.clamp(clamped * 7.5, -5.2, 5.2);
        state.gestureVelocity = THREE.MathUtils.lerp(state.gestureVelocity, instVel, 0.55);
        state.gestureLastDeltaAt = now;
        state.resumeAutoRotateAt = now + 2800;
      }
    },
    setAutoRotate(enabled) {
      state.autoRotate = Boolean(enabled);
    },
    setLightsGlowing(enabled) {
      state.lightsGlowing = Boolean(enabled);
    },
    setSnowEnabled(enabled) {
      state.snowEnabled = Boolean(enabled);
    },
    setFormation(mode) {
      state.mode = mode === 'galaxy' ? 'galaxy' : 'tree';
    },
    setTheme(themeId) {
      applyThemeTargets(themeId);
    },
    setSelectedOrnament(type) {
      selectedOrnamentType = type || null;
    },
    updatePinchPreview(normPt, type) {
      updatePinchPreview(normPt, type);
    },
    dropPinchOrnament(normPt, type) {
      return dropPinchOrnament(normPt, type);
    },
    setGestureSnowWind(active, windForce = 0, snowBoost = 0) {
      state.gestureWindActive = Boolean(active);
      state.gestureWindTarget = THREE.MathUtils.clamp(windForce, -1, 1);
      state.gestureSnowBoostTarget = THREE.MathUtils.clamp(snowBoost, 0, 1);
    },
    hangOrnament(type, localPoint) {
      if (localPoint) {
        return addOrnamentAtLocalPoint(type || selectedOrnamentType, localPoint);
      }
      return hangOrnamentAuto(type || selectedOrnamentType);
    },
    hangOrnamentAuto(type) {
      return hangOrnamentAuto(type || selectedOrnamentType);
    },
    clearOrnaments() {
      clearAllOrnaments();
    },
    getOrnamentCount() {
      return placedOrnaments.length;
    },
    captureSnapshot(width = 1008, height = 858) {
      const prevWidth = Math.max(container.clientWidth, 1);
      const prevHeight = Math.max(container.clientHeight, 1);
      const prevPixelRatio = renderer.getPixelRatio();
      const prevAspect = camera.aspect;
      const prevCamPos = camera.position.clone();
      const prevTarget = controls.target.clone();

      const snapCanvas = document.createElement('canvas');
      snapCanvas.width = width;
      snapCanvas.height = height;
      const snapCtx = snapCanvas.getContext('2d');

      try {
        renderer.setPixelRatio(1);
        renderer.setSize(width, height, false);
        camera.aspect = width / height;
        camera.position.set(0, 3.25, 11.8);
        controls.target.set(0, 2.58, 0);
        camera.updateProjectionMatrix();
        controls.update();
        renderer.render(scene, camera);
        if (snapCtx) {
          snapCtx.drawImage(renderer.domElement, 0, 0, width, height);
        }
      } finally {
        renderer.setPixelRatio(prevPixelRatio);
        renderer.setSize(prevWidth, prevHeight, false);
        camera.aspect = prevAspect;
        camera.position.copy(prevCamPos);
        controls.target.copy(prevTarget);
        camera.updateProjectionMatrix();
        controls.update();
        renderer.render(scene, camera);
      }

      return snapCanvas;
    },
    dispose() {
      state.disposed = true;
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      reducedMotionQuery?.removeEventListener?.('change', handleReducedMotionChange);
      resizeObserver.disconnect();
      window.removeEventListener('resize', handleResize);
      controls.removeEventListener('start', handleControlStart);
      controls.removeEventListener('end', handleControlEnd);
      controls.dispose();
      renderer.domElement.removeEventListener('pointerdown', handleCanvasPointerDown);
      renderer.domElement.removeEventListener('pointerup', handleCanvasPointerUp);
      renderer.domElement.removeEventListener('webglcontextlost', handleContextLost);
      renderer.domElement.removeEventListener('webglcontextrestored', handleContextRestored);

      clearAllOrnaments();
      for (const item of disposables) {
        if (item && typeof item.dispose === 'function') {
          item.dispose();
        }
      }
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    },
  };
}
