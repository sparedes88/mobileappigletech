import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { SimpleLoginComponent } from '../login/simple-login/simple-login.component';
import { MaskitoDirective } from '@maskito/angular';
import { GetStartedComponent } from './get-started/get-started.component';
import { LoginPortalComponent } from './login-portal/login-portal.component';
import { ResetPasswordComponent } from './reset-password/reset-password.component';
import { CreateAccountComponent } from './create-account/create-account.component';
import { IonicModule } from '@ionic/angular';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { NgxMaskPipe } from 'ngx-mask';
import { PipesModule } from '../pipes/pipes.module';
import { ReplacePipe } from '../pipes/replace.pipe';
import { CustomSelectCountryComponent } from '../components/custom-select-country/custom-select-country';


@NgModule({
  declarations: [
    SimpleLoginComponent,
    GetStartedComponent,
    LoginPortalComponent,
    ResetPasswordComponent,
    CreateAccountComponent
  ],
  imports: [
    IonicModule.forRoot(),
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    MaskitoDirective,
    PipesModule,
    CustomSelectCountryComponent
  ],
  providers: [
    NgxMaskPipe,
    ReplacePipe
  ],
  exports: [
    SimpleLoginComponent,
    ResetPasswordComponent
  ]
})
export class StandaloneLoginModule { }
