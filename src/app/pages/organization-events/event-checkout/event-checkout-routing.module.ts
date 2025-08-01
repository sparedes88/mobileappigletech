import { NgModule } from '@angular/core';
import { Routes, RouterModule, ActivatedRouteSnapshot, RouterStateSnapshot } from '@angular/router';

import { EventCheckoutPage } from './event-checkout.page';

const routes: Routes = [
  {
    path: '',
    component: EventCheckoutPage,
    canDeactivate: [
      async (component: EventCheckoutPage,
        currentRoute: ActivatedRouteSnapshot,
        currentState: RouterStateSnapshot,
        nextState: RouterStateSnapshot
      ) => await component.confirmLeave(currentRoute, currentState, nextState)
    ]
  },
  {
    path: 'summary/:invoice_id',
    component: EventCheckoutPage
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class EventCheckoutPageRoutingModule { }
