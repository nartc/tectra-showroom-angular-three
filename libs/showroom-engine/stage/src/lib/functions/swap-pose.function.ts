import * as THREE from 'three';
import { SWAP_IN_FROM, SWAP_OUT } from '../data/stage-tuning.data';

/** Poses a model leaving the podium at `swap`, the swap's progress from 0 to 1: it winds up, then shrinks and sinks while it spins. Returns true once it is gone. */
export function poseLeaving(root: THREE.Object3D, swap: number, dt: number): boolean {
  const t = Math.min(1, swap / SWAP_OUT);
  const ease = t * t * (2.7 * t - 1.7);
  root.scale.setScalar(Math.max(0.001, 1 - ease));
  root.position.y = -t * t * 0.25;
  root.rotation.y += dt * 4 * t;
  return t >= 1;
}

/** Poses a model arriving on the podium at `swap`, the swap's progress from 0 to 1: hidden until SWAP_IN_FROM, then it grows past full size and settles while it turns into place. */
export function poseArriving(root: THREE.Object3D, swap: number): void {
  const t = Math.max(0, (swap - SWAP_IN_FROM) / (1 - SWAP_IN_FROM));
  const ease = 1 + 2.2 * Math.pow(t - 1, 3) + 1.2 * Math.pow(t - 1, 2);
  root.visible = t > 0;
  root.scale.setScalar(Math.max(0.001, ease));
  root.position.y = (1 - Math.min(1, t * 1.4)) * -0.2;
  root.rotation.y = (1 - Math.min(1, ease)) * -1.1;
}
