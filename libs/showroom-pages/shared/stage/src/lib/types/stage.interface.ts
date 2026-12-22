import type { StagedProduct } from '@showroom-engine/stage';

/** A model on the podium: the one on show, or one still leaving. `replacing` is set when it arrived while another model was on show. */
export interface OnStage {
  staged: StagedProduct;
  leaving: boolean;
  replacing: boolean;
}
