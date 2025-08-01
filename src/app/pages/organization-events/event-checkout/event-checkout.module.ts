import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';

import { IonicModule } from '@ionic/angular';

import { EventCheckoutPageRoutingModule } from './event-checkout-routing.module';

import { EventCheckoutPage } from './event-checkout.page';
import { ComponentsModule } from 'src/app/components/components.module';
import { PipesModule } from 'src/app/pipes/pipes.module';
import { StandaloneLoginModule } from 'src/app/login/login.module';

@NgModule({
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    IonicModule,
    EventCheckoutPageRoutingModule,
    ComponentsModule,
    PipesModule,
    StandaloneLoginModule
  ],
  declarations: [EventCheckoutPage]
})
export class EventCheckoutPageModule {}
