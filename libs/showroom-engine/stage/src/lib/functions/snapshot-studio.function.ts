import type { SnapshotStudio } from '../classes/snapshot-studio.class';

/** A SnapshotStudio with its studio light loaded. The class arrives by a dynamic import, in a chunk of its own, so the 3D routes that use this library's functions don't carry it. */
export async function createSnapshotStudio(): Promise<SnapshotStudio> {
  const { SnapshotStudio } = await import('../classes/snapshot-studio.class');
  const studio = new SnapshotStudio();
  await studio.init();
  return studio;
}
