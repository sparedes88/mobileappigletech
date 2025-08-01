import { PipesModule } from './../../../pipes/pipes.module';
import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';

import { IonicModule } from '@ionic/angular';

import { ProfilePageRoutingModule } from './profile-routing.module';

import { ComponentsModule } from 'src/app/components/components.module';
import { NgxMaskDirective, NgxMaskPipe } from 'ngx-mask';
import { DirectivesModule } from 'src/app/directives/directives.module';
import { MaskitoDirective } from '@maskito/angular';
import { StandaloneLoginModule } from 'src/app/login/login.module';
import { MomentDatePipe } from 'src/app/pipes/moment-date.pipe';
import { ProfilePage } from './profile.page';

@NgModule({
  imports: [
    CommonModule,
    FormsModule,
    IonicModule,
    ProfilePageRoutingModule,
    ReactiveFormsModule,
    PipesModule,
    ComponentsModule,
    NgxMaskPipe,
    NgxMaskDirective,
    ComponentsModule,
    DirectivesModule,
    MaskitoDirective,
    StandaloneLoginModule
  ],
  providers:[
    MomentDatePipe
  ],
  declarations: [ProfilePage]
})
export class ProfilePageModule { }
