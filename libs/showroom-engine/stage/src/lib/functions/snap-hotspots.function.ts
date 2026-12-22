import * as THREE from 'three';
import { HotspotSpec } from '@showroom-engine/core';
import { HOTSPOT_LIFT } from '../data/stage-tuning.data';
import { StagedProduct } from '../types/stage-internal.interface';

/** Puts each hotspot on the model's surface: a ray cast from outside the model towards its vertical axis, through the hotspot's point in the model's box, finds the surface, and the hotspot sits just above it. The points are in the space the model stands in, at rest. */
export function snapHotspots(staged: StagedProduct, hotspots: HotspotSpec[]): THREE.Vector3[] {
  const box = staged.box;
  const center = box.getCenter(new THREE.Vector3());
  const reach = box.getSize(new THREE.Vector3()).length();
  const saved = {
    position: staged.root.position.clone(),
    rotation: staged.root.rotation.y,
    scale: staged.root.scale.x,
    parent: staged.root.parent,
  };
  staged.root.removeFromParent();
  staged.root.position.set(0, 0, 0);
  staged.root.rotation.y = 0;
  staged.root.scale.setScalar(1);
  staged.root.updateMatrixWorld(true);
  const raycaster = new THREE.Raycaster();
  const anchors = hotspots.map((hotspot) => {
    const target = new THREE.Vector3(
      THREE.MathUtils.lerp(box.min.x, box.max.x, hotspot.at[0]),
      THREE.MathUtils.lerp(box.min.y, box.max.y, hotspot.at[1]),
      THREE.MathUtils.lerp(box.min.z, box.max.z, hotspot.at[2]),
    );
    const axis = new THREE.Vector3(center.x, target.y, center.z);
    const out = target.clone().sub(axis);
    if (out.lengthSq() < 1e-6) out.set(0, 0, 1);
    out.normalize();
    raycaster.set(axis.clone().addScaledVector(out, reach), out.clone().negate());
    const hit = raycaster.intersectObject(staged.root, true)[0];
    return hit ? hit.point.clone().addScaledVector(out, HOTSPOT_LIFT) : target;
  });
  staged.root.position.copy(saved.position);
  staged.root.rotation.y = saved.rotation;
  staged.root.scale.setScalar(saved.scale);
  saved.parent?.add(staged.root);
  return anchors;
}
