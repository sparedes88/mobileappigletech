import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';

import { CourseCategoriesPage } from './course-categories.page';

const routes: Routes = [
  {
    path: '',
    component: CourseCategoriesPage
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class CourseCategoriesPageRoutingModule {}
