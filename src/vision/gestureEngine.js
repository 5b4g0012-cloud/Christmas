import {
  createKnobGestureController,
  DEFAULT_KNOB_PRESET,
} from './knobGesture.js';

function dist2D(a, b) {
  return Math.hypot(a.x - b.x, a.y - b.y);
}

function getPalmSize(landmarks) {
  if (!landmarks || landmarks.length < 21) return 0;
  return dist2D(landmarks[9], landmarks[0]);
}

function getPalmCenterMirrored(landmarks) {
  const wrist = landmarks[0];
  const mcp = landmarks[9];
  return {
    x: 1 - (wrist.x + mcp.x) * 0.5, // mirrored 0..1 (left=0, right=1 as user sees it)
    y: (wrist.y + mcp.y) * 0.5,     // 0=top, 1=bottom
  };
}

function isFingerExtended(landmarks, mcpIdx, pipIdx, tipIdx, palmSize, ratio = 1.12) {
  const wrist = landmarks[0];
  return (
    dist2D(landmarks[tipIdx], wrist) > dist2D(landmarks[pipIdx], wrist) * ratio &&
    dist2D(landmarks[tipIdx], landmarks[mcpIdx]) > palmSize * 0.42
  );
}

function isFingerTightlyCurled(landmarks, mcpIdx, pipIdx, tipIdx, palmSize) {
  const wrist = landmarks[0];
  const dTipWrist = dist2D(landmarks[tipIdx], wrist);
  const dPipWrist = dist2D(landmarks[pipIdx], wrist);
  const dTipMcp = dist2D(landmarks[tipIdx], landmarks[mcpIdx]);
  return dTipWrist <= dPipWrist * 1.08 && dTipMcp <= palmSize * 0.68;
}

/**
 * Counts how many of the three trailing fingers (middle, ring, pinky) are extended.
 */
function countTrailingExtended(landmarks, palmSize, ratio = 1.1) {
  let count = 0;
  if (isFingerExtended(landmarks, 9, 10, 12, palmSize, ratio)) count += 1;
  if (isFingerExtended(landmarks, 13, 14, 16, palmSize, ratio)) count += 1;
  if (isFingerExtended(landmarks, 17, 18, 20, palmSize, ratio)) count += 1;
  return count;
}

/**
 * Detects a true closed fist: all four non-thumb fingers curled tightly.
 */
export function isFistPose(landmarks) {
  const palmSize = getPalmSize(landmarks);
  if (palmSize < 1e-3) return false;
  const indexCurled = isFingerTightlyCurled(landmarks, 5, 6, 8, palmSize);
  const middleCurled = isFingerTightlyCurled(landmarks, 9, 10, 12, palmSize);
  const ringCurled = isFingerTightlyCurled(landmarks, 13, 14, 16, palmSize);
  const pinkyCurled = isFingerTightlyCurled(landmarks, 17, 18, 20, palmSize);
  return indexCurled && middleCurled && ringCurled && pinkyCurled;
}

/**
 * Detects thumb + index pinch while explicitly rejecting closed fists.
 * Uses hysteresis so an active pinch remains stable while dragging.
 */
export function isPinchPose(landmarks, alreadyPinching = false) {
  const palmSize = getPalmSize(landmarks);
  if (palmSize < 1e-3) return false;

  // Never treat a closed fist as a pinch
  if (!alreadyPinching && isFistPose(landmarks)) return false;

  const pinchDist = dist2D(landmarks[4], landmarks[8]);
  const threshold = (alreadyPinching ? 0.52 : 0.4) * palmSize;
  if (pinchDist > threshold) return false;

  // Require at least 2 trailing fingers NOT tightly curled (middle/ring/pinky)
  // so curling all fingers into a fist with thumb nearby cannot mis-trigger pinch
  const middleCurled = isFingerTightlyCurled(landmarks, 9, 10, 12, palmSize);
  const ringCurled = isFingerTightlyCurled(landmarks, 13, 14, 16, palmSize);
  const pinkyCurled = isFingerTightlyCurled(landmarks, 17, 18, 20, palmSize);
  const curledCount = Number(middleCurled) + Number(ringCurled) + Number(pinkyCurled);

  if (alreadyPinching) {
    // Slightly more forgiving while holding so gentle movement doesn't drop ornament
    return curledCount <= 2;
  }
  return curledCount <= 1;
}

/**
 * Detects open palm (all four non-thumb fingers extended clearly).
 */
export function isOpenPalmPose(landmarks) {
  const palmSize = getPalmSize(landmarks);
  if (palmSize < 1e-3) return false;
  const indexExt = isFingerExtended(landmarks, 5, 6, 8, palmSize, 1.12);
  const trailingExt = countTrailingExtended(landmarks, palmSize, 1.1);
  // Ensure thumb and index are clearly apart so an "OK/pinch" sign is never confused with open palm
  const thumbIndexGap = dist2D(landmarks[4], landmarks[8]);
  return indexExt && trailingExt === 3 && thumbIndexGap > palmSize * 0.55;
}

/**
 * Detects a half-heart hand gesture in two natural forms:
 * 1) Finger-heart: thumb (4) & index (8) tips touching while index is lifted
 *    and middle/ring/pinky are tightly curled (strictly disjoint from fist & pinch).
 * 2) C-arc half-heart: thumb & index curved apart in a heart arc while trailing
 *    fingers curve together alongside the index (disjoint from open palm, fist, pinch, knob).
 */
export function isHalfHeartPose(landmarks) {
  const palmSize = getPalmSize(landmarks);
  if (palmSize < 1e-3) return false;
  if (isFistPose(landmarks) || isOpenPalmPose(landmarks)) {
    return false;
  }

  const wrist = landmarks[0];
  const isTucked = (mcpIdx, pipIdx, tipIdx) => {
    const dTipWrist = dist2D(landmarks[tipIdx], wrist);
    const dPipWrist = dist2D(landmarks[pipIdx], wrist);
    const dTipMcp = dist2D(landmarks[tipIdx], landmarks[mcpIdx]);
    return dTipWrist <= dPipWrist * 1.16 || dTipMcp <= palmSize * 0.78;
  };

  const middleTucked = isTucked(9, 10, 12);
  const ringTucked = isTucked(13, 14, 16);
  const pinkyTucked = isTucked(17, 18, 20);
  const tuckedTrailing = Number(middleTucked) + Number(ringTucked) + Number(pinkyTucked);
  const extendedTrailing = countTrailingExtended(landmarks, palmSize, 1.14);

  // Measure closest crossing distance between thumb (3,4) and upper index (7,8)
  const crossDist = Math.min(
    dist2D(landmarks[4], landmarks[8]),
    dist2D(landmarks[4], landmarks[7]),
    dist2D(landmarks[3], landmarks[8]),
    dist2D(landmarks[3], landmarks[7])
  );
  const thumbIndexGap = dist2D(landmarks[4], landmarks[8]);
  const indexLift = dist2D(landmarks[8], wrist) / Math.max(dist2D(landmarks[5], wrist), 1e-3);
  const thumbDistWrist = dist2D(landmarks[4], wrist);

  // Form 1: Korean finger-heart / crossed thumb-index heart
  // Tolerates diagonal hand tilt and slightly loose 2D projection on 1 trailing finger,
  // while rejecting open pinch (extendedTrailing >= 1), fist (isFistPose), and knob (large crossDist).
  if (
    crossDist <= palmSize * 0.56 &&
    indexLift > 1.12 &&
    thumbDistWrist > palmSize * 0.72 &&
    tuckedTrailing >= 2 &&
    extendedTrailing === 0
  ) {
    return true;
  }

  // Form 2: Curved C-arc half-heart (thumb & index form heart arch, fingers clustered)
  const middleCurled = isFingerTightlyCurled(landmarks, 9, 10, 12, palmSize);
  const ringCurled = isFingerTightlyCurled(landmarks, 13, 14, 16, palmSize);
  const pinkyCurled = isFingerTightlyCurled(landmarks, 17, 18, 20, palmSize);
  const curledTrailing = Number(middleCurled) + Number(ringCurled) + Number(pinkyCurled);

  const indexPipDist = dist2D(landmarks[6], wrist);
  const indexTipDist = dist2D(landmarks[8], wrist);
  const indexFromMcp = dist2D(landmarks[8], landmarks[5]);
  const middleNearIndex = dist2D(landmarks[12], landmarks[8]);
  const thumbExtendedFromMcp = dist2D(landmarks[4], landmarks[5]);

  const inArcGap = thumbIndexGap >= palmSize * 0.58 && thumbIndexGap <= palmSize * 1.55;
  const curvedIndex = indexFromMcp > palmSize * 0.52 && indexTipDist <= indexPipDist * 1.18;
  const clusteredFingers = middleNearIndex <= palmSize * 0.65 && curledTrailing <= 1;

  return inArcGap && curvedIndex && clusteredFingers && thumbExtendedFromMcp > palmSize * 0.42;
}

function getPinchPointMirrored(landmarks) {
  const t = landmarks[4];
  const idx = landmarks[8];
  return {
    x: 1 - (t.x + idx.x) * 0.5, // mirrored 0..1
    y: (t.y + idx.y) * 0.5,     // 0=top, 1=bottom
  };
}

/**
 * Pure, testable multi-gesture coordinator combining:
 * 1. Index-finger dial/knob rotation (preserved & prioritized when engaged)
 * 2. Pinch-to-hang ornament (with strict fist rejection & 1-ornament-per-release latch)
 * 3. Open-palm wind & snow intensity (smoothed height + lateral velocity)
 * 4. Brief fist-to-toggle lights (armed only after seeing non-fist, cooldown + reopen latch)
 */
export function createGestureEngine(initialPreset = DEFAULT_KNOB_PRESET) {
  const knob = createKnobGestureController(initialPreset);

  // Active state machine: 'idle' | 'knob' | 'pinch' | 'wind' | 'fist'
  let activeMode = 'idle';
  let activeHandIndex = -1;

  // Pinch state
  let pinching = false;
  let pinchFrames = 0;
  let pinchNorm = null; // smoothed { x, y }

  // Fist latch state
  let fistArmed = false;         // MUST see a non-fist frame before fist can trigger
  let fistHeldFrames = 0;
  let fistMustReopen = false;
  let lastFistTriggerAt = -Infinity;
  const FIST_COOLDOWN_MS = 1000;
  const FIST_HOLD_MIN_FRAMES = 2;

  // Half-heart latch state (switches pink #f9d4e3 tree + apple snow)
  let heartArmed = false;
  let heartHeldFrames = 0;
  let heartMustReopen = false;
  let lastHeartTriggerAt = -Infinity;
  const HEART_COOLDOWN_MS = 1200;
  const HEART_HOLD_MIN_FRAMES = 2;

  // Open-palm switch-back latch (returns from pink heart tree to previous tree)
  let openHeldFrames = 0;
  let openMustClose = false;
  let lastOpenTriggerAt = -Infinity;
  const OPEN_COOLDOWN_MS = 1000;
  const OPEN_HOLD_MIN_FRAMES = 3;

  // Wind & snow smoothing state
  let prevPalmCenter = null;
  let prevPalmTime = null;
  let smoothedWind = 0;          // -1 (left) .. +1 (right)
  let smoothedSnowBoost = 0;     // 0 .. 1

  // Display label stabilization (prevents flickering every frame)
  let stableMode = 'idle';
  let lastLabelSwitchAt = -Infinity;
  const LABEL_HOLD_MS = 260;

  function updateStableLabel(nextMode, nowMs) {
    if (nextMode === stableMode) return stableMode;
    // Transition immediately into primary discrete actions, debounce return to idle
    const immediate =
      nextMode === 'pinch' ||
      nextMode === 'fist' ||
      nextMode === 'heart' ||
      (nextMode === 'knob' && stableMode === 'idle');
    if (immediate || nowMs - lastLabelSwitchAt >= LABEL_HOLD_MS) {
      stableMode = nextMode;
      lastLabelSwitchAt = nowMs;
    }
    return stableMode;
  }

  function resetPinch() {
    pinching = false;
    pinchFrames = 0;
    pinchNorm = null;
  }

  function resetWind() {
    prevPalmCenter = null;
    prevPalmTime = null;
  }

  function resetOpenLatch() {
    openHeldFrames = 0;
    openMustClose = false;
  }

  function resetAll() {
    knob.reset();
    resetPinch();
    resetWind();
    resetOpenLatch();
    activeMode = 'idle';
    activeHandIndex = -1;
    fistArmed = false;
    fistHeldFrames = 0;
    fistMustReopen = false;
    heartArmed = false;
    heartHeldFrames = 0;
    heartMustReopen = false;
    smoothedWind = 0;
    smoothedSnowBoost = 0;
    stableMode = 'idle';
  }

  /**
   * Processes one frame of hand landmarks.
   * @param {Array<Array<{x:number,y:number,z?:number}>>} hands
   * @param {number} timestampMs
   * @param {Array<Array<{categoryName?:string}>>} [handednessList]
   */
  function update(hands, timestampMs, handednessList = []) {
    const handCount = hands?.length || 0;
    let toggleLights = false;
    let triggerHeart = false;
    let triggerOpenPalm = false;
    let dropOrnamentAt = null;
    let rotateDelta = 0;
    let rotateActive = false;

    if (handCount === 0) {
      // If user drops hand out of frame during pinch, gracefully release onto tree
      if (pinching && pinchNorm) {
        dropOrnamentAt = { ...pinchNorm };
      }
      resetPinch();
      resetWind();
      resetOpenLatch();
      knob.reset();
      activeMode = 'idle';
      activeHandIndex = -1;
      fistArmed = false;      // Initial fist after re-entry must NOT toggle!
      fistHeldFrames = 0;
      fistMustReopen = false;
      heartArmed = false;
      heartHeldFrames = 0;
      heartMustReopen = false;
      smoothedWind *= 0.8;
      smoothedSnowBoost *= 0.8;
      if (Math.abs(smoothedWind) < 0.01) smoothedWind = 0;
      if (smoothedSnowBoost < 0.01) smoothedSnowBoost = 0;

      return {
        mode: updateStableLabel('idle', timestampMs),
        rawMode: 'idle',
        activeHandIndex: -1,
        knob: { deltaRotation: 0, active: false, turning: false, damping: knob.getPreset().releaseDamping },
        pinch: { active: false, point: null, dropAt: dropOrnamentAt },
        wind: { active: false, windForce: smoothedWind, snowBoost: smoothedSnowBoost },
        toggleLights: false,
        triggerHeart: false,
        triggerOpenPalm: false,
      };
    }

    // --- 1. Maintain active PINCH lock (highest priority: pauses rotation & lights) ---
    if (pinching) {
      let matchedIdx = -1;
      for (let i = 0; i < hands.length; i++) {
        if (isPinchPose(hands[i], true)) {
          matchedIdx = i;
          break;
        }
      }
      if (matchedIdx !== -1) {
        const rawPt = getPinchPointMirrored(hands[matchedIdx]);
        pinchNorm = pinchNorm
          ? {
              x: pinchNorm.x + (rawPt.x - pinchNorm.x) * 0.45,
              y: pinchNorm.y + (rawPt.y - pinchNorm.y) * 0.45,
            }
          : rawPt;
        pinchFrames += 1;
        activeMode = 'pinch';
        activeHandIndex = matchedIdx;
        knob.reset();
        resetWind();
        resetOpenLatch();
        fistHeldFrames = 0;

        return {
          mode: updateStableLabel('pinch', timestampMs),
          rawMode: 'pinch',
          activeHandIndex,
          knob: { deltaRotation: 0, active: false, turning: false, damping: knob.getPreset().releaseDamping },
          pinch: { active: true, point: { ...pinchNorm }, dropAt: null },
          wind: { active: false, windForce: 0, snowBoost: 0 },
          toggleLights: false,
          triggerHeart: false,
          triggerOpenPalm: false,
        };
      } else {
        // Released! Hang exactly ONE ornament if pinch was genuinely held
        if (pinchFrames >= 1 && pinchNorm) {
          dropOrnamentAt = { ...pinchNorm };
        }
        resetPinch();
        activeMode = 'idle';
        activeHandIndex = -1;
      }
    }

    // --- 2. Check HALF-HEART trigger BEFORE knob (finger-heart thumb+index touch can resemble knob index lift) ---
    let earlyHeartIdx = -1;
    for (let i = 0; i < hands.length; i++) {
      if (isHalfHeartPose(hands[i])) {
        earlyHeartIdx = i;
        break;
      }
    }
    if (earlyHeartIdx !== -1 && dropOrnamentAt === null) {
      knob.reset();
      resetWind();
      resetOpenLatch();
      fistArmed = true;
      fistHeldFrames = 0;
      fistMustReopen = false;
      activeMode = 'heart';
      activeHandIndex = earlyHeartIdx;
      heartHeldFrames += 1;

      if (
        heartArmed &&
        !heartMustReopen &&
        heartHeldFrames >= HEART_HOLD_MIN_FRAMES &&
        timestampMs - lastHeartTriggerAt >= HEART_COOLDOWN_MS
      ) {
        triggerHeart = true;
        heartMustReopen = true;
        lastHeartTriggerAt = timestampMs;
      }

      smoothedWind *= 0.82;
      smoothedSnowBoost *= 0.82;
      return {
        mode: updateStableLabel('heart', timestampMs),
        rawMode: 'heart',
        activeHandIndex,
        knob: { deltaRotation: 0, active: false, turning: false, damping: knob.getPreset().releaseDamping },
        pinch: { active: false, point: null, dropAt: null },
        wind: { active: false, windForce: smoothedWind, snowBoost: smoothedSnowBoost },
        toggleLights: false,
        triggerHeart,
        triggerOpenPalm: false,
      };
    }

    // No half-heart visible: arm heart cleanly & clear reopen latch
    heartArmed = true;
    heartMustReopen = false;
    heartHeldFrames = 0;

    // --- 2b. Check INDEX-FINGER KNOB rotation (must not trigger other actions) ---
    const knobRes = knob.update(hands, timestampMs, handednessList);
    if (knobRes.active) {
      activeMode = 'knob';
      activeHandIndex = knobRes.handIndex;
      rotateDelta = knobRes.deltaRotation;
      rotateActive = true;
      resetWind();
      resetOpenLatch();
      fistArmed = true; // Knob pose is clearly NOT a fist, so fist becomes armed safely
      fistHeldFrames = 0;
      fistMustReopen = false;
      heartArmed = true;
      heartHeldFrames = 0;
      heartMustReopen = false;

      return {
        mode: updateStableLabel(knobRes.turning ? 'knob-turn' : 'knob', timestampMs),
        rawMode: 'knob',
        activeHandIndex,
        knob: {
          deltaRotation: rotateDelta,
          active: true,
          turning: knobRes.turning,
          damping: knob.getPreset().releaseDamping,
        },
        pinch: { active: false, point: null, dropAt: dropOrnamentAt },
        wind: { active: false, windForce: 0, snowBoost: 0 },
        toggleLights: false,
        triggerHeart: false,
        triggerOpenPalm: false,
      };
    }

    // --- 3. Classify remaining poses across detected hands ---
    let fistIdx = -1;
    let pinchIdx = -1;
    let openIdx = -1;

    for (let i = 0; i < hands.length; i++) {
      const lm = hands[i];
      if (isFistPose(lm)) {
        if (fistIdx === -1) fistIdx = i;
      } else {
        if (isPinchPose(lm, false) && pinchIdx === -1) {
          pinchIdx = i;
        }
        if (isOpenPalmPose(lm) && openIdx === -1) {
          openIdx = i;
        }
      }
    }

    const anyNonFistVisible = fistIdx === -1 || hands.length > 1 && (pinchIdx !== -1 || openIdx !== -1);

    // Handle fist arming / reopen latch strictly
    if (fistIdx === -1) {
      fistArmed = true;
      fistMustReopen = false;
      fistHeldFrames = 0;
    }

    // --- 4. Start new PINCH (explicitly cannot be triggered by a fist or half-heart) ---
    if (pinchIdx !== -1 && dropOrnamentAt === null) {
      const rawPt = getPinchPointMirrored(hands[pinchIdx]);
      pinching = true;
      pinchFrames = 1;
      pinchNorm = rawPt;
      activeMode = 'pinch';
      activeHandIndex = pinchIdx;
      fistArmed = true;
      fistMustReopen = false;
      fistHeldFrames = 0;
      resetWind();
      resetOpenLatch();

      return {
        mode: updateStableLabel('pinch', timestampMs),
        rawMode: 'pinch',
        activeHandIndex,
        knob: { deltaRotation: 0, active: false, turning: false, damping: knob.getPreset().releaseDamping },
        pinch: { active: true, point: { ...pinchNorm }, dropAt: null },
        wind: { active: false, windForce: 0, snowBoost: 0 },
        toggleLights: false,
        triggerHeart: false,
        triggerOpenPalm: false,
      };
    }

    // --- 6. Open-palm WIND & SNOW + switch back from pink heart tree (single-hand 5 fingers open) ---
    if (openIdx !== -1) {
      fistArmed = true;
      fistMustReopen = false;
      fistHeldFrames = 0;
      openHeldFrames += 1;

      if (
        !openMustClose &&
        openHeldFrames >= OPEN_HOLD_MIN_FRAMES &&
        timestampMs - lastOpenTriggerAt >= OPEN_COOLDOWN_MS
      ) {
        triggerOpenPalm = true;
        openMustClose = true;
        lastOpenTriggerAt = timestampMs;
      }

      const center = getPalmCenterMirrored(hands[openIdx]);
      // Hand height (top=0 → boost 1, bottom=0.85 → boost 0)
      const targetBoost = Math.max(0, Math.min(1, (0.86 - center.y) / 0.62));
      let rawWind = 0;
      if (prevPalmCenter && prevPalmTime !== null) {
        const dtSec = Math.max((timestampMs - prevPalmTime) / 1000, 0.016);
        if (dtSec < 0.35) {
          const vx = (center.x - prevPalmCenter.x) / dtSec;
          rawWind = Math.max(-1, Math.min(1, vx * 0.85));
        }
      }
      prevPalmCenter = center;
      prevPalmTime = timestampMs;

      smoothedWind = smoothedWind + (rawWind - smoothedWind) * 0.25;
      smoothedSnowBoost = smoothedSnowBoost + (targetBoost - smoothedSnowBoost) * 0.2;
      activeMode = 'wind';
      activeHandIndex = openIdx;

      return {
        mode: updateStableLabel('wind', timestampMs),
        rawMode: 'wind',
        activeHandIndex,
        knob: { deltaRotation: 0, active: false, turning: false, damping: knob.getPreset().releaseDamping },
        pinch: { active: false, point: null, dropAt: dropOrnamentAt },
        wind: {
          active: true,
          windForce: smoothedWind,
          snowBoost: smoothedSnowBoost,
        },
        toggleLights: false,
        triggerHeart: false,
        triggerOpenPalm,
      };
    }

    // No open palm visible: allow next open-palm gesture to trigger once again
    resetOpenLatch();
    resetWind();
    if (fistIdx !== -1) {
      activeMode = 'fist';
      activeHandIndex = fistIdx;
      // Do not begin counting fist frames on the exact frame a pinch ornament was released
      if (dropOrnamentAt !== null) {
        fistHeldFrames = 0;
      } else {
        fistHeldFrames += 1;
      }

      if (
        fistArmed &&
        !fistMustReopen &&
        fistHeldFrames >= FIST_HOLD_MIN_FRAMES &&
        timestampMs - lastFistTriggerAt >= FIST_COOLDOWN_MS
      ) {
        toggleLights = true;
        fistMustReopen = true;
        lastFistTriggerAt = timestampMs;
      }

      smoothedWind *= 0.8;
      smoothedSnowBoost *= 0.8;
      return {
        mode: updateStableLabel('fist', timestampMs),
        rawMode: 'fist',
        activeHandIndex,
        knob: { deltaRotation: 0, active: false, turning: false, damping: knob.getPreset().releaseDamping },
        pinch: { active: false, point: null, dropAt: dropOrnamentAt },
        wind: { active: false, windForce: smoothedWind, snowBoost: smoothedSnowBoost },
        toggleLights,
        triggerHeart: false,
        triggerOpenPalm: false,
      };
    }

    // Any other neutral hand pose arms fist cleanly without triggering anything
    if (anyNonFistVisible) {
      fistArmed = true;
      fistMustReopen = false;
      fistHeldFrames = 0;
    }

    activeMode = 'idle';
    activeHandIndex = -1;
    smoothedWind *= 0.82;
    smoothedSnowBoost *= 0.82;

    return {
      mode: updateStableLabel('idle', timestampMs),
      rawMode: 'idle',
      activeHandIndex: -1,
      knob: { deltaRotation: 0, active: false, turning: false, damping: knob.getPreset().releaseDamping },
      pinch: { active: false, point: null, dropAt: dropOrnamentAt },
      wind: { active: false, windForce: smoothedWind, snowBoost: smoothedSnowBoost },
      toggleLights: false,
      triggerHeart: false,
      triggerOpenPalm: false,
    };
  }

  return {
    update,
    reset: resetAll,
    setKnobPreset(nextId) {
      knob.setPreset(nextId);
    },
    getKnobPreset() {
      return knob.getPreset();
    },
    getActiveMode: () => activeMode,
  };
}
