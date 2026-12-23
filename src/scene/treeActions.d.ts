import type { OrnamentTypeId } from './ornaments.js';
import type {
  GestureTreeSceneController,
  TreeFormationMode,
  TreeThemeId,
} from './treeScene.js';

export interface TreeActionsBridge {
  getSnow?: () => boolean;
  getLights?: () => boolean;
  onSnowChange?: (enabled: boolean) => void;
  onLightsChange?: (enabled: boolean) => void;
  onFormationChange?: (mode: TreeFormationMode) => void;
  onThemeChange?: (themeId: TreeThemeId) => void;
  onSelectOrnament?: (type: OrnamentTypeId | null) => void;
  onResetAll?: () => void;
}

export interface TreeActionsController {
  rotateBy(deltaRadians: number): void;
  applyGestureRotation(deltaRadians: number, isActive: boolean, damping?: number): void;
  setAutoRotate(enabled: boolean): void;
  resetView(): void;
  selectOrnament(type: OrnamentTypeId | null): void;
  updatePinchPreview(normPt: { x: number; y: number } | null, type?: OrnamentTypeId): void;
  dropPinchOrnament(normPt: { x: number; y: number } | null, type?: OrnamentTypeId): boolean;
  setGestureSnowWind(active: boolean, windForce?: number, snowBoost?: number): void;
  hangOrnament(type?: OrnamentTypeId, localPoint?: unknown): boolean;
  hangOrnamentAuto(type?: OrnamentTypeId): boolean;
  clearOrnaments(): void;
  getOrnamentCount(): number;
  setSnow(enabled: boolean): void;
  toggleSnow(): boolean;
  setLights(enabled: boolean): void;
  toggleLights(): boolean;
  setFormation(mode: TreeFormationMode): void;
  setTheme(themeId: TreeThemeId): void;
  resetAll(): void;
  captureSnapshot(width?: number, height?: number): HTMLCanvasElement | null;
}

export declare function createTreeActions(
  sceneController: GestureTreeSceneController | null,
  stateBridge?: TreeActionsBridge
): TreeActionsController;
