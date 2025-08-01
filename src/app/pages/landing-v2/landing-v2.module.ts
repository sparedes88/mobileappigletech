import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';

import { IonicModule } from '@ionic/angular';

import { LandingV2PageRoutingModule } from './landing-v2-routing.module';

import { LandingV2Page } from './landing-v2.page';
import { ComponentsModule } from 'src/app/components/components.module';
import { LandingNavComponent } from './landing-nav';
import { MasonryItemComponent } from './masonry-item/masonry-item.component';

@NgModule({
  imports: [
    CommonModule,
    FormsModule,
    IonicModule,
    LandingV2PageRoutingModule,
    ReactiveFormsModule,
    ComponentsModule
  ],
  declarations: [LandingNavComponent, LandingV2Page, MasonryItemComponent]
})
export class LandingV2PageModule {}
