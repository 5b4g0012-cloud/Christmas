export type HandTrackerStatus =
  | 'idle'
  | 'loading-camera'
  | 'loading-model'
  | 'loading-cpu'
  | 'no-hand'
  | 'detected'
  | 'error-insecure'
  | 'error-denied'
  | 'error-model';

export interface HandTrackerStatusPayload {
  status: HandTrackerStatus;
  delegate: 'GPU' | 'CPU' | null;
  handCount: number;
  message: string | null;
}

export interface HandTrackerController {
  start(videoEl: HTMLVideoElement, canvasEl: HTMLCanvasElement): Promise<boolean>;
  stop(): void;
  dispose(): void;
  isRunning(): boolean;
}

export declare const MEDIAPIPE_VERSION: string;
export declare function isCameraContextSupported(): boolean;
export declare function createHandTracker(options?: {
  onStatusChange?: (payload: HandTrackerStatusPayload) => void;
  onHandsDetected?: (
    hands: Array<Array<{ x: number; y: number; z: number }>>,
    handednessList?: Array<Array<{ categoryName?: string; displayName?: string }>>,
    timestampMs?: number
  ) => number | { handIndex: number; mode?: string } | void;
}): HandTrackerController;
