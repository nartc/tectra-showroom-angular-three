import { Routes } from '@angular/router';
import { STAGE_PROVIDERS } from '@showroom-pages/shared/stage';
import { LinksPageComponent } from './modules/links-page/links-page.component';

export const LINKS_ROUTES: Routes = [{ path: '', component: LinksPageComponent, providers: [STAGE_PROVIDERS] }];
