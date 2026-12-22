import { DEFAULT_STAGE } from '@showroom-engine/core';
import { Product, StageSettings, StoreConfig } from '../types/store.interface';
import { realMeters } from './pricing.function';

/** The product's own backdrop and podium, else the brand's, else the defaults, and its real size. With no product yet: the brand's colours at one metre. */
export function productStage(product: Product | undefined, brand: StoreConfig['brand'] | undefined): StageSettings {
  return {
    backdrop: product?.stage?.backdrop ?? brand?.backdrop ?? DEFAULT_STAGE.backdrop,
    podium: product?.stage?.podium ?? brand?.podium ?? DEFAULT_STAGE.podium,
    meters: product ? realMeters(product) : 1,
  };
}
