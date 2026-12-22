import { ChangeDetectionStrategy, Component, CUSTOM_ELEMENTS_SCHEMA, input } from '@angular/core';
import { DEFAULT_STAGE } from '@showroom-engine/core';
import { BACKDROP_FRAGMENT, BACKDROP_VERTEX, SHADOW_SIZE } from '@showroom-engine/stage';
import { extend, NgtArgs } from 'angular-three';
import { NgtsEnvironment } from 'angular-three-soba/staging';
import {
  BackSide,
  CircleGeometry,
  Color,
  DirectionalLight,
  LatheGeometry,
  Mesh,
  MeshPhysicalMaterial,
  ShaderMaterial,
  ShadowMaterial,
  SphereGeometry,
} from 'three';
import { PODIUM_PROFILE } from '../../data/stage.data';

extend({ Mesh, SphereGeometry, ShaderMaterial, CircleGeometry, ShadowMaterial, LatheGeometry, MeshPhysicalMaterial, DirectionalLight });

/** The photo studio around the product: a gradient sky, a floor that only shows shadows, the podium, the key light and the studio HDRI. */
@Component({
  selector: 'shw-stage-studio',
  imports: [NgtArgs, NgtsEnvironment],
  templateUrl: './stage-studio.component.html',
  styleUrl: './stage-studio.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
})
export class StageStudioComponent {
  readonly backdrop = input<[string, string]>(DEFAULT_STAGE.backdrop);
  readonly podium = input<string>(DEFAULT_STAGE.podium);
  protected readonly Math = Math;
  protected readonly BackSide = BackSide;
  protected readonly vertexShader = BACKDROP_VERTEX;
  protected readonly fragmentShader = BACKDROP_FRAGMENT;
  protected readonly uniforms = { uTop: { value: new Color() }, uBottom: { value: new Color() } };
  protected readonly shadowSize = SHADOW_SIZE;
  protected readonly profile = PODIUM_PROFILE;
  protected readonly environment = DEFAULT_STAGE.environment;
}
