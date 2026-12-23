import * as THREE from 'three';

export const MAX_ORNAMENTS = 32;

export const PHOTO_ASSET_URL = './assets/aistudio/image_84c6e7b0.png';

export const PHOTO_ORNAMENTS = Object.freeze([
  {
    id: 'photo',
    label: '角色照片',
    url: './assets/aistudio/image_84c6e7b0.png',
    color: '#8B5E3C',
    rimColor: '#F7C948',
    hint: '專屬照片掛飾',
    crop: { cxRatio: 0.5, cyRatio: 0.28, scale: 0.92 },
  },
  {
    id: 'photo-bunny',
    label: '小兔照片',
    url: './assets/aistudio/image_3bc7a188.png',
    color: '#EA4335',
    rimColor: '#EA4335',
    hint: '紅圍巾森林小兔',
    crop: { cxRatio: 0.49, cyRatio: 0.56, scale: 0.88 },
  },
  {
    id: 'photo-bear-bunny',
    label: '熊熊小兔',
    url: './assets/aistudio/image_37504df4.png',
    color: '#34A853',
    rimColor: '#34A853',
    hint: '螢火蟲樹屋合照',
    crop: { cxRatio: 0.42, cyRatio: 0.52, scale: 0.98 },
  },
]);

export const ORNAMENT_CATALOG = Object.freeze([
  { id: 'bauble', label: '聖誕球', color: '#EA4335', hint: '亮面彩球' },
  { id: 'star', label: '星星', color: '#FBBC04', hint: '立體金星' },
  { id: 'bell', label: '鈴鐺', color: '#F5B731', hint: '蝴蝶結銅鈴' },
  { id: 'cane', label: '糖果拐杖', color: '#EA4335', hint: '條紋拐杖糖' },
  { id: 'gingerbread', label: '薑餅人', color: '#B46E3C', hint: '糖霜餅乾' },
  { id: 'stocking', label: '小襪子', color: '#34A853', hint: '聖誕長襪' },
  { id: 'photo', label: '角色照片', color: '#8B5E3C', hint: '專屬照片掛飾' },
  { id: 'photo-bunny', label: '小兔照片', color: '#EA4335', hint: '紅圍巾森林小兔' },
  { id: 'photo-bear-bunny', label: '熊熊小兔', color: '#34A853', hint: '螢火蟲樹屋合照' },
]);

/**
 * Creates a circular CanvasTexture immediately with a warm cream placeholder
 * and updates it in-place once the photo image loads (safe for docs/ relative builds).
 */
export function createCircularPhotoTexture(
  url = PHOTO_ASSET_URL,
  size = 256,
  rimColor = '#ffffff',
  crop = { cxRatio: 0.5, cyRatio: 0.28, scale: 0.92 }
) {
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');

  const drawPlaceholder = () => {
    if (!ctx) return;
    ctx.clearRect(0, 0, size, size);
    const r = size * 0.46;
    ctx.beginPath();
    ctx.arc(size / 2, size / 2, r, 0, Math.PI * 2);
    ctx.fillStyle = '#fff5e6';
    ctx.fill();
    ctx.lineWidth = Math.max(3, size * 0.032);
    ctx.strokeStyle = rimColor;
    ctx.stroke();
  };

  drawPlaceholder();
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;

  if (typeof Image !== 'undefined') {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      if (!ctx) return;
      ctx.clearRect(0, 0, size, size);
      const r = size * 0.455;
      const cx = size / 2;
      const cy = size / 2;

      // Subtle soft halo behind the circular charm
      ctx.save();
      ctx.beginPath();
      ctx.arc(cx, cy, r + size * 0.03, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(255, 252, 245, 0.92)';
      ctx.fill();
      ctx.restore();

      // Circular cover crop centered nicely on each image's subject
      ctx.save();
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.closePath();
      ctx.clip();

      const iw = img.naturalWidth || img.width;
      const ih = img.naturalHeight || img.height;
      const side = Math.min(iw, ih) * (crop?.scale ?? 0.92);
      const rawSx = iw * (crop?.cxRatio ?? 0.5) - side * 0.5;
      const rawSy = ih * (crop?.cyRatio ?? 0.5) - side * 0.5;
      const sx = Math.max(0, Math.min(iw - side, rawSx));
      const sy = Math.max(0, Math.min(ih - side, rawSy));
      ctx.drawImage(img, sx, sy, side, side, cx - r, cy - r, r * 2, r * 2);
      ctx.restore();

      // Crisp border rim for readability against both snow and pine foliage
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.lineWidth = Math.max(3, size * 0.028);
      ctx.strokeStyle = rimColor;
      ctx.stroke();

      tex.needsUpdate = true;
    };
    img.src = url;
  }

  return tex;
}

const BAUBLE_SWATCHES = [0x4285f4, 0xea4335, 0xfbbc04, 0x34a853];

function createCandyStripeTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 128;
  const ctx = canvas.getContext('2d');
  if (!ctx) return new THREE.CanvasTexture(canvas);

  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, 128, 128);

  ctx.fillStyle = '#e53935';
  for (let y = -128; y < 256; y += 32) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(128, y + 64);
    ctx.lineTo(128, y + 80);
    ctx.lineTo(0, y + 16);
    ctx.closePath();
    ctx.fill();
  }

  // Thin festive green pin-stripe between red stripes
  ctx.fillStyle = '#2e7d32';
  for (let y = -128; y < 256; y += 32) {
    ctx.beginPath();
    ctx.moveTo(0, y + 20);
    ctx.lineTo(128, y + 84);
    ctx.lineTo(128, y + 87);
    ctx.lineTo(0, y + 23);
    ctx.closePath();
    ctx.fill();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(3, 1);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createStarShape(outerR = 0.2, innerR = 0.088, points = 5) {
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

function createGingerbreadBodyShape() {
  const s = new THREE.Shape();
  // Cute symmetrical cookie silhouette (feet at bottom, round head top)
  s.moveTo(-0.04, -0.18);
  s.lineTo(-0.09, -0.2);
  s.quadraticCurveTo(-0.14, -0.2, -0.12, -0.12);
  s.lineTo(-0.06, -0.02);
  s.lineTo(-0.16, 0.02);
  s.quadraticCurveTo(-0.2, 0.04, -0.16, 0.08);
  s.lineTo(-0.06, 0.08);
  s.absarc(0, 0.165, 0.095, -Math.PI * 0.65, Math.PI * 1.65, true);
  s.lineTo(0.06, 0.08);
  s.lineTo(0.16, 0.08);
  s.quadraticCurveTo(0.2, 0.04, 0.16, 0.02);
  s.lineTo(0.06, -0.02);
  s.lineTo(0.12, -0.12);
  s.quadraticCurveTo(0.14, -0.2, 0.09, -0.2);
  s.lineTo(0.04, -0.18);
  s.lineTo(0, -0.08);
  s.closePath();
  return s;
}

function createStockingShape() {
  const s = new THREE.Shape();
  s.moveTo(-0.075, 0.16);
  s.lineTo(0.075, 0.16);
  s.lineTo(0.075, -0.06);
  s.quadraticCurveTo(0.08, -0.17, -0.015, -0.19);
  s.lineTo(-0.12, -0.19);
  s.quadraticCurveTo(-0.19, -0.18, -0.18, -0.11);
  s.quadraticCurveTo(-0.17, -0.05, -0.095, -0.055);
  s.lineTo(-0.075, -0.05);
  s.closePath();
  return s;
}

/**
 * Shared geometry & material library for all 6 user-placed ornament types.
 * Keeps draw costs lightweight and disposes cleanly on unmount.
 */
export function createOrnamentLibrary() {
  const disposables = [];
  const track = (item) => {
    disposables.push(item);
    return item;
  };

  // Common metal hanger ring & gold material
  const goldMat = track(
    new THREE.MeshPhysicalMaterial({
      color: 0xf7c948,
      emissive: 0xd97706,
      emissiveIntensity: 0.22,
      roughness: 0.2,
      metalness: 0.88,
      clearcoat: 0.6,
    })
  );
  const redRibbonMat = track(
    new THREE.MeshStandardMaterial({
      color: 0xea4335,
      roughness: 0.34,
      metalness: 0.12,
    })
  );
  const whiteIcingMat = track(
    new THREE.MeshStandardMaterial({
      color: 0xffffff,
      roughness: 0.62,
      metalness: 0.02,
    })
  );
  const cookieMat = track(
    new THREE.MeshStandardMaterial({
      color: 0xb76f3a,
      roughness: 0.88,
      metalness: 0.02,
    })
  );
  const darkEyeMat = track(
    new THREE.MeshStandardMaterial({
      color: 0x2b1b10,
      roughness: 0.4,
      metalness: 0.05,
    })
  );
  const candyTex = track(createCandyStripeTexture());
  const candyMat = track(
    new THREE.MeshPhysicalMaterial({
      map: candyTex,
      roughness: 0.22,
      metalness: 0.05,
      clearcoat: 0.9,
      clearcoatRoughness: 0.12,
    })
  );

  // Bauble materials (GDG 4 colors)
  const baubleMats = BAUBLE_SWATCHES.map((hex) =>
    track(
      new THREE.MeshPhysicalMaterial({
        color: hex,
        roughness: 0.16,
        metalness: 0.72,
        clearcoat: 1.0,
        clearcoatRoughness: 0.1,
      })
    )
  );
  const stockingMats = [0xea4335, 0x34a853, 0x4285f4].map((hex) =>
    track(
      new THREE.MeshStandardMaterial({
        color: hex,
        roughness: 0.82,
        metalness: 0.02,
      })
    )
  );

  // Shared geometries
  const hangerGeo = track(new THREE.TorusGeometry(0.032, 0.009, 6, 14));
  const capGeo = track(new THREE.CylinderGeometry(0.042, 0.048, 0.055, 10));
  const baubleGeo = track(new THREE.SphereGeometry(0.165, 20, 18));

  const starGeo = track(
    new THREE.ExtrudeGeometry(createStarShape(0.21, 0.095, 5), {
      depth: 0.055,
      bevelEnabled: true,
      bevelThickness: 0.02,
      bevelSize: 0.018,
      bevelSegments: 2,
    })
  );
  starGeo.center();
  starGeo.rotateZ(Math.PI);

  const bellProfile = [
    new THREE.Vector2(0.0, 0.15),
    new THREE.Vector2(0.055, 0.145),
    new THREE.Vector2(0.085, 0.09),
    new THREE.Vector2(0.115, -0.02),
    new THREE.Vector2(0.155, -0.11),
    new THREE.Vector2(0.175, -0.14),
    new THREE.Vector2(0.145, -0.145),
  ];
  const bellGeo = track(new THREE.LatheGeometry(bellProfile, 22));
  const clapperGeo = track(new THREE.SphereGeometry(0.042, 12, 10));
  const bowLoopGeo = track(new THREE.TorusGeometry(0.046, 0.014, 8, 16));

  const caneCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, -0.22, 0),
    new THREE.Vector3(0, 0.08, 0),
    new THREE.Vector3(0.01, 0.16, 0),
    new THREE.Vector3(0.065, 0.21, 0),
    new THREE.Vector3(0.13, 0.185, 0),
    new THREE.Vector3(0.15, 0.115, 0),
  ]);
  const caneGeo = track(new THREE.TubeGeometry(caneCurve, 28, 0.036, 10, false));

  const gingerbreadGeo = track(
    new THREE.ExtrudeGeometry(createGingerbreadBodyShape(), {
      depth: 0.048,
      bevelEnabled: true,
      bevelThickness: 0.014,
      bevelSize: 0.01,
      bevelSegments: 2,
    })
  );
  gingerbreadGeo.center();
  const dotGeo = track(new THREE.SphereGeometry(0.02, 10, 8));
  const eyeGeo = track(new THREE.SphereGeometry(0.016, 8, 8));

  const stockingGeo = track(
    new THREE.ExtrudeGeometry(createStockingShape(), {
      depth: 0.056,
      bevelEnabled: true,
      bevelThickness: 0.018,
      bevelSize: 0.014,
      bevelSegments: 2,
    })
  );
  stockingGeo.center();
  const cuffGeo = track(new THREE.BoxGeometry(0.195, 0.08, 0.105));

  // Framed double-sided circular photo medallions for all user photos
  const photoFaceMats = {};
  for (const p of PHOTO_ORNAMENTS) {
    const tex = track(createCircularPhotoTexture(p.url, 256, p.rimColor, p.crop));
    photoFaceMats[p.id] = track(
      new THREE.MeshBasicMaterial({
        map: tex,
        transparent: true,
      })
    );
  }
  const photoFrameGeo = track(new THREE.CylinderGeometry(0.225, 0.225, 0.042, 32));
  photoFrameGeo.rotateX(Math.PI / 2);
  const photoFaceGeo = track(new THREE.CircleGeometry(0.212, 32));

  function build(type, variantIndex = 0) {
    const group = new THREE.Group();

    const addHanger = (y) => {
      const hanger = new THREE.Mesh(hangerGeo, goldMat);
      hanger.position.y = y;
      group.add(hanger);
    };

    switch (type) {
      case 'star': {
        const mesh = new THREE.Mesh(starGeo, goldMat);
        mesh.castShadow = true;
        group.add(mesh);
        addHanger(0.21);
        break;
      }
      case 'bell': {
        const bell = new THREE.Mesh(bellGeo, goldMat);
        bell.castShadow = true;
        group.add(bell);

        const clapper = new THREE.Mesh(clapperGeo, goldMat);
        clapper.position.y = -0.14;
        group.add(clapper);

        for (const side of [-1, 1]) {
          const loop = new THREE.Mesh(bowLoopGeo, redRibbonMat);
          loop.position.set(side * 0.048, 0.155, 0.02);
          loop.rotation.z = side * 0.45;
          group.add(loop);
        }
        addHanger(0.21);
        break;
      }
      case 'cane': {
        const cane = new THREE.Mesh(caneGeo, candyMat);
        cane.position.set(-0.04, 0, 0);
        cane.castShadow = true;
        group.add(cane);

        const tieL = new THREE.Mesh(bowLoopGeo, redRibbonMat);
        tieL.scale.setScalar(0.8);
        tieL.position.set(-0.075, 0.04, 0.036);
        tieL.rotation.z = 0.5;
        const tieR = new THREE.Mesh(bowLoopGeo, redRibbonMat);
        tieR.scale.setScalar(0.8);
        tieR.position.set(-0.005, 0.04, 0.036);
        tieR.rotation.z = -0.5;
        group.add(tieL, tieR);
        group.rotation.z = -0.22;
        break;
      }
      case 'gingerbread': {
        const body = new THREE.Mesh(gingerbreadGeo, cookieMat);
        body.castShadow = true;
        group.add(body);

        // White icing buttons on torso
        for (let i = 0; i < 2; i++) {
          const btn = new THREE.Mesh(dotGeo, i === 0 ? redRibbonMat : whiteIcingMat);
          btn.position.set(0, 0.02 - i * 0.068, 0.038);
          group.add(btn);
        }
        // Eyes
        for (const side of [-1, 1]) {
          const eye = new THREE.Mesh(eyeGeo, darkEyeMat);
          eye.position.set(side * 0.034, 0.155, 0.038);
          group.add(eye);
        }
        // Subtle rosy icing bow tie
        for (const side of [-1, 1]) {
          const bow = new THREE.Mesh(dotGeo, redRibbonMat);
          bow.scale.set(1.2, 0.72, 0.6);
          bow.position.set(side * 0.025, 0.072, 0.04);
          group.add(bow);
        }
        addHanger(0.245);
        break;
      }
      case 'stocking': {
        const sock = new THREE.Mesh(
          stockingGeo,
          stockingMats[variantIndex % stockingMats.length]
        );
        sock.castShadow = true;
        group.add(sock);

        const cuff = new THREE.Mesh(cuffGeo, whiteIcingMat);
        cuff.position.set(0.032, 0.145, 0);
        cuff.castShadow = true;
        group.add(cuff);
        addHanger(0.22);
        break;
      }
      case 'photo':
      case 'photo-bunny':
      case 'photo-bear-bunny': {
        const frame = new THREE.Mesh(photoFrameGeo, goldMat);
        frame.castShadow = true;
        group.add(frame);

        const faceMat = photoFaceMats[type] || photoFaceMats.photo;
        const front = new THREE.Mesh(photoFaceGeo, faceMat);
        front.position.z = 0.023;
        group.add(front);

        const back = new THREE.Mesh(photoFaceGeo, faceMat);
        back.position.z = -0.023;
        back.rotation.y = Math.PI;
        group.add(back);

        addHanger(0.25);
        break;
      }
      case 'bauble':
      default: {
        const mat = baubleMats[variantIndex % baubleMats.length];
        const ball = new THREE.Mesh(baubleGeo, mat);
        ball.castShadow = true;
        group.add(ball);

        const cap = new THREE.Mesh(capGeo, goldMat);
        cap.position.y = 0.172;
        group.add(cap);
        addHanger(0.22);
        break;
      }
    }

    group.userData.ornamentType = type;
    return group;
  }

  return {
    build,
    dispose() {
      for (const item of disposables) {
        if (item && typeof item.dispose === 'function') {
          item.dispose();
        }
      }
    },
  };
}
