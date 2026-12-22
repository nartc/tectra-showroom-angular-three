import { CAMERA_FOV } from '@showroom-engine/stage';
import { PODIUM_HEIGHT, PODIUM_RADIUS } from '@showroom-engine/core';
import type { NgtCameraParameters, NgtDpr, NgtGLOptions } from 'angular-three';
import { provideNgtRenderer } from 'angular-three/dom';
import { NeutralToneMapping, Vector2 } from 'three';

/** Angular Three's renderer, provided on the routes that render a canvas so three.js stays out of the initial bundle. */
export const STAGE_PROVIDERS = provideNgtRenderer();

/** Renderer settings of the stage: neutral tone mapping at exposure 1, opaque like a plain `WebGLRenderer`. */
export const STAGE_GL: NgtGLOptions = { alpha: false, toneMapping: NeutralToneMapping, toneMappingExposure: 1 };

/** Pixel ratio of the stage: the screen's, capped at 2. */
export const STAGE_DPR: NgtDpr = [1, 2];

/** The stage camera before anything is framed. */
export const STAGE_CAMERA: NgtCameraParameters = { fov: CAMERA_FOV, near: 0.05, far: 200, position: [3.4, 1.9, 4.6] };

/** The podium's half profile, turned around the Y axis: a flat disc with softened edges. */
export const PODIUM_PROFILE = [
  new Vector2(0, 0),
  new Vector2(PODIUM_RADIUS - 0.02, 0),
  new Vector2(PODIUM_RADIUS, 0.02),
  new Vector2(PODIUM_RADIUS, PODIUM_HEIGHT - 0.02),
  new Vector2(PODIUM_RADIUS - 0.02, PODIUM_HEIGHT),
  new Vector2(0, PODIUM_HEIGHT),
];
