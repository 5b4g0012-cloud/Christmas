export declare const MAX_WISH_LENGTH: number;
export declare const WISH_STORAGE_KEY: string;
export declare function splitGraphemes(text: string): string[];
export declare function countWishChars(text: string): number;
export declare function clampWishText(text: string, max?: number): string;
export declare function loadSavedWish(): string;
export declare function saveWish(wish: string): string;
