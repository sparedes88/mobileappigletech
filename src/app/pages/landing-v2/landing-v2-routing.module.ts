import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';

import { LandingV2Page } from './landing-v2.page';
import { LandingNavComponent } from './landing-nav';

const routes: Routes = [
  {
    path: '',
    component: LandingNavComponent
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class LandingV2PageRoutingModule {}
