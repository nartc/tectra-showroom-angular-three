import { ChangeDetectionStrategy, Component } from '@angular/core';
import { NgtpEffectComposer, NgtpToneMapping } from 'angular-three-postprocessing';
import { NgtpN8AO } from 'angular-three-postprocessing/n8ao';
import { STAGE_AMBIENT_OCCLUSION, STAGE_COMPOSER, STAGE_TONE_MAPPING } from '../../data/stage.data';

/** The stage's post-processing: soft ambient occlusion where the product meets the podium and folds into itself, then the neutral tone mapping the renderer hands over to the composer. */
@Component({
  selector: 'shw-stage-effects',
  imports: [NgtpEffectComposer, NgtpN8AO, NgtpToneMapping],
  templateUrl: './stage-effects.component.html',
  styleUrl: './stage-effects.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class StageEffectsComponent {
  protected readonly composer = STAGE_COMPOSER;
  protected readonly ambientOcclusion = STAGE_AMBIENT_OCCLUSION;
  protected readonly toneMapping = STAGE_TONE_MAPPING;
}
