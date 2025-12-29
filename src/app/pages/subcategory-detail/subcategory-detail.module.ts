import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

import { IonicModule } from '@ionic/angular';

import { SubcategoryDetailPageRoutingModule } from './subcategory-detail-routing.module';

import { SubcategoryDetailPage } from './subcategory-detail.page';
import { PipesModule } from '../../pipes/pipes.module';

@NgModule({
  imports: [
    CommonModule,
    FormsModule,
    IonicModule,
    SubcategoryDetailPageRoutingModule,
    PipesModule
  ],
  declarations: [SubcategoryDetailPage]
})
export class SubcategoryDetailPageModule {}
