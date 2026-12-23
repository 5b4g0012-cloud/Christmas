export type OrnamentTypeId =
  | 'bauble'
  | 'star'
  | 'bell'
  | 'cane'
  | 'gingerbread'
  | 'stocking'
  | 'photo'
  | 'photo-bunny'
  | 'photo-bear-bunny';

export interface PhotoCropConfig {
  readonly cxRatio: number;
  readonly cyRatio: number;
  readonly scale: number;
}

export interface PhotoOrnamentConfig {
  readonly id: 'photo' | 'photo-bunny' | 'photo-bear-bunny';
  readonly label: string;
  readonly url: string;
  readonly color: string;
  readonly rimColor: string;
  readonly hint: string;
  readonly crop: PhotoCropConfig;
}

export interface OrnamentCatalogItem {
  readonly id: OrnamentTypeId;
  readonly label: string;
  readonly color: string;
  readonly hint: string;
}

export declare const MAX_ORNAMENTS: number;
export declare const PHOTO_ASSET_URL: string;
export declare const PHOTO_ORNAMENTS: ReadonlyArray<PhotoOrnamentConfig>;
export declare const ORNAMENT_CATALOG: ReadonlyArray<OrnamentCatalogItem>;
export declare function createCircularPhotoTexture(
  url?: string,
  size?: number,
  rimColor?: string,
  crop?: PhotoCropConfig
): unknown;
export declare function createOrnamentLibrary(): {
  build(type: OrnamentTypeId, variantIndex?: number): unknown;
  dispose(): void;
};
