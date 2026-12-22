import { ChangeDetectionStrategy, Component, computed, CUSTOM_ELEMENTS_SCHEMA, effect, input } from '@angular/core';
import { dimensionLines, StagedProduct } from '@showroom-engine/stage';
import { NgtArgs } from 'angular-three';
import { NgtsHTML } from 'angular-three-soba/misc';
import { SIZE_LAYER } from '../../data/stage.data';

/** The product's real size drawn round it: a line along its width, depth and height, each with a label in centimetres. The labels wait until the model has settled and hide while their point is behind the camera. */
@Component({
  selector: 'shw-stage-size',
  imports: [NgtArgs, NgtsHTML],
  templateUrl: './stage-size.component.html',
  styleUrl: './stage-size.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
})
export class StageSizeComponent {
  readonly staged = input<StagedProduct | undefined>(undefined);
  readonly size = input<[number, number, number] | undefined>(undefined);
  readonly settled = input(false);
  protected readonly layer = SIZE_LAYER;

  protected readonly dimensions = computed(() => {
    const [staged, size] = [this.staged(), this.size()];
    return staged && size ? dimensionLines(staged.box, size) : null;
  });

  constructor() {
    effect((onCleanup) => {
      const lines = this.dimensions()?.lines;
      if (!lines) return;
      onCleanup(() => {
        lines.geometry.dispose();
        lines.material.dispose();
      });
    });
  }
}
