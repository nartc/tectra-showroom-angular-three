import { ChangeDetectionStrategy, Component, computed, CUSTOM_ELEMENTS_SCHEMA, input, linkedSignal, output, signal } from '@angular/core';
import { HotspotSpec } from '@showroom-engine/core';
import { snapHotspots, StagedProduct } from '@showroom-engine/stage';
import { NgtsHTML, NgtsHTMLOcclusionTest } from 'angular-three-soba/misc';
import { Object3D, Vector3 } from 'three';
import type { OrbitControls } from 'three-stdlib';
import { HOTSPOT_LAYER, OPEN_HOTSPOT_LAYER } from '../../data/stage.data';

/** The "+" dots on the product and their notes. Each dot follows its point on the model and hides while it faces away from the camera or is off screen; none show until the model has settled. Opening a note asks for the camera to look at its dot. */
@Component({
  selector: 'shw-stage-hotspots',
  imports: [NgtsHTML],
  templateUrl: './stage-hotspots.component.html',
  styleUrl: './stage-hotspots.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
})
export class StageHotspotsComponent {
  readonly staged = input<StagedProduct | undefined>(undefined);
  readonly hotspots = input<HotspotSpec[]>([]);
  readonly settled = input(false);
  /** The world position of the dot whose note just opened. */
  readonly picked = output<Vector3>();
  protected readonly opened = signal<number | null>(null);
  protected readonly layer = HOTSPOT_LAYER;
  protected readonly openLayer = OPEN_HOTSPOT_LAYER;

  /** Each hotspot's point on the model's surface, in the space the model stands in. */
  protected readonly anchors = computed(() => {
    const staged = this.staged();
    return staged ? snapHotspots(staged, this.hotspots()) : [];
  });

  /** Whether the occlusion test hides each dot, as its ngts-html last reported. A new dot starts shown, as ngts-html does. */
  private readonly occluded = linkedSignal<number, boolean[]>({
    source: () => this.anchors().length,
    computation: (count, previous) => Array.from({ length: count }, (_, i) => previous?.value[i] ?? false),
  });

  protected readonly shown = computed(() => this.occluded().map((occluded) => this.settled() && !occluded));

  private readonly world = new Vector3();
  private readonly out = new Vector3();
  private readonly toCamera = new Vector3();

  /** Hides a dot unless it faces the camera, seen from above, and is on screen. */
  protected readonly occlusion: NgtsHTMLOcclusionTest = ({ anchor }, { state }) => {
    const controls = state.controls as OrbitControls | null;
    if (!controls) return true;
    const world = anchor.getWorldPosition(this.world);
    const out = this.out.subVectors(world, controls.target).setY(0).normalize();
    const toCamera = this.toCamera.subVectors(state.camera.position, controls.target).setY(0).normalize();
    const facing = out.dot(toCamera);
    const { x, y } = world.project(state.camera);
    return !(facing > -0.15 && Math.abs(x) < 1 && Math.abs(y) < 1);
  };

  protected setOccluded(index: number, occluded: boolean): void {
    this.occluded.update((list) => list.map((value, i) => (i === index ? occluded : value)));
  }

  protected toggle(index: number, anchor: Object3D): void {
    const next = this.opened() === index ? null : index;
    this.opened.set(next);
    if (next !== null) this.picked.emit(anchor.getWorldPosition(new Vector3()));
  }
}
