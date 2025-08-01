import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';

import { EventSummaryPage } from './event-summary.page';

const routes: Routes = [
  {
    path: ':invoice_id',
    component: EventSummaryPage
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class EventSummaryPageRoutingModule {}
