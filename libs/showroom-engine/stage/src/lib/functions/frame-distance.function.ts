import * as THREE from 'three';
import { CAMERA_FOV } from '../data/stage-tuning.data';

/** How far the camera stands from a sphere so the sphere fills the view with a margin, and how close and how far the user may zoom from there. */
export function frameDistance(radius: number, zoom = 1): { distance: number; min: number; max: number } {
  const distance = (radius / Math.sin(THREE.MathUtils.degToRad(CAMERA_FOV / 2))) * 1.15 * zoom;
  return { distance, min: distance * 0.55, max: distance * 1.6 };
}
