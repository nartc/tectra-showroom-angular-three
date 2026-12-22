import type { RoomSurface, StagedProduct } from '@showroom-engine/stage';
import type { Object3D, Texture } from 'three';

/** A model on the podium: the one on show, or one still leaving. `replacing` is set when it arrived while another model was on show. */
export interface OnStage {
  staged: StagedProduct;
  leaving: boolean;
  replacing: boolean;
}

/** What the room is made of once loaded: its floor and wall surfaces, its HDRI and the decor models, in ROOM_DECOR's order. */
export interface RoomAssets {
  floor: RoomSurface;
  wall: RoomSurface;
  environment: Texture;
  decor: Object3D[];
}
