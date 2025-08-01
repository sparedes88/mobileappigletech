import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { IonicModule } from '@ionic/angular';

import { ChurchDetailPageRoutingModule } from './church-detail-routing.module';
import { ChurchDetailPage } from './church-detail.page';

@NgModule({
  imports: [
    CommonModule,
    FormsModule,
    IonicModule,
    ChurchDetailPageRoutingModule
  ],
  declarations: [ChurchDetailPage]
})
export class ChurchDetailPageModule {}
