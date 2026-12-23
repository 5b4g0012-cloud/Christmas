import type { BlindBoxGift } from '../data/blindBox.js';

export declare function generateGiftCardPng(gift: BlindBoxGift): {
  canvas: HTMLCanvasElement;
  dataUrl: string;
};
