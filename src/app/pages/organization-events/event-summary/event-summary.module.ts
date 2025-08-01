import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';

import { IonicModule } from '@ionic/angular';

import { EventSummaryPageRoutingModule } from './event-summary-routing.module';

import { EventSummaryPage } from './event-summary.page';
import { ComponentsModule } from 'src/app/components/components.module';
import { PipesModule } from 'src/app/pipes/pipes.module';
import { MaskitoDirective } from '@maskito/angular';
import { CustomSelectCountryComponent } from 'src/app/components/custom-select-country/custom-select-country';
import { QRCodeModule } from 'angularx-qrcode';

@NgModule({
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    IonicModule,
    EventSummaryPageRoutingModule,
    ComponentsModule,
    PipesModule,
    MaskitoDirective,
    CustomSelectCountryComponent,
    QRCodeModule
  ],
  declarations: [EventSummaryPage]
})
export class EventSummaryPageModule {}
