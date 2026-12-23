import type { TreeThemeId } from './treeScene.js';

export interface ChristmasCardParams {
  treeCanvas: HTMLCanvasElement;
  themeId: TreeThemeId;
  wish: string;
  ornamentCount: number;
}

export declare function generateChristmasCardPng(
  params: ChristmasCardParams
): Promise<{ blob: Blob; dataUrl: string }>;
