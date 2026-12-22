import { ChangeDetectionStrategy, Component, computed, CUSTOM_ELEMENTS_SCHEMA, effect, input, output } from '@angular/core';
import { DEFAULT_STAGE, lookFor, PODIUM_HEIGHT, ProductLook } from '@showroom-engine/core';
import { lookTarget, stageModel } from '@showroom-engine/stage';
import { extend, NgtArgs } from 'angular-three';
import { gltfResource } from 'angular-three-soba/loaders';
import { Group, Sphere } from 'three';
import { StageCameraComponent } from '../stage-camera/stage-camera.component';
import { StageStudioComponent } from '../stage-studio/stage-studio.component';

extend({ Group });

/** The product on its podium in the studio: loads the model, readies it for the stage, paints it in the chosen look and frames the camera on it. */
@Component({
  selector: 'shw-stage-scene',
  imports: [NgtArgs, StageCameraComponent, StageStudioComponent],
  templateUrl: './stage-scene.component.html',
  styleUrl: './stage-scene.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
})
export class StageSceneComponent {
  readonly model = input.required<string>();
  readonly look = input<ProductLook>({});
  readonly backdrop = input<[string, string]>(DEFAULT_STAGE.backdrop);
  readonly podium = input<string>(DEFAULT_STAGE.podium);
  readonly interactive = input(true);
  readonly shown = output();
  protected readonly podiumHeight = PODIUM_HEIGHT;
  private readonly gltf = gltfResource(this.model, { useDraco: false });
  protected readonly staged = computed(() => {
    const gltf = this.gltf.hasValue() ? this.gltf.value() : undefined;
    return gltf ? stageModel(gltf.scene) : null;
  });
  protected readonly frame = computed(() => {
    const staged = this.staged();
    if (!staged) return null;
    const sphere = staged.box.getBoundingSphere(new Sphere());
    sphere.center.y += PODIUM_HEIGHT;
    return sphere;
  });

  constructor() {
    effect(() => {
      if (this.staged()) this.shown.emit();
    });
    effect(() => {
      const staged = this.staged();
      if (!staged) return;
      const look = this.look();
      for (const { name, uniforms } of staged.materials) {
        const goal = lookTarget(lookFor(look, name));
        uniforms.uRecolor.value.copy(goal.recolor);
        uniforms.uRecolorTint.value.copy(goal.tint);
        uniforms.uRecolorRange.value.copy(goal.range);
        uniforms.uRecolorBelow.value.copy(goal.below);
        uniforms.uRecolorSaturationBelow.value.copy(goal.saturationBelow);
        uniforms.uRecolorGain.value = goal.gain;
      }
    });
  }
}
