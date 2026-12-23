export const KNOB_PRESETS = Object.freeze({
  relaxed: Object.freeze({
    id: 'relaxed',
    label: '輕鬆',
    gain: 3.1,
    deadzone: 0.012,     // ~0.7 deg — filters micro noise, responds to gentle twist
    smoothAlpha: 0.36,   // responsive low-latency feel
    maxDeltaPerFrame: 0.36,
    releaseDamping: 4.8,
  }),
  standard: Object.freeze({
    id: 'standard',
    label: '標準',
    gain: 2.15,
    deadzone: 0.018,     // ~1.0 deg
    smoothAlpha: 0.28,
    maxDeltaPerFrame: 0.28,
    releaseDamping: 5.5,
  }),
  precise: Object.freeze({
    id: 'precise',
    label: '精準',
    gain: 1.25,
    deadzone: 0.026,     // ~1.5 deg
    smoothAlpha: 0.22,
    maxDeltaPerFrame: 0.2,
    releaseDamping: 6.4,
  }),
});

export const DEFAULT_KNOB_PRESET = 'relaxed';

/**
 * Wraps an angle difference onto the shortest path [-π, π].
 * Correctly handles crossing between +π and -π without sudden 360° jumps.
 */
export function shortestAngleDelta(prevAngle, nextAngle) {
  let diff = nextAngle - prevAngle;
  while (diff > Math.PI) diff -= Math.PI * 2;
  while (diff < -Math.PI) diff += Math.PI * 2;
  return diff;
}

function dist2D(a, b) {
  const dx = a.x - b.x;
  const dy = a.y - b.y;
  return Math.hypot(dx, dy);
}

/**
 * Computes wrist → index-tip direction angle in mirrored preview coordinates
 * so clockwise wrist twist in front of the user yields positive angle delta.
 */
export function getMirroredIndexAngle(landmarks) {
  if (!landmarks || landmarks.length < 9) return null;
  const wrist = landmarks[0];
  const tip = landmarks[8];
  const dx = -(tip.x - wrist.x); // mirrored X matches CSS scaleX(-1)
  const dy = tip.y - wrist.y;
  if (Math.hypot(dx, dy) < 1e-4) return null;
  return Math.atan2(dy, dx);
}

function isFingerCurled(landmarks, mcpIdx, pipIdx, tipIdx, palmSize, relaxed) {
  const wrist = landmarks[0];
  const mcp = landmarks[mcpIdx];
  const pip = landmarks[pipIdx];
  const tip = landmarks[tipIdx];
  const dTipWrist = dist2D(tip, wrist);
  const dPipWrist = dist2D(pip, wrist);
  const dTipMcp = dist2D(tip, mcp);
  const ratioLimit = relaxed ? 1.15 : 1.06;
  const mcpLimit = relaxed ? 0.72 : 0.62;
  return dTipWrist <= dPipWrist * ratioLimit || dTipMcp <= palmSize * mcpLimit;
}

/**
 * Detects whether a hand is holding the index-finger "dial / knob" pose:
 * index finger extended, middle/ring/pinky curled (thumb relaxed & ignored).
 */
export function isIndexKnobPose(landmarks, relaxed = false) {
  if (!landmarks || landmarks.length < 21) return false;
  const wrist = landmarks[0];
  const middleMcp = landmarks[9];
  const palmSize = dist2D(middleMcp, wrist);
  if (palmSize < 1e-3) return false;

  const indexTip = landmarks[8];
  const indexPip = landmarks[6];
  const indexMcp = landmarks[5];

  const extRatio = relaxed ? 1.08 : 1.15;
  const extPalmRatio = relaxed ? 0.36 : 0.42;
  const indexExtended =
    dist2D(indexTip, wrist) > dist2D(indexPip, wrist) * extRatio &&
    dist2D(indexTip, indexMcp) > palmSize * extPalmRatio;

  if (!indexExtended) return false;

  const middleCurled = isFingerCurled(landmarks, 9, 10, 12, palmSize, relaxed);
  const ringCurled = isFingerCurled(landmarks, 13, 14, 16, palmSize, relaxed);
  const pinkyCurled = isFingerCurled(landmarks, 17, 18, 20, palmSize, relaxed);

  return middleCurled && ringCurled && pinkyCurled;
}

function getHandCenter(landmarks) {
  const wrist = landmarks[0];
  const mcp = landmarks[9];
  return {
    x: (wrist.x + mcp.x) * 0.5,
    y: (wrist.y + mcp.y) * 0.5,
  };
}

function getHandednessLabel(handednessList, index) {
  const entry = handednessList?.[index]?.[0];
  return entry?.categoryName || entry?.displayName || null;
}

/**
 * Stateful, pure-JS controller converting hand landmark frames into smooth,
 * jitter-free continuous rotation deltas for the Christmas tree.
 */
export function createKnobGestureController(initialPreset = DEFAULT_KNOB_PRESET) {
  let presetId = KNOB_PRESETS[initialPreset] ? initialPreset : DEFAULT_KNOB_PRESET;
  let activeHandKey = null;     // e.g. 'Left', 'Right', or null
  let activeCenter = null;      // { x, y } for matching when handedness unavailable
  let prevAngle = null;
  let smoothedDelta = 0;
  let lastTimestamp = null;
  let isEngaged = false;
  let confirmFrames = 0;
  let lastHandIndex = -1;

  const MAX_GAP_MS = 320;
  const HAND_SWITCH_DIST = 0.28;

  function resetTracking() {
    activeHandKey = null;
    activeCenter = null;
    prevAngle = null;
    smoothedDelta = 0;
    isEngaged = false;
    confirmFrames = 0;
    lastHandIndex = -1;
  }

  function pickCandidateHand(hands, handednessList) {
    if (!hands || hands.length === 0) return null;

    const candidates = [];
    for (let i = 0; i < hands.length; i++) {
      const lm = hands[i];
      const key = getHandednessLabel(handednessList, i);
      const center = getHandCenter(lm);
      const matchesActive =
        isEngaged &&
        ((activeHandKey && key && key === activeHandKey) ||
          (!activeHandKey &&
            activeCenter &&
            Math.hypot(center.x - activeCenter.x, center.y - activeCenter.y) < HAND_SWITCH_DIST));

      const poseOk = isIndexKnobPose(lm, matchesActive);
      if (poseOk) {
        candidates.push({ index: i, landmarks: lm, key, center, matchesActive });
      }
    }

    if (candidates.length === 0) return null;
    // Stay locked to active hand if it's still holding the knob pose
    const locked = candidates.find((c) => c.matchesActive);
    return locked || candidates[0];
  }

  /**
   * Processes one frame of detected hands.
   * @param {Array<Array<{x:number,y:number,z?:number}>>} hands
   * @param {number} timestampMs
   * @param {Array<Array<{categoryName?:string}>>} [handednessList]
   * @returns {{ deltaRotation: number, active: boolean, handIndex: number, turning: boolean, handCount: number, angle: number | null, resetOccurred: boolean }}
   */
  function update(hands, timestampMs, handednessList = []) {
    const preset = KNOB_PRESETS[presetId];
    const handCount = hands?.length || 0;

    // Tracking dropout timeout → cleanly re-baseline on next sight
    if (lastTimestamp !== null && timestampMs - lastTimestamp > MAX_GAP_MS) {
      resetTracking();
      lastTimestamp = timestampMs;
      return {
        deltaRotation: 0,
        active: false,
        handIndex: -1,
        turning: false,
        handCount,
        angle: null,
        resetOccurred: true,
      };
    }
    lastTimestamp = timestampMs;

    const chosen = pickCandidateHand(hands, handednessList);
    if (!chosen) {
      const wasEngaged = isEngaged;
      resetTracking();
      return {
        deltaRotation: 0,
        active: false,
        handIndex: -1,
        turning: false,
        handCount,
        angle: null,
        resetOccurred: wasEngaged,
      };
    }

    const angle = getMirroredIndexAngle(chosen.landmarks);
    if (angle === null) {
      resetTracking();
      return {
        deltaRotation: 0,
        active: false,
        handIndex: -1,
        turning: false,
        handCount,
        angle: null,
        resetOccurred: true,
      };
    }

    // Detect hand swap → re-baseline immediately so angle never jumps
    const swappedHand =
      isEngaged &&
      ((activeHandKey && chosen.key && chosen.key !== activeHandKey) ||
        (activeCenter &&
          Math.hypot(chosen.center.x - activeCenter.x, chosen.center.y - activeCenter.y) >
            HAND_SWITCH_DIST));

    if (!isEngaged || prevAngle === null || swappedHand) {
      activeHandKey = chosen.key;
      activeCenter = chosen.center;
      prevAngle = angle;
      smoothedDelta = 0;
      lastHandIndex = chosen.index;
      confirmFrames = 1;
      isEngaged = true;
      return {
        deltaRotation: 0,
        active: true,
        handIndex: chosen.index,
        turning: false,
        handCount,
        angle,
        resetOccurred: true,
      };
    }

    // Update anchor tracking info
    activeHandKey = chosen.key;
    activeCenter = chosen.center;
    lastHandIndex = chosen.index;

    const rawDelta = shortestAngleDelta(prevAngle, angle);
    prevAngle = angle;
    confirmFrames += 1;

    // Ignore first stabilization transition frame after pose engagement
    if (confirmFrames < 2) {
      return {
        deltaRotation: 0,
        active: true,
        handIndex: chosen.index,
        turning: false,
        handCount,
        angle,
        resetOccurred: false,
      };
    }

    // Reject single-frame spike glitch
    if (Math.abs(rawDelta) > preset.maxDeltaPerFrame * 2.2) {
      smoothedDelta = 0;
      return {
        deltaRotation: 0,
        active: true,
        handIndex: chosen.index,
        turning: false,
        handCount,
        angle,
        resetOccurred: true,
      };
    }

    // Deadzone filter prevents stationary jitter drift
    const filtered = Math.abs(rawDelta) < preset.deadzone ? 0 : rawDelta;
    const clamped = Math.max(
      -preset.maxDeltaPerFrame,
      Math.min(preset.maxDeltaPerFrame, filtered)
    );

    if (filtered === 0) {
      smoothedDelta *= 0.35;
      if (Math.abs(smoothedDelta) < 0.001) smoothedDelta = 0;
    } else {
      smoothedDelta = smoothedDelta + (clamped - smoothedDelta) * preset.smoothAlpha;
    }

    const deltaRotation = smoothedDelta * preset.gain;
    return {
      deltaRotation,
      active: true,
      handIndex: chosen.index,
      turning: Math.abs(deltaRotation) > 0.002,
      handCount,
      angle,
      resetOccurred: false,
    };
  }

  return {
    update,
    reset: resetTracking,
    setPreset(nextId) {
      if (KNOB_PRESETS[nextId]) {
        presetId = nextId;
      }
    },
    getPreset() {
      return KNOB_PRESETS[presetId];
    },
    getActiveHandIndex: () => lastHandIndex,
  };
}
