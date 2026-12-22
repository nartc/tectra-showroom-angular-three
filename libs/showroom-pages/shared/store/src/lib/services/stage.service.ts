import { DOCUMENT } from '@angular/common';
import { inject, Injectable, signal } from '@angular/core';
import { LookShot, StageMode } from '@showroom-engine/core';
import type { SnapshotStudio } from '@showroom-engine/stage';
import { SNAPSHOT_SIZE } from '../data/store.data';
import { productLook, realMeters } from '../functions/pricing.function';
import { Product } from '../types/store.interface';

/** Where the site's 3D stages stand (the studio or a room), kept across pages, and the catalog pictures: product snapshots and composed room shots, painted one at a time by a SnapshotStudio that loads on the first request. */
@Injectable()
export class StageService {
  private document = inject(DOCUMENT);
  private studio: Promise<SnapshotStudio | null> | null = null;
  private queue: Promise<unknown> = Promise.resolve();
  readonly mode = signal<StageMode>('studio');
  readonly snapshots = signal<Record<string, string>>({});
  readonly looks = signal<Record<string, LookShot | null>>({});

  setMode(mode: StageMode): void {
    this.mode.set(mode);
  }

  snapshot(product: Product, choices: Record<string, string> = {}): void {
    const key = `${product.id}:${JSON.stringify(choices)}`;
    if (this.snapshots()[key] !== undefined) return;
    this.snapshots.update((all) => ({ ...all, [key]: '' }));
    this.paint(async (studio) => {
      const url = await studio.snapshot(product.model, productLook(product, choices), SNAPSHOT_SIZE, this.mode());
      this.snapshots.update((all) => ({ ...all, [key]: url }));
    });
  }

  snapshotOf(product: Product, choices: Record<string, string> = {}): string {
    return this.snapshots()[`${product.id}:${JSON.stringify(choices)}`] ?? '';
  }

  lookShot(
    key: string,
    items: { product: Product; at: [number, number]; turn: number; choices: Record<string, string> }[],
    width: number,
    height: number,
  ): void {
    if (key in this.looks()) return;
    this.looks.update((all) => ({ ...all, [key]: null }));
    this.paint(async (studio) => {
      const shot = await studio.snapshotLook(
        items.map((item) => ({
          url: item.product.model,
          look: productLook(item.product, item.choices),
          at: item.at,
          turn: item.turn,
          meters: realMeters(item.product),
        })),
        width,
        height,
      );
      this.looks.update((all) => ({ ...all, [key]: shot }));
    });
  }

  /** Queues a picture after the ones already asked for, on the one studio. */
  private paint(job: (studio: SnapshotStudio) => Promise<void>): void {
    this.queue = this.queue.then(async () => {
      const studio = await this.boot();
      if (studio) await job(studio);
    });
  }

  /** The studio, made on first use: three.js and the studio arrive by dynamic import. Null on the server or when WebGL fails. */
  private boot(): Promise<SnapshotStudio | null> {
    this.studio ??= (async () => {
      if (!this.document.defaultView) return null;
      try {
        const { createSnapshotStudio } = await import('@showroom-engine/stage');
        return await createSnapshotStudio();
      } catch (error) {
        console.error(error);
        return null;
      }
    })();
    return this.studio;
  }
}
