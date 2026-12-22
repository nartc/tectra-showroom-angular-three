import * as THREE from 'three';
import { UNITS_PER_METER } from '@showroom-engine/core';
import { ROOM_DECOR, ROOM_DEPTH, ROOM_HEIGHT, ROOM_WIDTH, SKIRTING_HEIGHT } from '../data/stage-tuning.data';
import { RoomSurface } from '../types/stage-internal.interface';

export async function loadSurface(prefix: string, renderer: THREE.WebGLRenderer, repeat: [number, number]): Promise<RoomSurface> {
  const loader = new THREE.TextureLoader();
  const [color, normal, rough] = await Promise.all(
    ['color', 'normal', 'rough'].map((suffix) => loader.loadAsync(`${prefix}-${suffix}.webp`)),
  );
  const anisotropy = renderer.capabilities.getMaxAnisotropy();
  for (const texture of [color, normal, rough]) {
    texture.wrapS = THREE.RepeatWrapping;
    texture.wrapT = THREE.RepeatWrapping;
    texture.repeat.set(repeat[0], repeat[1]);
    texture.anisotropy = anisotropy;
  }
  color.colorSpace = THREE.SRGBColorSpace;
  return { color, normal, rough };
}

export function buildRoom(floor: RoomSurface, wall: RoomSurface, unitsPerMeter: number): THREE.Group {
  const width = ROOM_WIDTH * unitsPerMeter;
  const depth = ROOM_DEPTH * unitsPerMeter;
  const height = ROOM_HEIGHT * unitsPerMeter;
  const room = new THREE.Group();
  const floorMaterial = new THREE.MeshStandardMaterial({
    map: floor.color,
    normalMap: floor.normal,
    roughnessMap: floor.rough,
    envMapIntensity: 0.8,
  });
  const floorMesh = new THREE.Mesh(new THREE.PlaneGeometry(width, depth).rotateX(-Math.PI / 2), floorMaterial);
  floorMesh.receiveShadow = true;
  room.add(floorMesh);
  const wallMaterial = new THREE.MeshStandardMaterial({
    normalMap: wall.normal,
    roughnessMap: wall.rough,
    color: '#dccfbe',
    side: THREE.BackSide,
    envMapIntensity: 1.25,
  });
  const walls = new THREE.Mesh(new THREE.BoxGeometry(width, height, depth), [
    wallMaterial,
    wallMaterial,
    new THREE.MeshStandardMaterial({ color: '#f6f1ea', side: THREE.BackSide }),
    new THREE.MeshBasicMaterial({ visible: false }),
    wallMaterial,
    wallMaterial,
  ]);
  walls.position.y = height / 2;
  walls.receiveShadow = true;
  room.add(walls);
  const skirtingMaterial = new THREE.MeshStandardMaterial({ color: '#f4efe8', roughness: 0.5 });
  const skirting = SKIRTING_HEIGHT * unitsPerMeter;
  const thickness = 0.02 * unitsPerMeter;
  for (const [x, z, w, d] of [
    [0, -depth / 2 + thickness / 2, width, thickness],
    [0, depth / 2 - thickness / 2, width, thickness],
    [-width / 2 + thickness / 2, 0, thickness, depth],
    [width / 2 - thickness / 2, 0, thickness, depth],
  ]) {
    const board = new THREE.Mesh(new THREE.BoxGeometry(w, skirting, d), skirtingMaterial);
    board.position.set(x, skirting / 2, z);
    board.receiveShadow = true;
    room.add(board);
  }
  const fill = new THREE.HemisphereLight('#fff7ec', '#9c7a58', 0.45);
  fill.position.set(0, height, 0);
  room.add(fill);
  return room;
}

/** Frees what buildRoom made: its geometries and materials. The surface textures it was given stay. */
export function disposeRoom(room: THREE.Group): void {
  room.traverse((object) => {
    const mesh = object as THREE.Mesh;
    if (!mesh.isMesh) return;
    mesh.geometry.dispose();
    for (const material of [mesh.material].flat()) material.dispose();
  });
}

/** A copy of a decor model for the room, casting and receiving shadows, at its place, size and turn (metres and degrees). */
export function placeDecor(scene: THREE.Object3D, decor: (typeof ROOM_DECOR)[number]): THREE.Object3D {
  const model = scene.clone(true);
  model.traverse((object) => {
    const mesh = object as THREE.Mesh;
    if (!mesh.isMesh) return;
    mesh.castShadow = true;
    mesh.receiveShadow = true;
  });
  model.scale.setScalar(decor.scale * UNITS_PER_METER);
  model.position.set(decor.at[0] * UNITS_PER_METER, decor.at[1] * UNITS_PER_METER, decor.at[2] * UNITS_PER_METER);
  model.rotation.y = THREE.MathUtils.degToRad(decor.turn);
  return model;
}
