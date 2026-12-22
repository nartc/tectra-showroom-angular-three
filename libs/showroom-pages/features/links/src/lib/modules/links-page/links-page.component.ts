import { DOCUMENT } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { STAGE_CAMERA, STAGE_DPR, STAGE_GL, StageSceneComponent } from '@showroom-pages/shared/stage';
import { defaultChoices, LinkItem, Product, productLook, productStage, StageService, StoreService } from '@showroom-pages/shared/store';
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
  protected stage = computed(() => productStage(this.product(), this.brand()));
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
