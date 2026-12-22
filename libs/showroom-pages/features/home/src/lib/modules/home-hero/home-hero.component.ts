import { DOCUMENT } from '@angular/common';
import { afterNextRender, ChangeDetectionStrategy, Component, computed, DestroyRef, inject, linkedSignal, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { DEFAULT_STAGE } from '@showroom-engine/core';
import { STAGE_CAMERA, STAGE_DPR, STAGE_GL, StageSceneComponent } from '@showroom-pages/shared/stage';
import { defaultChoices, productLook, realMeters, StageService, StoreService } from '@showroom-pages/shared/store';
import { TxButton } from '@tectra-ng/ui/button';
import { TxColorSwatches } from '@tectra-ng/ui/color-swatches';
import { TxProgressSpinner } from '@tectra-ng/ui/progress-spinner';
import { NgtCanvas } from 'angular-three/dom';
import { HERO_FRAMING_NARROW, HERO_FRAMING_WIDE, HERO_WIDE_MIN_WIDTH } from '../../data/home.data';

@Component({
  selector: 'shw-home-hero',
  imports: [FormsModule, NgtCanvas, RouterLink, StageSceneComponent, TxButton, TxColorSwatches, TxProgressSpinner],
  templateUrl: './home-hero.component.html',
  styleUrl: './home-hero.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class HomeHeroComponent {
  protected storeService = inject(StoreService);
  protected stageService = inject(StageService);
  private document = inject(DOCUMENT);
  protected readonly gl = STAGE_GL;
  protected readonly dpr = STAGE_DPR;
  protected readonly camera = STAGE_CAMERA;
  protected hero = computed(() => this.storeService.config()?.home.hero);
  protected product = computed(() => {
    const id = this.hero()?.product;
    return id ? this.storeService.product(id) : undefined;
  });
  protected backdrop = computed(
    () => this.product()?.stage?.backdrop ?? this.storeService.config()?.brand.backdrop ?? DEFAULT_STAGE.backdrop,
  );
  protected podium = computed(() => this.product()?.stage?.podium ?? this.storeService.config()?.brand.podium ?? DEFAULT_STAGE.podium);
  protected meters = computed(() => {
    const product = this.product();
    return product ? realMeters(product) : 1;
  });
  protected swatch = computed(() => this.product()?.options?.find((option) => option.type === 'swatch'));
  protected swatchOptions = computed(() =>
    (this.swatch()?.choices ?? []).map((choice) => ({ value: choice.id, color: choice.color ?? '#ccc', label: choice.label })),
  );
  protected choices = linkedSignal(() => {
    const product = this.product();
    return product ? defaultChoices(product) : {};
  });
  protected look = computed(() => {
    const product = this.product();
    return product ? productLook(product, this.choices()) : {};
  });
  protected pickedLabel = computed(() => {
    const option = this.swatch();
    return option?.choices.find((choice) => choice.id === this.choices()[option.id])?.label ?? '';
  });
  protected framing = signal(HERO_FRAMING_NARROW);
  protected loaded = signal(false);

  constructor() {
    const destroyRef = inject(DestroyRef);
    afterNextRender(() => {
      const view = this.document.defaultView;
      if (!view) return;
      const onResize = () => this.framing.set(view.innerWidth >= HERO_WIDE_MIN_WIDTH ? HERO_FRAMING_WIDE : HERO_FRAMING_NARROW);
      onResize();
      view.addEventListener('resize', onResize);
      destroyRef.onDestroy(() => view.removeEventListener('resize', onResize));
    });
  }

  protected pick(value: unknown): void {
    const option = this.swatch();
    if (!option || typeof value !== 'string') return;
    this.choices.update((choices) => ({ ...choices, [option.id]: value }));
  }
}
