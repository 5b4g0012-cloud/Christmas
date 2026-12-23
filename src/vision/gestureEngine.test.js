import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  createGestureEngine,
  isFistPose,
  isHalfHeartPose,
  isOpenPalmPose,
  isPinchPose,
} from './gestureEngine.js';

function makePoseHand({
  pose = 'open',
  wristX = 0.5,
  wristY = 0.72,
  angleRad = -Math.PI / 2,
} = {}) {
  const lm = Array.from({ length: 21 }, () => ({ x: wristX, y: wristY, z: 0 }));

  // Palm reference (palmSize = 0.16)
  lm[9] = { x: wristX, y: wristY - 0.16, z: 0 };
  lm[5] = { x: wristX + 0.05, y: wristY - 0.15, z: 0 };
  lm[13] = { x: wristX - 0.04, y: wristY - 0.15, z: 0 };
  lm[17] = { x: wristX - 0.08, y: wristY - 0.12, z: 0 };

  const setExtended = (mcp, pip, dip, tip, len = 0.18) => {
    const mx = lm[mcp].x;
    const my = lm[mcp].y;
    lm[pip] = { x: mx, y: my - len * 0.42, z: 0 };
    lm[dip] = { x: mx, y: my - len * 0.72, z: 0 };
    lm[tip] = { x: mx, y: my - len, z: 0 };
  };

  const setCurled = (mcp, pip, dip, tip) => {
    const mx = lm[mcp].x;
    const my = lm[mcp].y;
    lm[pip] = { x: mx, y: my - 0.035, z: 0 };
    lm[dip] = { x: mx, y: my + 0.02, z: 0 };
    lm[tip] = { x: mx, y: my + 0.045, z: 0 };
  };

  if (pose === 'open') {
    lm[1] = { x: wristX + 0.07, y: wristY - 0.05, z: 0 };
    lm[2] = { x: wristX + 0.11, y: wristY - 0.1, z: 0 };
    lm[3] = { x: wristX + 0.15, y: wristY - 0.15, z: 0 };
    lm[4] = { x: wristX + 0.19, y: wristY - 0.19, z: 0 };
    setExtended(5, 6, 7, 8, 0.18);
    setExtended(9, 10, 11, 12, 0.2);
    setExtended(13, 14, 15, 16, 0.18);
    setExtended(17, 18, 19, 20, 0.15);
  } else if (pose === 'fist') {
    setCurled(5, 6, 7, 8);
    setCurled(9, 10, 11, 12);
    setCurled(13, 14, 15, 16);
    setCurled(17, 18, 19, 20);
    // Thumb intentionally resting VERY close to curled index tip (worst-case false-pinch test!)
    lm[1] = { x: wristX + 0.06, y: wristY - 0.05, z: 0 };
    lm[2] = { x: wristX + 0.07, y: wristY - 0.09, z: 0 };
    lm[3] = { x: wristX + 0.06, y: wristY - 0.11, z: 0 };
    lm[4] = { x: lm[8].x + 0.008, y: lm[8].y + 0.005, z: 0 };
  } else if (pose === 'pinch') {
    // Index + thumb touching, middle/ring/pinky relaxed/extended
    lm[6] = { x: wristX + 0.06, y: wristY - 0.21, z: 0 };
    lm[7] = { x: wristX + 0.08, y: wristY - 0.24, z: 0 };
    lm[8] = { x: wristX + 0.09, y: wristY - 0.23, z: 0 };
    lm[1] = { x: wristX + 0.06, y: wristY - 0.06, z: 0 };
    lm[2] = { x: wristX + 0.09, y: wristY - 0.13, z: 0 };
    lm[3] = { x: wristX + 0.1, y: wristY - 0.19, z: 0 };
    lm[4] = { x: wristX + 0.095, y: wristY - 0.225, z: 0 };
    setExtended(9, 10, 11, 12, 0.2);
    setExtended(13, 14, 15, 16, 0.18);
    setExtended(17, 18, 19, 20, 0.15);
  } else if (pose === 'knob') {
    const tipLen = 0.32;
    const pipLen = 0.21;
    lm[1] = { x: wristX + 0.06, y: wristY - 0.04, z: 0 };
    lm[2] = { x: wristX + 0.09, y: wristY - 0.09, z: 0 };
    lm[3] = { x: wristX + 0.11, y: wristY - 0.13, z: 0 };
    lm[4] = { x: wristX + 0.12, y: wristY - 0.15, z: 0 };
    lm[6] = { x: wristX - Math.cos(angleRad) * pipLen, y: wristY + Math.sin(angleRad) * pipLen, z: 0 };
    lm[7] = { x: wristX - Math.cos(angleRad) * tipLen * 0.85, y: wristY + Math.sin(angleRad) * tipLen * 0.85, z: 0 };
    lm[8] = { x: wristX - Math.cos(angleRad) * tipLen, y: wristY + Math.sin(angleRad) * tipLen, z: 0 };
    setCurled(9, 10, 11, 12);
    setCurled(13, 14, 15, 16);
    setCurled(17, 18, 19, 20);
  } else if (pose === 'fingerHeart') {
    // Thumb + index touch high above curled middle/ring/pinky
    lm[6] = { x: wristX + 0.06, y: wristY - 0.21, z: 0 };
    lm[7] = { x: wristX + 0.08, y: wristY - 0.25, z: 0 };
    lm[8] = { x: wristX + 0.09, y: wristY - 0.24, z: 0 };
    lm[1] = { x: wristX + 0.06, y: wristY - 0.07, z: 0 };
    lm[2] = { x: wristX + 0.08, y: wristY - 0.14, z: 0 };
    lm[3] = { x: wristX + 0.095, y: wristY - 0.2, z: 0 };
    lm[4] = { x: wristX + 0.095, y: wristY - 0.235, z: 0 };
    setCurled(9, 10, 11, 12);
    setCurled(13, 14, 15, 16);
    setCurled(17, 18, 19, 20);
  }

  return lm;
}

describe('pose disambiguation: fist vs pinch vs open', () => {
  it('never misclassifies a tight closed fist (with thumb near index) as a pinch', () => {
    const fist = makePoseHand({ pose: 'fist' });
    assert.equal(isFistPose(fist), true);
    assert.equal(isPinchPose(fist, false), false);
    assert.equal(isOpenPalmPose(fist), false);
  });

  it('recognizes a genuine pinch while keeping fist false', () => {
    const pinch = makePoseHand({ pose: 'pinch' });
    assert.equal(isPinchPose(pinch, false), true);
    assert.equal(isFistPose(pinch), false);
    assert.equal(isOpenPalmPose(pinch), false);
  });

  it('recognizes an open palm cleanly', () => {
    const open = makePoseHand({ pose: 'open' });
    assert.equal(isOpenPalmPose(open), true);
    assert.equal(isFistPose(open), false);
    assert.equal(isPinchPose(open, false), false);
    assert.equal(isHalfHeartPose(open), false);
  });

  it('recognizes a finger-heart without confusing it with fist, pinch, open palm, or knob', () => {
    const heart = makePoseHand({ pose: 'fingerHeart' });
    assert.equal(isHalfHeartPose(heart), true);
    assert.equal(isFistPose(heart), false);
    assert.equal(isPinchPose(heart, false), false);
    assert.equal(isOpenPalmPose(heart), false);
    assert.equal(isHalfHeartPose(makePoseHand({ pose: 'knob' })), false);
  });

  it('recognizes a tilted crossed finger-heart with slightly loose pinky projection', () => {
    const tilted = makePoseHand({ pose: 'fingerHeart' });
    // Simulate diagonal thumb+index cross (like user screenshot)
    tilted[4] = { x: tilted[8].x - 0.04, y: tilted[8].y + 0.025, z: 0 };
    tilted[3] = { x: tilted[7].x - 0.02, y: tilted[7].y + 0.03, z: 0 };
    // Simulate pinky slightly relaxed/overlapping in 2D camera projection
    tilted[18] = { x: tilted[17].x - 0.02, y: tilted[17].y - 0.04, z: 0 };
    tilted[20] = { x: tilted[17].x - 0.03, y: tilted[17].y - 0.044, z: 0 };

    assert.equal(isHalfHeartPose(tilted), true);
    assert.equal(isFistPose(tilted), false);
    assert.equal(isPinchPose(tilted, false), false);
    assert.equal(isOpenPalmPose(tilted), false);
  });
});

describe('createGestureEngine rules & conflict safety', () => {
  it('hangs exactly ONE ornament on pinch release and suppresses rotation/lights during pinch', () => {
    const engine = createGestureEngine('relaxed');
    const pinch = makePoseHand({ pose: 'pinch' });
    const open = makePoseHand({ pose: 'open' });

    // Arm
    engine.update([open], 100);

    // Hold pinch across 4 frames — no drop yet, no rotation, no toggle
    for (let i = 1; i <= 4; i++) {
      const r = engine.update([pinch], 100 + i * 60);
      assert.equal(r.pinch.active, true);
      assert.equal(r.pinch.dropAt, null);
      assert.equal(r.knob.active, false);
      assert.equal(r.toggleLights, false);
    }

    // Release pinch → drops EXACTLY once
    const released = engine.update([open], 400);
    assert.equal(released.pinch.active, false);
    assert.ok(released.pinch.dropAt !== null);

    // Subsequent open frames do NOT drop again
    const next = engine.update([open], 460);
    assert.equal(next.pinch.dropAt, null);
  });

  it('ignores initial fist on frame entry and triggers only ONCE per fist after arming + cooldown', () => {
    const engine = createGestureEngine('relaxed');
    const fist = makePoseHand({ pose: 'fist' });
    const open = makePoseHand({ pose: 'open' });

    // Initial fist entering frame MUST NOT trigger
    assert.equal(engine.update([fist], 100).toggleLights, false);
    assert.equal(engine.update([fist], 160).toggleLights, false);
    assert.equal(engine.update([fist], 220).toggleLights, false);

    // Open hand arms fist
    assert.equal(engine.update([open], 300).toggleLights, false);

    // First brief fist (2 frames confirm) triggers ONCE
    engine.update([fist], 360);
    assert.equal(engine.update([fist], 420).toggleLights, true);

    // Holding fist MUST NOT re-trigger
    assert.equal(engine.update([fist], 500).toggleLights, false);
    assert.equal(engine.update([fist], 1600).toggleLights, false);

    // Reopen quickly during cooldown (< 1000ms) -> still blocked
    engine.update([open], 700);
    engine.update([fist], 760);
    assert.equal(engine.update([fist], 820).toggleLights, false);

    // Reopen after cooldown -> triggers cleanly again
    engine.update([open], 1500);
    engine.update([fist], 1560);
    assert.equal(engine.update([fist], 1620).toggleLights, true);
  });

  it('scales snow boost higher when open palm rises and produces smooth wind on sway', () => {
    const engine = createGestureEngine('relaxed');
    const low = engine.update([makePoseHand({ pose: 'open', wristX: 0.5, wristY: 0.9 })], 100);
    const high1 = engine.update([makePoseHand({ pose: 'open', wristX: 0.45, wristY: 0.4 })], 160);
    const high2 = engine.update([makePoseHand({ pose: 'open', wristX: 0.35, wristY: 0.4 })], 220);

    assert.ok(high2.wind.snowBoost > low.wind.snowBoost, 'Higher hand should increase snow boost');
    assert.ok(high2.wind.active === true);
    assert.ok(Math.abs(high2.wind.windForce) > 0, 'Lateral sway should create smooth wind force');
    assert.ok(Math.abs(high1.wind.windForce) <= 1 && Math.abs(high2.wind.windForce) <= 1);
  });

  it('blocks wind/pinch/lights while index-knob rotation is active', () => {
    const engine = createGestureEngine('relaxed');
    const knob = makePoseHand({ pose: 'knob', angleRad: -1.5 });
    const r = engine.update([knob], 100);
    assert.equal(r.knob.active, true);
    assert.equal(r.pinch.active, false);
    assert.equal(r.wind.active, false);
    assert.equal(r.toggleLights, false);
  });

  it('disarms fist on tracking dropout so re-entry fist never misfires', () => {
    const engine = createGestureEngine('relaxed');
    engine.update([makePoseHand({ pose: 'open' })], 100);
    engine.update([], 200);
    engine.update([makePoseHand({ pose: 'fist' })], 260);
    assert.equal(engine.update([makePoseHand({ pose: 'fist' })], 320).toggleLights, false);
  });

  it('triggers half-heart once per pose after arming and blocks re-trigger while held', () => {
    const engine = createGestureEngine('relaxed');
    const heart = makePoseHand({ pose: 'fingerHeart' });
    const open = makePoseHand({ pose: 'open' });

    // Initial entry ignored
    assert.equal(engine.update([heart], 100).triggerHeart, false);
    assert.equal(engine.update([heart], 160).triggerHeart, false);

    // Open palm arms heart
    engine.update([open], 260);

    // 2 consecutive frames trigger ONCE
    assert.equal(engine.update([heart], 320).triggerHeart, false);
    assert.equal(engine.update([heart], 380).triggerHeart, true);

    // Holding heart does NOT re-trigger
    assert.equal(engine.update([heart], 440).triggerHeart, false);
    assert.equal(engine.update([heart], 1800).triggerHeart, false);
  });

  it('triggers open-palm switch-back once after 3 stable frames while preserving wind control', () => {
    const engine = createGestureEngine('relaxed');
    const open = makePoseHand({ pose: 'open', wristX: 0.5, wristY: 0.45 });
    const heart = makePoseHand({ pose: 'fingerHeart' });

    // First 2 frames do NOT trigger (debounce against flicker)
    assert.equal(engine.update([open], 100).triggerOpenPalm, false);
    assert.equal(engine.update([open], 160).triggerOpenPalm, false);

    // 3rd stable frame triggers ONCE and keeps wind active
    const triggered = engine.update([open], 220);
    assert.equal(triggered.triggerOpenPalm, true);
    assert.equal(triggered.wind.active, true);

    // Holding palm open MUST NOT re-trigger
    assert.equal(engine.update([open], 280).triggerOpenPalm, false);
    assert.equal(engine.update([open], 1600).triggerOpenPalm, false);

    // Leaving open palm (e.g. making heart) clears latch; after cooldown, opening again triggers once
    engine.update([heart], 1700);
    assert.equal(engine.update([open], 1760).triggerOpenPalm, false);
    assert.equal(engine.update([open], 1820).triggerOpenPalm, false);
    assert.equal(engine.update([open], 1880).triggerOpenPalm, true);
  });
});
