import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { IonicModule } from '@ionic/angular';

import { CourseCategoriesPageRoutingModule } from './course-categories-routing.module';
import { CourseCategoriesPage } from './course-categories.page';

@NgModule({
  imports: [
    CommonModule,
    FormsModule,
    IonicModule,
    CourseCategoriesPageRoutingModule
  ],
  declarations: [CourseCategoriesPage]
})
export class CourseCategoriesPageModule {}
