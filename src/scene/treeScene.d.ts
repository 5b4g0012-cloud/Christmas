import type { OrnamentTypeId } from './ornaments.js';
import type { TreeFormationMode, TreeThemeId } from './treeScene.js';

export interface GestureTreeSceneOptions {
  onContextLost?: (reason: string) => void;
  onContextRestored?: () => void;
  onOrnamentCountChange?: (count: number, max: number) => void;
  onOrnamentLimit?: (max: number) => void;
}

export interface GestureTreeSceneController {
  resetView(): void;
  resetAll(): void;
  rotateBy(deltaRadians: number): void;
  applyGestureRotation(deltaRadians: number, isActive: boolean, damping?: number): void;
  setAutoRotate(enabled: boolean): void;
  setLightsGlowing(enabled: boolean): void;
  setSnowEnabled(enabled: boolean): void;
  setFormation(mode: TreeFormationMode): void;
  setTheme(themeId: TreeThemeId): void;
  setSelectedOrnament(type: OrnamentTypeId | null): void;
  updatePinchPreview(normPt: { x: number; y: number } | null, type?: OrnamentTypeId): void;
  dropPinchOrnament(normPt: { x: number; y: number } | null, type?: OrnamentTypeId): boolean;
  setGestureSnowWind(active: boolean, windForce?: number, snowBoost?: number): void;
  hangOrnament(type?: OrnamentTypeId, localPoint?: unknown): boolean;
  hangOrnamentAuto(type?: OrnamentTypeId): boolean;
  clearOrnaments(): void;
  getOrnamentCount(): number;
  captureSnapshot(width?: number, height?: number): HTMLCanvasElement;
  dispose(): void;
}

export type { OrnamentTypeId };
export type TreeThemeId = 'classic' | 'champagne' | 'aurora' | 'pink';
export type TreeFormationMode = 'tree' | 'galaxy';

export declare function createGestureTreeScene(
  container: HTMLElement,
  options?: GestureTreeSceneOptions
): GestureTreeSceneController;

export declare const GDG_COLORS: Readonly<{
  blue: number;
  red: number;
  yellow: number;
  green: number;
  navy: number;
  ice: number;
  white: number;
  gold: number;
  warmLight: number;
}>;
