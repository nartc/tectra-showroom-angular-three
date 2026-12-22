import { DOCUMENT } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { DEFAULT_STAGE } from '@showroom-engine/core';
import { STAGE_CAMERA, STAGE_DPR, STAGE_GL, StageSceneComponent } from '@showroom-pages/shared/stage';
import { defaultChoices, LinkItem, Product, productLook, realMeters, StageService, StoreService } from '@showroom-pages/shared/store';
import { ProductCardComponent } from '@showroom-pages/shared/ui';
import { TxIcon } from '@tectra-ng/icons';
import { NgtCanvas } from 'angular-three/dom';

@Component({
  selector: 'shw-links-page',
  imports: [NgtCanvas, RouterLink, ProductCardComponent, StageSceneComponent, TxIcon],
  templateUrl: './links-page.component.html',
  styleUrl: './links-page.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class LinksPageComponent {
  protected storeService = inject(StoreService);
  protected stageService = inject(StageService);
  private document = inject(DOCUMENT);
  protected readonly gl = STAGE_GL;
  protected readonly dpr = STAGE_DPR;
  protected readonly camera = STAGE_CAMERA;
  protected links = computed(() => this.storeService.config()?.links);
  protected brand = computed(() => this.storeService.config()?.brand);
  protected featured = computed<Product[]>(() => (this.links()?.featured ?? []).flatMap((id) => this.storeService.product(id) ?? []));
  protected product = computed<Product | undefined>(() => this.featured()[0]);
  protected backdrop = computed(
    () => this.product()?.stage?.backdrop ?? this.storeService.config()?.brand.backdrop ?? DEFAULT_STAGE.backdrop,
  );
  protected podium = computed(() => this.product()?.stage?.podium ?? this.storeService.config()?.brand.podium ?? DEFAULT_STAGE.podium);
  protected meters = computed(() => {
    const product = this.product();
    return product ? realMeters(product) : 1;
  });
  protected look = computed(() => {
    const product = this.product();
    return product ? productLook(product, defaultChoices(product)) : {};
  });

  protected internal(link: LinkItem): boolean {
    return link.url.startsWith('/');
  }

  protected track(product: Product): string {
    return product.id;
  }

  protected year = new Date().getFullYear();
  protected origin = this.document.location?.host ?? '';
}
