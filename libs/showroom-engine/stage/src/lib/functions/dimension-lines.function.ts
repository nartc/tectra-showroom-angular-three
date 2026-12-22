import * as THREE from 'three';

/** The measuring lines round a product's box, drawn over everything: its width along the front, its depth along the right side and its height up the front right corner, each with a tick at both ends. With them, where each label goes and what it says, from the real size in centimetres. Both are in the space the model stands in. */
export function dimensionLines(box: THREE.Box3, size: [number, number, number]) {
  const gap = Math.max(box.max.x - box.min.x, box.max.z - box.min.z) * 0.08;
  const tick = gap * 0.35;
  const y = 0.01;
  const front = box.max.z + gap;
  const right = box.max.x + gap;
  const segments = [
    [new THREE.Vector3(box.min.x, y, front), new THREE.Vector3(box.max.x, y, front), new THREE.Vector3(0, 0, 1)],
    [new THREE.Vector3(right, y, box.min.z), new THREE.Vector3(right, y, box.max.z), new THREE.Vector3(1, 0, 0)],
    [new THREE.Vector3(right, 0, front), new THREE.Vector3(right, box.max.y, front), new THREE.Vector3(1, 0, 0)],
  ];
  const points = segments.flatMap(([from, to, across]) => [
    from,
    to,
    from.clone().addScaledVector(across, tick),
    from.clone().addScaledVector(across, -tick),
    to.clone().addScaledVector(across, tick),
    to.clone().addScaledVector(across, -tick),
  ]);
  const material = new THREE.LineBasicMaterial({ color: '#1f1b16', transparent: true, opacity: 0.75, depthTest: false });
  const lines = new THREE.LineSegments(new THREE.BufferGeometry().setFromPoints(points), material);
  lines.renderOrder = 10;
  return {
    lines,
    labels: [
      { at: new THREE.Vector3((box.min.x + box.max.x) / 2, y, front), text: `W ${size[0]} cm` },
      { at: new THREE.Vector3(right, y, (box.min.z + box.max.z) / 2), text: `D ${size[1]} cm` },
      { at: new THREE.Vector3(right, box.max.y / 2, front), text: `H ${size[2]} cm` },
    ],
  };
}
