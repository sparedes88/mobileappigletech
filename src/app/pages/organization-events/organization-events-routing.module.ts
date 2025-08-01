import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';

import { OrganizationEventsPage } from './organization-events.page';
import { EventDetailComponent } from './event-detail/event-detail.component';
import { EventMainFormComponent } from './event-main-form/event-main-form.component';

const routes: Routes = [
  {
    path: '',
    component: OrganizationEventsPage
  },
  {
    path: 'new',
    component: EventMainFormComponent
  },
  {
    path: 'edit/:idEvent',
    component: EventMainFormComponent
  },
  {
    path: 'detail/:idEvent',
    component: EventDetailComponent
  },
  {
    path: 'detail/:idEvent/checkout',
    loadChildren: () => import('./event-checkout/event-checkout.module').then(m => m.EventCheckoutPageModule)
  },
  {
    path: 'detail/:idEvent/summary',
    loadChildren: () => import('./event-summary/event-summary.module').then(m => m.EventSummaryPageModule)
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class OrganizationEventsPageRoutingModule { }
