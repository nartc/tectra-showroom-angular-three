import { computed, DestroyRef, inject, resource, Signal } from '@angular/core';
import { DEFAULT_STAGE } from '@showroom-engine/core';
import { FLOOR_REPEAT, loadSurface, ROOM_DECOR, WALL_REPEAT } from '@showroom-engine/stage';
import { injectStore, loaderResource } from 'angular-three';
import { gltfResource } from 'angular-three-soba/loaders';
import { EquirectangularReflectionMapping } from 'three';
import { HDRLoader } from 'three/addons/loaders/HDRLoader.js';
import { RoomAssets } from '../types/stage.interface';

/** Loads what the room needs (floor and wall surfaces, the room HDRI, the decor models) the first time `wanted` is true, and keeps it until the scene goes. Null until all of it has loaded. Neither Angular Three loader can stay idle, so until then they are given nothing to load: no URL for the HDRI, an empty list for the decor. */
export function roomAssets(wanted: () => boolean): Signal<RoomAssets | null> {
  const store = injectStore();
  const surfaces = resource({
    params: () => (wanted() ? store.gl() : undefined),
    loader: ({ params: gl }) =>
      Promise.all([loadSurface(DEFAULT_STAGE.floor, gl, FLOOR_REPEAT), loadSurface(DEFAULT_STAGE.wall, gl, WALL_REPEAT)]),
  });
  const environment = loaderResource(
    () => HDRLoader,
    () => (wanted() ? DEFAULT_STAGE.room : ''),
    {
      onLoad: (map) => {
        if (map) map.mapping = EquirectangularReflectionMapping;
      },
    },
  );
  const decor = gltfResource(() => (wanted() ? ROOM_DECOR.map((decor) => decor.url) : []), { useDraco: false });

  inject(DestroyRef).onDestroy(() => {
    environment.value()?.dispose();
    for (const surface of surfaces.hasValue() ? surfaces.value() : []) for (const texture of Object.values(surface)) texture.dispose();
  });

  return computed(() => {
    const [map, scenes] = [environment.value(), decor.scene()];
    if (!surfaces.hasValue() || !map || !scenes?.length) return null;
    const [floor, wall] = surfaces.value();
    return { floor, wall, environment: map, decor: scenes };
  });
}
