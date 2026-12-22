import { ChangeDetectionStrategy, Component, CUSTOM_ELEMENTS_SCHEMA, DestroyRef, effect, inject, input, output } from '@angular/core';
import { ProductLook, SWAP_SECONDS } from '@showroom-engine/core';
import {
  applyLook,
  easeLook,
  LOOK_EASE,
  poseArriving,
  poseLeaving,
  StagedProduct,
  SWAP_IN_FROM,
  unstageModel,
} from '@showroom-engine/stage';
import { beforeRender, NgtArgs } from 'angular-three';
import { MAX_FRAME_DELTA } from '../../data/stage.data';

/** One product model on the podium. It grows in when it arrives, shrinks away when it leaves and eases its colours to each new look. */
@Component({
  selector: 'shw-stage-product',
  imports: [NgtArgs],
  templateUrl: './stage-product.component.html',
  styleUrl: './stage-product.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
})
export class StageProductComponent {
  readonly staged = input.required<StagedProduct>();
  readonly look = input<ProductLook>({});
  readonly leaving = input(false);
  readonly replacing = input(false);
  readonly settled = output();
  readonly left = output();
  private swap = SWAP_IN_FROM;
  private painted = false;

  constructor() {
    effect(() => {
      this.swap = this.leaving() || this.replacing() ? 0 : SWAP_IN_FROM;
    });

    effect(() => {
      applyLook(this.staged(), this.look(), !this.painted);
      this.painted = true;
    });

    beforeRender(({ delta }) => {
      const dt = Math.min(MAX_FRAME_DELTA, delta);
      const staged = this.staged();
      if (this.leaving()) {
        if (this.swap === 1) return;
        this.swap = Math.min(1, this.swap + dt / SWAP_SECONDS);
        if (!poseLeaving(staged.root, this.swap, dt)) return;
        this.swap = 1;
        this.left.emit();
        return;
      }
      if (this.swap < 1) {
        this.swap = Math.min(1, this.swap + dt / SWAP_SECONDS);
        poseArriving(staged.root, this.swap);
        if (this.swap === 1) this.settled.emit();
      }
      easeLook(staged, 1 - Math.exp(-LOOK_EASE * dt));
    });

    inject(DestroyRef).onDestroy(() => unstageModel(this.staged()));
  }
}
