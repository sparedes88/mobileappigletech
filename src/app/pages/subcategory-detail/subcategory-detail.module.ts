import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

import { IonicModule } from '@ionic/angular';

import { SubcategoryDetailPageRoutingModule } from './subcategory-detail-routing.module';

import { SubcategoryDetailPage } from './subcategory-detail.page';
import { SafePipe } from '../../pipes/safe.pipe';

@NgModule({
  imports: [
    CommonModule,
    FormsModule,
    IonicModule,
    SubcategoryDetailPageRoutingModule
  ],
  declarations: [SubcategoryDetailPage, SafePipe]
})
export class SubcategoryDetailPageModule {}
