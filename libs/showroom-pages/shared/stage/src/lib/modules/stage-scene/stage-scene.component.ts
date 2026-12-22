import { ChangeDetectionStrategy, Component, computed, CUSTOM_ELEMENTS_SCHEMA, effect, input, linkedSignal, output } from '@angular/core';
import {
  DEFAULT_STAGE,
  HotspotSpec,
  PODIUM_HEIGHT,
  PRODUCT_SIZE,
  ProductLook,
  StageFraming,
  StageMode,
  UNITS_PER_METER,
} from '@showroom-engine/core';
import { MEASURE_ZOOM, stageModel } from '@showroom-engine/stage';
import { extend } from 'angular-three';
import { gltfResource } from 'angular-three-soba/loaders';
import { Group, Object3D, Sphere } from 'three';
import { CENTRED_FRAMING } from '../../data/stage.data';
import { roomAssets } from '../../functions/room-assets.function';
import { OnStage } from '../../types/stage.interface';
import { StageCameraComponent } from '../stage-camera/stage-camera.component';
import { StageEffectsComponent } from '../stage-effects/stage-effects.component';
import { StageHotspotsComponent } from '../stage-hotspots/stage-hotspots.component';
import { StageProductComponent } from '../stage-product/stage-product.component';
import { StageRoomComponent } from '../stage-room/stage-room.component';
import { StageSizeComponent } from '../stage-size/stage-size.component';
import { StageStudioComponent } from '../stage-studio/stage-studio.component';

extend({ Group });

/** The product in the studio on its podium, or in the room at its real size: loads each model, swaps it in for the one on show, frames the camera on it and shows its hotspots and, when asked, its size. */
@Component({
  selector: 'shw-stage-scene',
  imports: [
    StageCameraComponent,
    StageEffectsComponent,
    StageHotspotsComponent,
    StageProductComponent,
    StageRoomComponent,
    StageSizeComponent,
    StageStudioComponent,
  ],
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
  /** Whether the wheel and a pinch zoom; by default, when interactive. */
  readonly zoomable = input<boolean | undefined>(undefined);
  /** Where the product sits in the canvas and how far the camera stands. */
  readonly framing = input<StageFraming>(CENTRED_FRAMING);
  readonly mode = input<StageMode>('studio');
  /** The product's largest real side in metres, for its size in the room. */
  readonly meters = input(1);
  /** The product's real size in centimetres while it is measured. */
  readonly size = input<[number, number, number] | undefined>(undefined);
  readonly shown = output();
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

  /** Whether the room has been asked for: from the first time on, its assets load and stay loaded. */
  private readonly roomWanted = linkedSignal<StageMode, boolean>({
    source: this.mode,
    computation: (mode, previous) => !!previous?.value || mode === 'room',
  });
  private readonly roomAssets = roomAssets(this.roomWanted);

  /** The room's assets while the product is in the room. Until they have loaded, the product stays in the studio. */
  protected readonly room = computed(() => (this.mode() === 'room' ? this.roomAssets() : null));

  /** Where the models stand: on the podium in the studio, on the floor at their real size in the room. */
  protected readonly holder = computed(() =>
    this.room() ? { y: 0, scale: (this.meters() * UNITS_PER_METER) / PRODUCT_SIZE } : { y: PODIUM_HEIGHT, scale: 1 },
  );

  /** The sphere the camera frames: the model on show where it stands. */
  protected readonly frame = computed(() => {
    const staged = this.current();
    if (!staged) return null;
    const { y, scale } = this.holder();
    const sphere = staged.box.getBoundingSphere(new Sphere());
    sphere.center.multiplyScalar(scale);
    sphere.center.y += y;
    sphere.radius *= scale;
    return sphere;
  });

  /** How much further the camera stands back: enough to see the size labels while the product is measured. */
  protected readonly zoom = computed(() => (this.size() ? MEASURE_ZOOM : 1));

  constructor() {
    effect(() => {
      if (this.current()) this.shown.emit();
    });
  }

  protected remove(entry: OnStage): void {
    this.onStage.update((list) => list.filter((other) => other.staged !== entry.staged));
  }
}
