import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';

import { SubcategoryDetailPage } from './subcategory-detail.page';

const routes: Routes = [
  {
    path: '',
    component: SubcategoryDetailPage
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class SubcategoryDetailPageRoutingModule {}
