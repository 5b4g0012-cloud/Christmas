import { FilesetResolver, HandLandmarker } from '@mediapipe/tasks-vision';

export const MEDIAPIPE_VERSION = '0.10.18';
const WASM_BASE_URL = `https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@${MEDIAPIPE_VERSION}/wasm`;
const MODEL_ASSET_URL =
  'https://storage.googleapis.com/mediapipe-models/hand_landmarker/hand_landmarker/float16/1/hand_landmarker.task';

// Standard 21-point MediaPipe hand skeleton connections
const HAND_CONNECTIONS = [
  [0, 1], [1, 2], [2, 3], [3, 4],       // Thumb
  [0, 5], [5, 6], [6, 7], [7, 8],       // Index
  [5, 9], [9, 10], [10, 11], [11, 12],  // Middle
  [9, 13], [13, 14], [14, 15], [15, 16],// Ring
  [13, 17], [0, 17], [17, 18], [18, 19], [19, 20], // Pinky & Palm
];

const FINGERTIP_INDICES = new Set([4, 8, 12, 16, 20]);

// GDG four-color mapping per joint index
function getJointColor(index) {
  if (index >= 1 && index <= 4) return '#4285F4';   // Thumb: Blue
  if (index >= 5 && index <= 8) return '#EA4335';   // Index: Red
  if (index >= 9 && index <= 12) return '#FBBC04';  // Middle: Yellow
  if (index >= 13 && index <= 16) return '#34A853'; // Ring: Green
  if (index >= 17 && index <= 20) return '#4285F4'; // Pinky: Blue
  return '#FFFFFF';                                 // Wrist
}

function getBoneColor(a, b) {
  if (b <= 4 || a >= 17 || b >= 17) return 'rgba(66, 133, 244, 0.85)';
  if (b <= 8) return 'rgba(234, 67, 53, 0.85)';
  if (b <= 12) return 'rgba(251, 188, 4, 0.88)';
  if (b <= 16) return 'rgba(52, 168, 83, 0.85)';
  return 'rgba(255, 255, 255, 0.78)';
}

/**
 * Checks whether the current browser context allows getUserMedia.
 */
export function isCameraContextSupported() {
  if (typeof window === 'undefined') return false;
  if (window.location.protocol === 'file:') return false;
  const isLocalhost =
    window.location.hostname === 'localhost' ||
    window.location.hostname === '127.0.0.1' ||
    window.location.hostname === '[::1]';
  return Boolean(window.isSecureContext || isLocalhost);
}

/**
 * Maps a normalized landmark (0..1 in raw video coordinates) to the exact
 * mirrored, object-cover-cropped overlay canvas CSS coordinates.
 */
function mapLandmarkToMirroredCanvas(lm, videoW, videoH, canvasCssW, canvasCssH) {
  if (!videoW || !videoH || !canvasCssW || !canvasCssH) {
    return { x: 0, y: 0 };
  }
  const scale = Math.max(canvasCssW / videoW, canvasCssH / videoH);
  const drawW = videoW * scale;
  const drawH = videoH * scale;
  const offsetX = (canvasCssW - drawW) / 2;
  const offsetY = (canvasCssH - drawH) / 2;

  // CSS scaleX(-1) mirrors the video horizontally inside its box
  const rawX = lm.x * drawW + offsetX;
  const x = canvasCssW - rawX;
  const y = lm.y * drawH + offsetY;
  return { x, y };
}

function drawHandsOverlay(canvas, video, hands, activeHandIndex = -1, activeMode = 'idle') {
  const rect = canvas.getBoundingClientRect();
  const cssW = Math.max(Math.round(rect.width), 1);
  const cssH = Math.max(Math.round(rect.height), 1);
  const dpr = Math.min(window.devicePixelRatio || 1, 2);

  if (canvas.width !== Math.round(cssW * dpr) || canvas.height !== Math.round(cssH * dpr)) {
    canvas.width = Math.round(cssW * dpr);
    canvas.height = Math.round(cssH * dpr);
  }

  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.clearRect(0, 0, cssW, cssH);

  if (!hands || hands.length === 0) return;

  const vw = video.videoWidth;
  const vh = video.videoHeight;
  const isHeartMode = activeMode === 'heart';
  const isKnobMode = activeMode === 'knob' || activeMode === 'knob-turn';

  for (let h = 0; h < hands.length; h++) {
    const landmarks = hands[h];
    const isActiveHand = h === activeHandIndex;
    const pts = landmarks.map((lm) =>
      mapLandmarkToMirroredCanvas(lm, vw, vh, cssW, cssH)
    );

    // Subtle dark backing stroke so bones remain crisp on bright backgrounds
    ctx.lineCap = 'round';
    for (const [a, b] of HAND_CONNECTIONS) {
      const pa = pts[a];
      const pb = pts[b];
      const isHeartBone = isActiveHand && isHeartMode && (b <= 4 || (b >= 5 && b <= 8));
      const isActiveIndex = isActiveHand && isKnobMode && b >= 5 && b <= 8;

      if (isHeartBone) {
        ctx.strokeStyle = 'rgba(244, 114, 182, 0.55)';
        ctx.lineWidth = 6.2;
      } else if (isActiveIndex) {
        ctx.strokeStyle = 'rgba(251, 188, 4, 0.55)';
        ctx.lineWidth = 6.2;
      } else {
        ctx.strokeStyle = 'rgba(15, 37, 68, 0.45)';
        ctx.lineWidth = 4.2;
      }
      ctx.beginPath();
      ctx.moveTo(pa.x, pa.y);
      ctx.lineTo(pb.x, pb.y);
      ctx.stroke();

      if (isHeartBone) {
        ctx.strokeStyle = '#F472B6';
        ctx.lineWidth = 2.9;
      } else if (isActiveIndex) {
        ctx.strokeStyle = '#FBBC04';
        ctx.lineWidth = 2.9;
      } else {
        ctx.strokeStyle = getBoneColor(a, b);
        ctx.lineWidth = 2.2;
      }
      ctx.beginPath();
      ctx.moveTo(pa.x, pa.y);
      ctx.lineTo(pb.x, pb.y);
      ctx.stroke();
    }

    // Joints + luminous fingertip glow halos
    for (let i = 0; i < pts.length; i++) {
      const p = pts[i];
      const isHeartTip = isActiveHand && isHeartMode && (i === 4 || i === 8);
      const isIndexTip = isActiveHand && isKnobMode && i === 8;
      const color = isHeartTip ? '#F472B6' : isIndexTip ? '#FBBC04' : getJointColor(i);
      const isTip = FINGERTIP_INDICES.has(i);

      if (isTip) {
        const glowR = isHeartTip || isIndexTip ? 18 : 14;
        const glow = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, glowR);
        glow.addColorStop(0, color);
        glow.addColorStop(0.45, color + '99');
        glow.addColorStop(1, color + '00');
        ctx.fillStyle = glow;
        ctx.beginPath();
        ctx.arc(p.x, p.y, glowR, 0, Math.PI * 2);
        ctx.fill();
      }

      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.arc(
        p.x,
        p.y,
        isHeartTip || isIndexTip ? 6 : isTip ? 4.8 : i === 0 ? 4.2 : 3.2,
        0,
        Math.PI * 2
      );
      ctx.fill();

      ctx.strokeStyle = '#FFFFFF';
      ctx.lineWidth = isTip ? 1.8 : 1.1;
      ctx.stroke();
    }
  }
}

function clearCanvas(canvas) {
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, canvas.width, canvas.height);
  }
}

function stopMediaStream(stream) {
  if (!stream) return;
  const tracks = stream.getTracks();
  for (const track of tracks) {
    try {
      track.stop();
    } catch {
      // Ignore already-stopped track errors
    }
  }
}

/**
 * Creates a strictly local, single-loop Hand Landmarker manager.
 * Processes camera frames purely inside the browser — zero network upload.
 */
export function createHandTracker({
  onStatusChange,
  onHandsDetected,
} = {}) {
  let landmarker = null;
  let activeDelegate = null;
  let stream = null;
  let rafId = 0;
  let sessionId = 0;
  let lastVideoTime = -1;
  let lastDetectAt = 0;
  let activeVideo = null;
  let activeCanvas = null;
  let running = false;

  const isCompact =
    typeof window !== 'undefined' ? window.innerWidth < 768 : false;
  const detectIntervalMs = isCompact ? 82 : 56; // ~12 FPS mobile / ~18 FPS desktop

  function emitStatus(status, extra = {}) {
    if (typeof onStatusChange === 'function') {
      onStatusChange({
        status,
        delegate: activeDelegate,
        handCount: extra.handCount ?? 0,
        message: extra.message ?? null,
      });
    }
  }

  async function ensureLandmarker(currentSession) {
    if (landmarker) return landmarker;

    emitStatus('loading-model');
    const vision = await FilesetResolver.forVisionTasks(WASM_BASE_URL);
    if (currentSession !== sessionId) return null;

    try {
      const instance = await HandLandmarker.createFromOptions(vision, {
        baseOptions: {
          modelAssetPath: MODEL_ASSET_URL,
          delegate: 'GPU',
        },
        runningMode: 'VIDEO',
        numHands: 2,
        minHandDetectionConfidence: 0.5,
        minHandPresenceConfidence: 0.5,
        minTrackingConfidence: 0.5,
      });
      if (currentSession !== sessionId) {
        instance.close?.();
        return null;
      }
      landmarker = instance;
      activeDelegate = 'GPU';
      return landmarker;
    } catch {
      // GPU initialization failed — attempt CPU fallback transparently
      if (currentSession !== sessionId) return null;
      emitStatus('loading-cpu');
      const instance = await HandLandmarker.createFromOptions(vision, {
        baseOptions: {
          modelAssetPath: MODEL_ASSET_URL,
          delegate: 'CPU',
        },
        runningMode: 'VIDEO',
        numHands: 2,
        minHandDetectionConfidence: 0.5,
        minHandPresenceConfidence: 0.5,
        minTrackingConfidence: 0.5,
      });
      if (currentSession !== sessionId) {
        instance.close?.();
        return null;
      }
      landmarker = instance;
      activeDelegate = 'CPU';
      return landmarker;
    }
  }

  function stopLoopOnly() {
    if (rafId) {
      cancelAnimationFrame(rafId);
      rafId = 0;
    }
    running = false;
    lastVideoTime = -1;
    lastDetectAt = 0;
  }

  function stopInternal(silent = false) {
    sessionId += 1;
    stopLoopOnly();
    stopMediaStream(stream);
    stream = null;
    if (activeVideo) {
      try {
        activeVideo.pause();
      } catch {
        // Ignore pause race
      }
      activeVideo.srcObject = null;
    }
    clearCanvas(activeCanvas);
    activeVideo = null;
    activeCanvas = null;
    if (!silent) {
      emitStatus('idle');
      onHandsDetected?.([], [], performance.now());
    }
  }

  function stop() {
    stopInternal(false);
  }

  async function start(videoEl, canvasEl) {
    // Silently clean up any previous session so we don't emit a bogus 'idle' status into the UI
    stopInternal(true);
    const currentSession = sessionId;
    activeVideo = videoEl;
    activeCanvas = canvasEl;

    if (!isCameraContextSupported()) {
      emitStatus('error-insecure', {
        message: '攝影機功能需要 HTTPS 或 localhost 環境，無法直接以 file:// 開啟。',
      });
      return false;
    }

    if (!navigator.mediaDevices || typeof navigator.mediaDevices.getUserMedia !== 'function') {
      emitStatus('error-denied', {
        message: '目前瀏覽器不支援攝影機存取，請改用新版 Chrome、Edge 或 Safari。',
      });
      return false;
    }

    emitStatus('loading-camera');

    let mediaStream;
    try {
      mediaStream = await navigator.mediaDevices.getUserMedia({
        video: {
          facingMode: 'user',
          width: { ideal: 640 },
          height: { ideal: 480 },
        },
        audio: false,
      });
    } catch (err) {
      if (currentSession !== sessionId) return false;
      const errName = err && typeof err === 'object' ? err.name : '';
      if (errName === 'NotAllowedError' || errName === 'PermissionDeniedError') {
        emitStatus('error-denied', {
          message: '尚未取得攝影機權限，請在瀏覽器網址列允許存取後再重試。',
        });
      } else if (errName === 'NotFoundError' || errName === 'DevicesNotFoundError') {
        emitStatus('error-denied', {
          message: '找不到可用的攝影機裝置，請確認鏡頭已連接。',
        });
      } else {
        emitStatus('error-denied', {
          message: '無法開啟攝影機，請確認沒有其他應用程式正在佔用鏡頭。',
        });
      }
      return false;
    }

    if (currentSession !== sessionId) {
      stopMediaStream(mediaStream);
      return false;
    }

    stream = mediaStream;
    videoEl.srcObject = mediaStream;
    videoEl.playsInline = true;
    videoEl.muted = true;

    try {
      await videoEl.play();
    } catch {
      // Some browsers require metadata ready before play settles
    }

    if (currentSession !== sessionId) {
      stop();
      return false;
    }

    try {
      const detector = await ensureLandmarker(currentSession);
      if (!detector || currentSession !== sessionId) {
        return false;
      }
    } catch {
      if (currentSession !== sessionId) return false;
      stopMediaStream(stream);
      stream = null;
      videoEl.srcObject = null;
      emitStatus('error-model', {
        message: '手部辨識模型下載失敗，請檢查網路連線後再點一次重試。',
      });
      return false;
    }

    running = true;
    let lastReportedCount = -1;
    emitStatus('no-hand', { handCount: 0 });

    const loop = () => {
      if (!running || currentSession !== sessionId || !activeVideo || !activeCanvas || !landmarker) {
        return;
      }

      const now = performance.now();
      if (
        activeVideo.readyState >= 2 &&
        activeVideo.videoWidth > 0 &&
        activeVideo.currentTime !== lastVideoTime &&
        now - lastDetectAt >= detectIntervalMs
      ) {
        lastVideoTime = activeVideo.currentTime;
        lastDetectAt = now;
        try {
          const result = landmarker.detectForVideo(activeVideo, now);
          const hands = result?.landmarks || [];
          const handednesses = result?.handednesses || [];
          const maybeResult = onHandsDetected?.(hands, handednesses, now);
          const activeIdx =
            typeof maybeResult === 'number'
              ? maybeResult
              : typeof maybeResult?.handIndex === 'number'
              ? maybeResult.handIndex
              : -1;
          const activeMode =
            maybeResult && typeof maybeResult === 'object' ? maybeResult.mode ?? 'idle' : 'idle';
          drawHandsOverlay(activeCanvas, activeVideo, hands, activeIdx, activeMode);
          const count = hands.length;
          if (count !== lastReportedCount) {
            lastReportedCount = count;
            emitStatus(count > 0 ? 'detected' : 'no-hand', { handCount: count });
          }
        } catch {
          // Keep loop alive if a single frame decode hiccups
        }
      }

      rafId = requestAnimationFrame(loop);
    };

    rafId = requestAnimationFrame(loop);
    return true;
  }

  function dispose() {
    stop();
    if (landmarker) {
      try {
        landmarker.close();
      } catch {
        // Ignore close error
      }
      landmarker = null;
    }
    activeDelegate = null;
  }

  return {
    start,
    stop,
    dispose,
    isRunning: () => running,
  };
}
