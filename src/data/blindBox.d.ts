export type BlindBoxGiftId =
  | 'git-branch'
  | 'vanishing-bug'
  | 'deploy-bell'
  | 'inspiration-candy'
  | 'no-overtime-sock'
  | 'infinite-cocoa'
  | 'lucky-star';

export interface BlindBoxGift {
  readonly id: BlindBoxGiftId;
  readonly number: string;
  readonly title: string;
  readonly blessing: string;
  readonly accent: string;
  readonly accentSoft: string;
  readonly secondary: string;
  readonly icon: 'branch' | 'bug' | 'bell' | 'candy' | 'sock' | 'cocoa' | 'star';
  readonly tag: string;
}

export interface StorageLike {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
}

export declare const BLIND_BOX_STORAGE_KEY: string;
export declare const BLIND_BOX_GIFTS: ReadonlyArray<BlindBoxGift>;
export declare function getGiftById(id: string): BlindBoxGift | null;
export declare function pickBlindBoxGift(
  collectedIds?: ReadonlyArray<string>,
  rng?: () => number
): BlindBoxGift;
export declare function loadCollectedGiftIds(storage?: StorageLike | null): BlindBoxGiftId[];
export declare function saveCollectedGiftIds(
  ids: ReadonlyArray<string>,
  storage?: StorageLike | null
): BlindBoxGiftId[];
export declare function addCollectedGiftId(
  giftId: string,
  currentIds?: ReadonlyArray<string>,
  storage?: StorageLike | null
): BlindBoxGiftId[];
