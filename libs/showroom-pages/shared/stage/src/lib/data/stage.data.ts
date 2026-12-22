import { CAMERA_FOV } from '@showroom-engine/stage';
import { PODIUM_HEIGHT, PODIUM_RADIUS, StageFraming } from '@showroom-engine/core';
import type { NgtCameraParameters, NgtDpr, NgtGLOptions } from 'angular-three';
import type { NgtpEffectComposerOptions, ToneMappingEffectOptions } from 'angular-three-postprocessing';
import type { NgtpN8AOOptions } from 'angular-three-postprocessing/n8ao';
import type { NgtsOrbitControlsOptions } from 'angular-three-soba/controls';
import { provideNgtRenderer } from 'angular-three/dom';
import { ToneMappingMode } from 'postprocessing';
import { NeutralToneMapping, Vector2 } from 'three';

/** Angular Three's renderer, provided on the routes that render a canvas so three.js stays out of the initial bundle. */
export const STAGE_PROVIDERS = provideNgtRenderer();

/** Renderer settings of the stage: neutral tone mapping at exposure 1, opaque like a plain `WebGLRenderer`. The effect composer turns the renderer's tone mapping off and applies the same curve, at the same exposure, once at the end. */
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

/** The stage's effect composer: ×4 multisampling, the antialiasing the canvas gave before the composer took over drawing. */
export const STAGE_COMPOSER: Partial<NgtpEffectComposerOptions> = { multisampling: 4 };

/** Ambient occlusion on the stage, soft, at full resolution (N8AO 1.x's half resolution breaks on three r187): a reach of about 16 cm on a 1 m chair. N8AO is not the last pass, so it leaves the sRGB conversion to the tone mapping pass. Transparency awareness is set rather than left to N8AO's detection: the shadow-only floor fades the occlusion it receives by how much of it shows. */
export const STAGE_AMBIENT_OCCLUSION: Partial<NgtpN8AOOptions> = {
  aoRadius: 0.35,
  distanceFalloff: 1,
  intensity: 2,
  gammaCorrection: false,
  transparencyAware: true,
};

/** The stage's tone mapping, now drawn by the composer: neutral, as the renderer's was. */
export const STAGE_TONE_MAPPING: ToneMappingEffectOptions = { mode: ToneMappingMode.NEUTRAL };
