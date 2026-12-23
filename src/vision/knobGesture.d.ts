export type KnobPresetId = 'relaxed' | 'standard' | 'precise';

export interface KnobPreset {
  readonly id: KnobPresetId;
  readonly label: string;
  readonly gain: number;
  readonly deadzone: number;
  readonly smoothAlpha: number;
  readonly maxDeltaPerFrame: number;
  readonly releaseDamping: number;
}

export interface KnobUpdateResult {
  deltaRotation: number;
  active: boolean;
  handIndex: number;
  turning: boolean;
  handCount: number;
  angle: number | null;
  resetOccurred: boolean;
}

export interface KnobGestureController {
  update(
    hands: Array<Array<{ x: number; y: number; z?: number }>>,
    timestampMs: number,
    handednessList?: Array<Array<{ categoryName?: string; displayName?: string }>>
  ): KnobUpdateResult;
  reset(): void;
  setPreset(nextId: KnobPresetId): void;
  getPreset(): KnobPreset;
  getActiveHandIndex(): number;
}

export declare const KNOB_PRESETS: Readonly<Record<KnobPresetId, KnobPreset>>;
export declare const DEFAULT_KNOB_PRESET: KnobPresetId;
export declare function shortestAngleDelta(prevAngle: number, nextAngle: number): number;
export declare function getMirroredIndexAngle(
  landmarks: Array<{ x: number; y: number; z?: number }>
): number | null;
export declare function isIndexKnobPose(
  landmarks: Array<{ x: number; y: number; z?: number }>,
  relaxed?: boolean
): boolean;
export declare function createKnobGestureController(
  initialPreset?: KnobPresetId
): KnobGestureController;
