import { ChangeDetectionStrategy, Component, computed, CUSTOM_ELEMENTS_SCHEMA, effect, input } from '@angular/core';
import { UNITS_PER_METER } from '@showroom-engine/core';
import { buildRoom, disposeRoom, placeDecor, ROOM_BACKGROUND, ROOM_DECOR, SHADOW_SIZE } from '@showroom-engine/stage';
import { extend, NgtArgs } from 'angular-three';
import { NgtsEnvironment } from 'angular-three-soba/staging';
import { Color, DirectionalLight } from 'three';
import { RoomAssets } from '../../types/stage.interface';

extend({ Color, DirectionalLight });

/** The room the product stands in at its real size, built from its loaded assets: walls, a wooden floor, two plants and a painting, a warm background, the key light and the room HDRI. */
@Component({
  selector: 'shw-stage-room',
  imports: [NgtArgs, NgtsEnvironment],
  templateUrl: './stage-room.component.html',
  styleUrl: './stage-room.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
})
export class StageRoomComponent {
  readonly assets = input.required<RoomAssets>();
  protected readonly background = ROOM_BACKGROUND;
  protected readonly shadowSize = SHADOW_SIZE;

  protected readonly walls = computed(() => buildRoom(this.assets().floor, this.assets().wall, UNITS_PER_METER));

  /** A copy of each decor model, placed in the room. */
  protected readonly furniture = computed(() => this.assets().decor.map((scene, i) => placeDecor(scene, ROOM_DECOR[i])));

  constructor() {
    effect((onCleanup) => {
      const walls = this.walls();
      onCleanup(() => disposeRoom(walls));
    });
  }
}
