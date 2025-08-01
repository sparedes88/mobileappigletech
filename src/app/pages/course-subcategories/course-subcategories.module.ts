import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

import { IonicModule } from '@ionic/angular';

import { CourseSubcategoriesPageRoutingModule } from './course-subcategories-routing.module';

import { CourseSubcategoriesPage } from './course-subcategories.page';

@NgModule({
  imports: [
    CommonModule,
    FormsModule,
    IonicModule,
    CourseSubcategoriesPageRoutingModule
  ],
  declarations: [CourseSubcategoriesPage]
})
export class CourseSubcategoriesPageModule {}
