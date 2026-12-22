import {
  afterRenderEffect,
  ChangeDetectionStrategy,
  Component,
  computed,
  CUSTOM_ELEMENTS_SCHEMA,
  effect,
  input,
  viewChild,
} from '@angular/core';
import { AUTO_ROTATE_SPEED, StageFraming } from '@showroom-engine/core';
import { FOCUS_SECONDS, frameDistance, IDLE_RESUME_SECONDS } from '@showroom-engine/stage';
import { beforeRender, injectStore } from 'angular-three';
import { NgtsOrbitControls } from 'angular-three-soba/controls';
import { Sphere, Vector3 } from 'three';
import { CENTRED_FRAMING, MAX_FRAME_DELTA, STAGE_CONTROLS } from '../../data/stage.data';

/** The orbit camera: frames the product's sphere with an eased move, shifted in the canvas when asked, focuses on a hotspot the same way, turns by itself and starts turning again a few seconds after the user lets go. */
@Component({
  selector: 'shw-stage-camera',
  imports: [NgtsOrbitControls],
  templateUrl: './stage-camera.component.html',
  styleUrl: './stage-camera.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
})
export class StageCameraComponent {
  readonly frame = input<Sphere | null>(null);
  /** How much further than snug the camera stands from the frame. */
  readonly zoom = input(1);
  /** Where the product sits in the canvas, and how much further the camera stands on top of `zoom`. */
  readonly framing = input<StageFraming>(CENTRED_FRAMING);
  readonly interactive = input(true);
  /** Whether the wheel and a pinch zoom; by default, when interactive. Without zoom, a vertical swipe scrolls the page. */
  readonly zoomable = input<boolean | undefined>(undefined);
  private readonly canZoom = computed(() => this.zoomable() ?? this.interactive());
  protected readonly options = computed(() => ({ ...STAGE_CONTROLS, enableRotate: this.interactive(), enableZoom: this.canZoom() }));
  private readonly totalZoom = computed(() => this.zoom() * this.framing().distance);
  private readonly store = injectStore();
  private readonly orbit = viewChild(NgtsOrbitControls);
  private readonly controls = computed(() => this.orbit()?.controls());
  private move: { from: Vector3; to: Vector3; time: number } | null = null;
  private idle = 0;

  constructor() {
    effect(() => {
      const controls = this.controls();
      if (controls) controls.autoRotate = true;
    });

    effect(() => {
      const [controls, frame, zoom] = [this.controls(), this.frame(), this.totalZoom()];
      if (!controls || !frame) return;
      const { distance, min, max } = frameDistance(frame.radius, zoom);
      controls.target.copy(frame.center);
      controls.minDistance = min;
      controls.maxDistance = max;
      const from = controls.object.position.clone();
      const direction = from.clone().sub(frame.center).normalize();
      this.move = { from, to: frame.center.clone().addScaledVector(direction, distance), time: 0 };
    });

    effect(() => {
      const [camera, { width, height }, { x, y }] = [this.store.camera(), this.store.size(), this.framing()];
      if (x || y) camera.setViewOffset(width, height, -width * x, -height * y, width, height);
      else camera.clearViewOffset();
      camera.updateProjectionMatrix();
    });

    afterRenderEffect(() => {
      const element = this.controls()?.domElement;
      if (element) element.style.touchAction = this.canZoom() ? 'none' : 'pan-y';
    });

    beforeRender(
      ({ delta, camera }) => {
        const controls = this.controls();
        if (!controls) return;
        const dt = Math.min(MAX_FRAME_DELTA, delta);
        if (this.move) {
          const t = (this.move.time = Math.min(1, this.move.time + dt / FOCUS_SECONDS));
          const ease = t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
          camera.position.lerpVectors(this.move.from, this.move.to, ease);
          if (t >= 1) this.move = null;
        }
        if (!controls.autoRotate && !this.move) {
          this.idle += dt;
          if (this.idle > IDLE_RESUME_SECONDS) controls.autoRotate = true;
        }
        controls.autoRotateSpeed = AUTO_ROTATE_SPEED * dt * 60;
      },
      { priority: -2 },
    );
  }

  /** Eases the camera round to look at a point from its side and a little from above, at the distance it stands now. Turning by itself waits until the user has been idle a while. */
  focus(point: Vector3): void {
    const controls = this.controls();
    if (!controls) return;
    const { target, object: camera } = controls;
    const distance = camera.position.distanceTo(target);
    const direction = point.clone().sub(target).setY(0);
    if (direction.lengthSq() < 0.0001) direction.set(0, 0, 1);
    direction.normalize();
    const to = target
      .clone()
      .addScaledVector(direction, distance * 0.92)
      .setY(target.y + distance * 0.32);
    controls.autoRotate = false;
    this.idle = 0;
    this.move = { from: camera.position.clone(), to, time: 0 };
  }

  protected interrupt(): void {
    this.idle = 0;
    this.move = null;
    const controls = this.controls();
    if (controls) controls.autoRotate = false;
  }
}
