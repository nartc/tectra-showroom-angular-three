import { Routes } from '@angular/router';
import { STAGE_PROVIDERS } from '@showroom-pages/shared/stage';
import { ProductPageComponent } from './modules/product-page/product-page.component';

export const PRODUCT_ROUTES: Routes = [{ path: '', component: ProductPageComponent, providers: [STAGE_PROVIDERS] }];
