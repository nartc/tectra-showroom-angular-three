import { CAMERA_FOV } from '@showroom-engine/stage';
import { PODIUM_HEIGHT, PODIUM_RADIUS, StageFraming } from '@showroom-engine/core';
import type { NgtCameraParameters, NgtDpr, NgtGLOptions } from 'angular-three';
import type { NgtsOrbitControlsOptions } from 'angular-three-soba/controls';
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

/** The product in the middle of the canvas, the camera snug on it. */
export const CENTRED_FRAMING: StageFraming = { x: 0, y: 0, distance: 1 };

/** Orbit controls of the stage: damped turning that stays above the floor, zoom, no panning. Auto-rotate is set on the controls directly. */
export const STAGE_CONTROLS: Partial<NgtsOrbitControlsOptions> = {
  makeDefault: true,
  enableDamping: true,
  dampingFactor: 0.06,
  enablePan: false,
  minPolarAngle: 0.25,
  maxPolarAngle: Math.PI / 2 - 0.04,
};

/** The longest frame, in seconds, that the stage animates by: a long pause (a background tab) does not jump. */
export const MAX_FRAME_DELTA = 0.05;

/** The podium's half profile, turned around the Y axis: a flat disc with softened edges. */
export const PODIUM_PROFILE = [
  new Vector2(0, 0),
  new Vector2(PODIUM_RADIUS - 0.02, 0),
  new Vector2(PODIUM_RADIUS, 0.02),
  new Vector2(PODIUM_RADIUS, PODIUM_HEIGHT - 0.02),
  new Vector2(PODIUM_RADIUS - 0.02, PODIUM_HEIGHT),
  new Vector2(0, PODIUM_HEIGHT),
];

/** Where a hotspot stacks over the canvas, as an ngts-html z-index range: on 2, under the stage's tools on 4. */
export const HOTSPOT_LAYER: [number, number] = [2, 0];

/** Where the open hotspot stacks: on 3, so its note covers the other dots. */
export const OPEN_HOTSPOT_LAYER: [number, number] = [3, 0];

/** Where a size label stacks over the canvas: on 2 with the hotspots, under the stage's tools on 4. */
export const SIZE_LAYER: [number, number] = [2, 0];
