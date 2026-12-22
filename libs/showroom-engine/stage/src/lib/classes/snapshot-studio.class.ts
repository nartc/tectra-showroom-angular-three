import * as THREE from 'three';
import { GLTF, GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { HDRLoader } from 'three/addons/loaders/HDRLoader.js';
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js';
import { DEFAULT_STAGE, LookItem, LookShot, PRODUCT_SIZE, ProductLook, StageMode, UNITS_PER_METER } from '@showroom-engine/core';
import {
  CAMERA_FOV,
  FLOOR_REPEAT,
  ROOM_BACKGROUND,
  ROOM_DECOR,
  SHADOW_SIZE,
  SNAPSHOT_LIGHTS,
  SNAPSHOT_MARGIN,
  WALL_REPEAT,
} from '../data/stage-tuning.data';
import { applyLook } from '../functions/recolor-material.function';
import { buildRoom, loadSurface, placeDecor } from '../functions/room.function';
import { stageModel } from '../functions/stage-model.function';
import { RoomSet, SnapshotLight } from '../types/stage-internal.interface';

/** Paints the catalog pictures off-screen, for pages with no canvas: one product for product cards, the cart and the planner, or several in the room for the home page's look blocks. Its renderer never joins the page: each picture is rendered to a target, read back and returned as a WebP data URL. Make one with createSnapshotStudio. */
export class SnapshotStudio {
  private readonly renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
  private readonly loader = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);
  private readonly models = new Map<string, Promise<GLTF>>();
  private environment: THREE.Texture | null = null;
  private room: RoomSet | null = null;

  constructor() {
    this.renderer.toneMapping = THREE.NeutralToneMapping;
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.VSMShadowMap;
    this.renderer.setClearColor('#000000', 0);
  }

  /** Loads the studio HDRI that lights every product snapshot. */
  async init(): Promise<void> {
    this.environment = await this.loadEnvironment(DEFAULT_STAGE.environment);
  }

  /** A square picture of one product in the given colours, seen from the front right, on a transparent background. `mode` picks the key light: the studio's, or the room's while the site's stage is in a room. */
  async snapshot(url: string, look: ProductLook, size: number, mode: StageMode): Promise<string> {
    const staged = stageModel((await this.load(url)).scene);
    applyLook(staged, look, true);
    const scene = new THREE.Scene();
    scene.environment = this.environment;
    scene.environmentIntensity = mode === 'room' ? 1 : 0.9;
    scene.add(staged.root, this.keyLight(SNAPSHOT_LIGHTS[mode]));
    const sphere = staged.box.getBoundingSphere(new THREE.Sphere());
    const camera = new THREE.PerspectiveCamera(CAMERA_FOV, 1, 0.05, 100);
    const distance = (sphere.radius / Math.sin(THREE.MathUtils.degToRad(CAMERA_FOV / 2))) * SNAPSHOT_MARGIN;
    camera.position.copy(sphere.center).add(new THREE.Vector3(0.62, 0.36, 1).normalize().multiplyScalar(distance));
    camera.lookAt(sphere.center);
    return this.capture(scene, camera, size, size);
  }

  /** A shot of several products in the room, each at its place, turn and real size, framed together, and where each one's dot goes, in fractions of the picture. */
  async snapshotLook(items: LookItem[], width: number, height: number): Promise<LookShot> {
    this.room ??= await this.loadRoom();
    const scene = new THREE.Scene();
    scene.background = new THREE.Color(ROOM_BACKGROUND);
    scene.environment = this.room.environment;
    scene.add(this.room.group.clone(true), this.keyLight(SNAPSHOT_LIGHTS.look));
    const group = new THREE.Group();
    const tops: THREE.Vector3[] = [];
    for (const item of items) {
      const staged = stageModel((await this.load(item.url)).scene);
      applyLook(staged, item.look, true);
      staged.root.scale.setScalar((item.meters * UNITS_PER_METER) / PRODUCT_SIZE);
      staged.root.position.set(item.at[0] * UNITS_PER_METER, 0, item.at[1] * UNITS_PER_METER);
      staged.root.rotation.y = THREE.MathUtils.degToRad(item.turn);
      group.add(staged.root);
      tops.push(staged.box.getCenter(new THREE.Vector3()).setY(staged.box.max.y * 0.82));
    }
    scene.add(group);
    group.updateMatrixWorld(true);
    const worldTops = tops.map((top, index) => group.children[index].localToWorld(top.clone()));
    const sphere = new THREE.Box3().setFromObject(group).getBoundingSphere(new THREE.Sphere());
    const fov = CAMERA_FOV + 8;
    const camera = new THREE.PerspectiveCamera(fov, width / height, 0.05, 200);
    const fit = sphere.radius / Math.sin(THREE.MathUtils.degToRad(fov / 2)) / Math.min(1, width / height);
    camera.position.copy(sphere.center).add(new THREE.Vector3(0.1, 0.2, 1).normalize().multiplyScalar(fit * 0.82));
    camera.lookAt(sphere.center.clone().setY(sphere.center.y * 0.8));
    camera.updateMatrixWorld(true);
    const image = this.capture(scene, camera, width, height);
    const points = worldTops.map((top) => {
      const projected = top.project(camera);
      return { x: (projected.x + 1) / 2, y: (1 - projected.y) / 2 };
    });
    return { image, points };
  }

  /** Renders a scene to a multisampled target, reads the pixels back (bottom row first) and returns them as a WebP data URL. */
  private capture(scene: THREE.Scene, camera: THREE.Camera, width: number, height: number): string {
    const target = new THREE.WebGLRenderTarget(width, height, { samples: 4, colorSpace: THREE.SRGBColorSpace });
    this.renderer.setRenderTarget(target);
    this.renderer.render(scene, camera);
    const pixels = new Uint8Array(width * height * 4);
    this.renderer.readRenderTargetPixels(target, 0, 0, width, height, pixels);
    this.renderer.setRenderTarget(null);
    target.dispose();
    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const context = canvas.getContext('2d');
    if (!context) return '';
    const image = context.createImageData(width, height);
    for (let row = 0; row < height; row++)
      image.data.set(pixels.subarray((height - row - 1) * width * 4, (height - row) * width * 4), row * width * 4);
    context.putImageData(image, 0, 0);
    return canvas.toDataURL('image/webp', 0.9);
  }

  /** A directional light with a soft VSM shadow over a square `reach` wide on each side of the centre. */
  private keyLight({ color, intensity, position, reach, far, radius }: SnapshotLight): THREE.DirectionalLight {
    const light = new THREE.DirectionalLight(color, intensity);
    light.position.set(...position);
    light.castShadow = true;
    light.shadow.mapSize.set(SHADOW_SIZE, SHADOW_SIZE);
    light.shadow.radius = radius;
    light.shadow.blurSamples = 16;
    light.shadow.bias = -0.0004;
    Object.assign(light.shadow.camera, { left: -reach, right: reach, top: reach, bottom: -reach, near: 1, far });
    return light;
  }

  /** The room for look shots: walls and floor with their surfaces, the decor, and the room HDRI. */
  private async loadRoom(): Promise<RoomSet> {
    const [environment, floor, wall] = await Promise.all([
      this.loadEnvironment(DEFAULT_STAGE.room),
      loadSurface(DEFAULT_STAGE.floor, this.renderer, FLOOR_REPEAT),
      loadSurface(DEFAULT_STAGE.wall, this.renderer, WALL_REPEAT),
    ]);
    const group = buildRoom(floor, wall, UNITS_PER_METER);
    for (const decor of ROOM_DECOR) group.add(placeDecor((await this.load(decor.url)).scene, decor));
    return { group, environment };
  }

  /** An HDRI, prefiltered for image-based light. */
  private async loadEnvironment(url: string): Promise<THREE.Texture> {
    const hdr = await new HDRLoader().loadAsync(url);
    hdr.mapping = THREE.EquirectangularReflectionMapping;
    const pmrem = new THREE.PMREMGenerator(this.renderer);
    const environment = pmrem.fromEquirectangular(hdr).texture;
    pmrem.dispose();
    hdr.dispose();
    return environment;
  }

  /** A model, loaded once and shared by every picture. */
  private load(url: string): Promise<GLTF> {
    let model = this.models.get(url);
    if (!model) {
      model = this.loader.loadAsync(url);
      this.models.set(url, model);
    }
    return model;
  }
}
