import { SnapshotLight } from '../types/stage-internal.interface';

export const CAMERA_FOV = 30;
export const SHADOW_SIZE = 2048;
export const FOCUS_SECONDS = 1.2;
export const IDLE_RESUME_SECONDS = 5;
export const LOOK_EASE = 7;
export const SNAPSHOT_MARGIN = 1.18;
export const DEFAULT_GAIN = 2.2;
export const HOTSPOT_LIFT = 0.015;
export const SWAP_OUT = 0.42;
export const SWAP_IN_FROM = 0.5;
export const MEASURE_ZOOM = 1.45;
export const ROOM_WIDTH = 8;
export const ROOM_DEPTH = 7;
export const ROOM_HEIGHT = 2.9;
export const SKIRTING_HEIGHT = 0.1;
export const FLOOR_REPEAT: [number, number] = [4, 3.5];
export const WALL_REPEAT: [number, number] = [3, 1.2];
export const ROOM_BACKGROUND = '#ece4d8';
export const ROOM_DECOR: { url: string; at: [number, number, number]; scale: number; turn: number }[] = [
  { url: 'models/decor-plant.glb', at: [-3.35, 0, -2.95], scale: 2.1, turn: 20 },
  { url: 'models/decor-plant.glb', at: [3.4, 0, -2.6], scale: 1.7, turn: 140 },
  { url: 'models/decor-painting.glb', at: [0, 1.38, -3.47], scale: 1.45, turn: 0 },
];

/** The key light of each off-screen picture: the live studio's and the live room's for a product snapshot (whichever stage the site is in), a warm one for a composed room shot. */
export const SNAPSHOT_LIGHTS: Record<'studio' | 'room' | 'look', SnapshotLight> = {
  studio: { color: '#ffffff', intensity: 1.6, position: [2.6, 6, 3.4], reach: 3, far: 14, radius: 9 },
  room: { color: '#ffffff', intensity: 0.85, position: [5, 9, 4], reach: 8, far: 30, radius: 9 },
  look: { color: '#fff3e4', intensity: 0.75, position: [4, 9, 6], reach: 9, far: 30, radius: 10 },
};
