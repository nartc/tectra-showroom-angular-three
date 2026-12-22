import * as THREE from 'three';
import { PRODUCT_SIZE } from '@showroom-engine/core';
import { StagedProduct } from '../types/stage-internal.interface';
import { makeRecolorable } from './recolor-material.function';

/** Readies a loaded model for the podium: a deep clone with its own recolourable materials and shadows, scaled to PRODUCT_SIZE, centred and standing on y = 0. */
export function stageModel(scene: THREE.Object3D): StagedProduct {
  const root = new THREE.Group();
  const model = scene.clone(true);
  const materials: StagedProduct['materials'] = [];
  model.traverse((object) => {
    const mesh = object as THREE.Mesh;
    if (!mesh.isMesh) return;
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    const list = (Array.isArray(mesh.material) ? mesh.material : [mesh.material]).map((source) => {
      const material = (source as THREE.MeshStandardMaterial).clone();
      materials.push({ name: source.name, uniforms: makeRecolorable(material), goal: null });
      return material;
    });
    mesh.material = Array.isArray(mesh.material) ? list : list[0];
  });
  const box = new THREE.Box3().setFromObject(model);
  const size = box.getSize(new THREE.Vector3());
  const scale = PRODUCT_SIZE / Math.max(size.x, size.y, size.z);
  model.scale.setScalar(scale);
  const center = box.getCenter(new THREE.Vector3());
  model.position.set(-center.x * scale, -box.min.y * scale, -center.z * scale);
  root.add(model);
  const half = size.clone().multiplyScalar(scale / 2);
  return {
    url: '',
    root,
    materials,
    box: new THREE.Box3(new THREE.Vector3(-half.x, 0, -half.z), new THREE.Vector3(half.x, half.y * 2, half.z)),
  };
}

/** Frees what stageModel made for one staged product: its cloned materials. Geometry and textures belong to the loaded model and stay. */
export function unstageModel(staged: StagedProduct): void {
  staged.root.traverse((object) => {
    const mesh = object as THREE.Mesh;
    if (!mesh.isMesh) return;
    for (const material of Array.isArray(mesh.material) ? mesh.material : [mesh.material]) material.dispose();
  });
}
