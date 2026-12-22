import { ChangeDetectionStrategy, Component, computed, CUSTOM_ELEMENTS_SCHEMA, effect, input, linkedSignal, output } from '@angular/core';
import { DEFAULT_STAGE, HotspotSpec, PODIUM_HEIGHT, ProductLook } from '@showroom-engine/core';
import { stageModel } from '@showroom-engine/stage';
import { extend } from 'angular-three';
import { gltfResource } from 'angular-three-soba/loaders';
import { Group, Object3D, Sphere } from 'three';
import { OnStage } from '../../types/stage.interface';
import { StageCameraComponent } from '../stage-camera/stage-camera.component';
import { StageHotspotsComponent } from '../stage-hotspots/stage-hotspots.component';
import { StageProductComponent } from '../stage-product/stage-product.component';
import { StageStudioComponent } from '../stage-studio/stage-studio.component';

extend({ Group });

/** The product on its podium in the studio: loads each model, swaps it in for the one on show, frames the camera on it and shows its hotspots. */
@Component({
  selector: 'shw-stage-scene',
  imports: [StageCameraComponent, StageHotspotsComponent, StageProductComponent, StageStudioComponent],
  templateUrl: './stage-scene.component.html',
  styleUrl: './stage-scene.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
})
export class StageSceneComponent {
  readonly model = input.required<string>();
  readonly look = input<ProductLook>({});
  readonly hotspots = input<HotspotSpec[]>([]);
  readonly backdrop = input<[string, string]>(DEFAULT_STAGE.backdrop);
  readonly podium = input<string>(DEFAULT_STAGE.podium);
  readonly interactive = input(true);
  readonly shown = output();
  protected readonly podiumHeight = PODIUM_HEIGHT;
  private readonly gltf = gltfResource(this.model, { useDraco: false });

  /** The models on the podium: the one on show last, after any still leaving. A newly loaded model takes the place of the one on show, which starts to leave. */
  protected readonly onStage = linkedSignal<{ scene: Object3D; url: string } | undefined, OnStage[]>({
    source: () => {
      const gltf = this.gltf.hasValue() ? this.gltf.value() : undefined;
      return gltf ? { scene: gltf.scene, url: this.model() } : undefined;
    },
    computation: (loaded, previous) => {
      const list = previous?.value ?? [];
      const current = list.at(-1);
      if (!loaded || loaded.url === current?.staged.url) return list;
      const staged = stageModel(loaded.scene);
      staged.url = loaded.url;
      return [...(current ? [{ ...current, leaving: true }] : []), { staged, leaving: false, replacing: !!current }];
    },
  });
  protected readonly current = computed(() => this.onStage().at(-1)?.staged);

  /** The look on the model on show. While the next product's model loads, the model on show keeps its own. */
  protected readonly shownLook = linkedSignal<{ look: ProductLook; loading: boolean }, ProductLook>({
    source: () => ({ look: this.look(), loading: this.current()?.url !== this.model() }),
    computation: ({ look, loading }, previous) => (loading && previous ? previous.value : look),
  });

  /** The hotspots on the model on show. While the next product's model loads, the model on show keeps its own. */
  protected readonly shownHotspots = linkedSignal<{ hotspots: HotspotSpec[]; loading: boolean }, HotspotSpec[]>({
    source: () => ({ hotspots: this.hotspots(), loading: this.current()?.url !== this.model() }),
    computation: ({ hotspots, loading }, previous) => (loading && previous ? previous.value : hotspots),
  });

  /** Whether the model on show has finished arriving. */
  protected readonly settled = linkedSignal({ source: this.current, computation: () => false });

  protected readonly frame = computed(() => {
    const staged = this.current();
    if (!staged) return null;
    const sphere = staged.box.getBoundingSphere(new Sphere());
    sphere.center.y += PODIUM_HEIGHT;
    return sphere;
  });

  constructor() {
    effect(() => {
      if (this.current()) this.shown.emit();
    });
  }

  protected remove(entry: OnStage): void {
    this.onStage.update((list) => list.filter((other) => other.staged !== entry.staged));
  }
}
