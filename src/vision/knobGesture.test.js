import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  createKnobGestureController,
  isIndexKnobPose,
  KNOB_PRESETS,
  shortestAngleDelta,
} from './knobGesture.js';

/**
 * Generates a synthetic 21-point hand landmark array.
 * Index finger points at `angleRad` in mirrored preview coordinates
 * (dx = -(tip.x - wrist.x), dy = tip.y - wrist.y).
 */
function makeHand({
  angleRad = -Math.PI / 2,
  wristX = 0.5,
  wristY = 0.72,
  indexExtended = true,
  othersCurled = true,
} = {}) {
  const lm = Array.from({ length: 21 }, () => ({ x: wristX, y: wristY, z: 0 }));

  // Palm reference (middle MCP directly above wrist, palmSize = 0.16)
  lm[9] = { x: wristX, y: wristY - 0.16, z: 0 };
  lm[5] = { x: wristX + 0.05, y: wristY - 0.15, z: 0 };
  lm[13] = { x: wristX - 0.04, y: wristY - 0.15, z: 0 };
  lm[17] = { x: wristX - 0.08, y: wristY - 0.12, z: 0 };

  // Thumb relaxed
  lm[1] = { x: wristX + 0.06, y: wristY - 0.04, z: 0 };
  lm[2] = { x: wristX + 0.09, y: wristY - 0.09, z: 0 };
  lm[3] = { x: wristX + 0.11, y: wristY - 0.13, z: 0 };
  lm[4] = { x: wristX + 0.12, y: wristY - 0.15, z: 0 };

  // Index direction in mirrored space: dx = cos(angle), dy = sin(angle)
  // rawTipX = wristX - cos(angle) * len
  const tipLen = indexExtended ? 0.32 : 0.13;
  const pipLen = 0.21;
  lm[6] = {
    x: wristX - Math.cos(angleRad) * pipLen,
    y: wristY + Math.sin(angleRad) * pipLen,
    z: 0,
  };
  lm[7] = {
    x: wristX - Math.cos(angleRad) * (tipLen * 0.85),
    y: wristY + Math.sin(angleRad) * (tipLen * 0.85),
    z: 0,
  };
  lm[8] = {
    x: wristX - Math.cos(angleRad) * tipLen,
    y: wristY + Math.sin(angleRad) * tipLen,
    z: 0,
  };

  // Middle, ring, pinky: curled or extended
  const fingerDefs = [
    [9, 10, 11, 12],
    [13, 14, 15, 16],
    [17, 18, 19, 20],
  ];
  for (const [mcp, pip, dip, tip] of fingerDefs) {
    const mx = lm[mcp].x;
    const my = lm[mcp].y;
    if (othersCurled) {
      lm[pip] = { x: mx, y: my - 0.04, z: 0 };
      lm[dip] = { x: mx, y: my + 0.02, z: 0 };
      lm[tip] = { x: mx, y: my + 0.05, z: 0 };
    } else {
      lm[pip] = { x: mx, y: my - 0.08, z: 0 };
      lm[dip] = { x: mx, y: my - 0.14, z: 0 };
      lm[tip] = { x: mx, y: my - 0.2, z: 0 };
    }
  }
  return lm;
}

describe('shortestAngleDelta', () => {
  it('wraps cleanly from +π edge to -π edge', () => {
    const d = shortestAngleDelta(Math.PI - 0.06, -Math.PI + 0.06);
    assert.ok(Math.abs(d - 0.12) < 1e-6, `Expected ~+0.12, got ${d}`);
  });

  it('wraps cleanly from -π edge to +π edge', () => {
    const d = shortestAngleDelta(-Math.PI + 0.05, Math.PI - 0.05);
    assert.ok(Math.abs(d + 0.1) < 1e-6, `Expected ~-0.10, got ${d}`);
  });

  it('returns zero for identical angles', () => {
    assert.equal(shortestAngleDelta(1.2, 1.2), 0);
  });
});

describe('isIndexKnobPose', () => {
  it('accepts index extended with three curled fingers', () => {
    assert.equal(isIndexKnobPose(makeHand({ indexExtended: true, othersCurled: true })), true);
  });

  it('rejects open palm (all fingers extended)', () => {
    assert.equal(isIndexKnobPose(makeHand({ indexExtended: true, othersCurled: false })), false);
  });

  it('rejects closed fist (index curled)', () => {
    assert.equal(isIndexKnobPose(makeHand({ indexExtended: false, othersCurled: true })), false);
  });
});

describe('createKnobGestureController', () => {
  it('responds continuously to small wrist turns without requiring a full circle', () => {
    const ctrl = createKnobGestureController('relaxed');
    // Engage frame (baseline only)
    const r0 = ctrl.update([makeHand({ angleRad: -1.5 })], 100);
    assert.equal(r0.deltaRotation, 0);
    assert.equal(r0.resetOccurred, true);

    // Small turn right (+0.12 rad)
    const r1 = ctrl.update([makeHand({ angleRad: -1.38 })], 160);
    assert.ok(r1.deltaRotation > 0, `Expected positive delta, got ${r1.deltaRotation}`);
    assert.equal(r1.turning, true);

    // Small turn left (-0.12 rad)
    const r2 = ctrl.update([makeHand({ angleRad: -1.5 })], 220);
    assert.ok(r2.deltaRotation < r1.deltaRotation);
  });

  it('filters stationary tracking jitter inside deadzone', () => {
    const ctrl = createKnobGestureController('standard');
    ctrl.update([makeHand({ angleRad: -1.5 })], 100);

    // Tiny micro-jitter below deadzone (0.018 rad)
    let total = 0;
    for (let i = 1; i <= 10; i++) {
      const jitter = i % 2 === 0 ? 0.005 : -0.005;
      const res = ctrl.update([makeHand({ angleRad: -1.5 + jitter })], 100 + i * 60);
      total += Math.abs(res.deltaRotation);
    }
    assert.equal(total, 0);
  });

  it('crosses ±π smoothly without jumping 360°', () => {
    const ctrl = createKnobGestureController('relaxed');
    ctrl.update([makeHand({ angleRad: Math.PI - 0.05 })], 100);
    const res = ctrl.update([makeHand({ angleRad: -Math.PI + 0.05 })], 160);
    assert.ok(res.deltaRotation > 0 && res.deltaRotation < 0.6, `Unexpected jump: ${res.deltaRotation}`);
  });

  it('re-baselines after tracking dropout with zero angle jump', () => {
    const ctrl = createKnobGestureController('relaxed');
    ctrl.update([makeHand({ angleRad: -1.5 })], 100);
    ctrl.update([makeHand({ angleRad: -1.35 })], 160);

    // Hand disappears for > 320ms
    const gap = ctrl.update([], 800);
    assert.equal(gap.active, false);

    // Hand reappears at a completely different angle (0.9 rad away!)
    const resume = ctrl.update([makeHand({ angleRad: -0.45 })], 860);
    assert.equal(resume.deltaRotation, 0);
    assert.equal(resume.resetOccurred, true);
  });

  it('re-baselines cleanly when switching active hand', () => {
    const ctrl = createKnobGestureController('relaxed');
    const rightHand = makeHand({ wristX: 0.72, angleRad: -1.5 });
    const leftHand = makeHand({ wristX: 0.25, angleRad: -0.5 });

    ctrl.update([rightHand], 100, [[{ categoryName: 'Right' }]]);
    ctrl.update([makeHand({ wristX: 0.72, angleRad: -1.38 })], 160, [[{ categoryName: 'Right' }]]);

    // Suddenly only left hand is present at a totally different angle
    const swapped = ctrl.update([leftHand], 220, [[{ categoryName: 'Left' }]]);
    assert.equal(swapped.deltaRotation, 0);
    assert.equal(swapped.resetOccurred, true);
  });

  it('prefers the hand making the index-knob pose when two hands are visible', () => {
    const ctrl = createKnobGestureController('relaxed');
    const openPalm = makeHand({ wristX: 0.28, indexExtended: true, othersCurled: false });
    const knobHand = makeHand({ wristX: 0.72, indexExtended: true, othersCurled: true, angleRad: -1.5 });

    const r = ctrl.update([openPalm, knobHand], 100, [
      [{ categoryName: 'Left' }],
      [{ categoryName: 'Right' }],
    ]);
    assert.equal(r.active, true);
    assert.equal(r.handIndex, 1);
  });

  it('orders preset sensitivities relaxed > standard > precise', () => {
    assert.ok(KNOB_PRESETS.relaxed.gain > KNOB_PRESETS.standard.gain);
    assert.ok(KNOB_PRESETS.standard.gain > KNOB_PRESETS.precise.gain);
  });
});
