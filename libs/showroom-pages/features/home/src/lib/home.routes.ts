import { Routes } from '@angular/router';
import { STAGE_PROVIDERS } from '@showroom-pages/shared/stage';
import { HomePageComponent } from './modules/home-page/home-page.component';

export const HOME_ROUTES: Routes = [{ path: '', component: HomePageComponent, providers: [STAGE_PROVIDERS] }];
