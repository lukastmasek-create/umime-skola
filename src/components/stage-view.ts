// Ovládání pohledu na 3D postavu zvenku (Svatyně profilu). Avatar3D a VoxelAvatar3D ho vkládají do viewRef.
// Zoom je přiblížení: 1 = výchozí záběr, rozsah 0.7 až 1.6 (vyšší = blíž). Změny se vyhlazují ve smyčce vykreslování.
export type StageView = {
  setZoom(z: number): void;
  getZoom(): number;
  /** Otočí postavu o úhel v radiánech (kladný = doprava) plynule; tažení myší ho přeruší. */
  rotateBy(rad: number): void;
  /** Zoom zpět na 1 a výchozí natočení modelu či tvaru. */
  reset(): void;
  /** Finish an active transformation immediately, retaining its destination. */
  skipTransformation?(): void;
};

export const STAGE_ZOOM_MIN = 0.7;
export const STAGE_ZOOM_MAX = 1.6;
