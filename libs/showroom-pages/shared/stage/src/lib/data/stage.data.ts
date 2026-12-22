import { provideNgtRenderer } from 'angular-three/dom';

/** Angular Three's renderer, provided on the routes that render a canvas so three.js stays out of the initial bundle. */
export const STAGE_PROVIDERS = provideNgtRenderer();
