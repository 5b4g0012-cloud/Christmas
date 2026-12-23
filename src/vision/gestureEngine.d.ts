import type { KnobPreset, KnobPresetId } from './knobGesture.js';

export type GestureModeId = 'idle' | 'knob' | 'knob-turn' | 'pinch' | 'wind' | 'fist' | 'heart';

export interface NormalizedPoint2D {
  x: number;
  y: number;
}

export interface GestureFrameOutput {
  mode: GestureModeId;
  rawMode: string;
  activeHandIndex: number;
  knob: {
    deltaRotation: number;
    active: boolean;
    turning: boolean;
    damping: number;
  };
  pinch: {
    active: boolean;
    point: NormalizedPoint2D | null;
    dropAt: NormalizedPoint2D | null;
  };
  wind: {
    active: boolean;
    windForce: number;
    snowBoost: number;
  };
  toggleLights: boolean;
  triggerHeart: boolean;
  triggerOpenPalm: boolean;
}

export interface GestureEngineController {
  update(
    hands: Array<Array<{ x: number; y: number; z?: number }>>,
    timestampMs: number,
    handednessList?: Array<Array<{ categoryName?: string; displayName?: string }>>
  ): GestureFrameOutput;
  reset(): void;
  setKnobPreset(nextId: KnobPresetId): void;
  getKnobPreset(): KnobPreset;
  getActiveMode(): string;
}

export declare function isFistPose(
  landmarks: Array<{ x: number; y: number; z?: number }>
): boolean;
export declare function isPinchPose(
  landmarks: Array<{ x: number; y: number; z?: number }>,
  alreadyPinching?: boolean
): boolean;
export declare function isOpenPalmPose(
  landmarks: Array<{ x: number; y: number; z?: number }>
): boolean;
export declare function isHalfHeartPose(
  landmarks: Array<{ x: number; y: number; z?: number }>
): boolean;
export declare function createGestureEngine(
  initialPreset?: KnobPresetId
): GestureEngineController;
