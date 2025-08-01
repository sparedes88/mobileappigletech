import { NgModule } from '@angular/core';
import { CommonModule, DecimalPipe } from '@angular/common';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';

import { IonicModule } from '@ionic/angular';

import { OrganizationEventsPageRoutingModule } from './organization-events-routing.module';

import { OrganizationEventsPage } from './organization-events.page';
import { EventDetailComponent } from './event-detail/event-detail.component';
import { ComponentsModule } from 'src/app/components/components.module';
import { EventMainFormComponent } from './event-main-form/event-main-form.component';
import { Step1BasicInfoComponent } from './event-main-form/step1-basic-info/step1-basic-info.component';
import { Step2DetailsComponent } from './event-main-form/step2-details/step2-details.component';
import { Step3RegisterComponent } from './event-main-form/step3-register/step3-register.component';
import { Step4PublishComponent } from './event-main-form/step4-publish/step4-publish.component';
import { DirectivesModule } from 'src/app/directives/directives.module';
import { PipesModule } from 'src/app/pipes/pipes.module';
import { DropzoneCdkModule } from '@ngx-dropzone/cdk'
import { LocalityFormComponent } from './event-main-form/step3-register/locality-form/locality-form.component';
import { SafePipe } from 'src/app/pipes/safe.pipe';
@NgModule({
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    IonicModule,
    OrganizationEventsPageRoutingModule,
    DirectivesModule,
    ComponentsModule,
    ReactiveFormsModule,
    PipesModule,
    DropzoneCdkModule,
  ],
  declarations: [
    OrganizationEventsPage, 
    EventDetailComponent,
    EventMainFormComponent,
    Step1BasicInfoComponent,
    Step2DetailsComponent,
    Step3RegisterComponent,
    Step4PublishComponent,
    LocalityFormComponent
  ],
  providers: [
    DecimalPipe,
    SafePipe
  ]
})
export class OrganizationEventsPageModule {}
