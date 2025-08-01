import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { MaskitoElementPredicate, MaskitoOptions } from '@maskito/core';
import { ReplacePipe } from 'src/app/pipes/replace.pipe';
import { OrganizationService } from 'src/app/services/organization.service';
import { UserService } from 'src/app/services/user.service';
import { UtilityService } from 'src/app/services/utility.service';

@Component({
  selector: 'app-create-account',
  templateUrl: './create-account.component.html',
  styleUrls: ['./create-account.component.scss'],
})
export class CreateAccountComponent implements OnInit {

  @Input() full_form!: FormGroup;
  @Input() form!: FormGroup;
  @Input() idOrganization!: number;
  @Input() organization: any;
  @Input() is_not_event: boolean = false;
  @Input() custom_message: string = 'By registering for this event, you also creating a profile with <b>${name}</b> for data purposes only.';

  @Output() cancel_login = new EventEmitter();
  @Output() register_response = new EventEmitter();

  toggle_pass: {
    password: boolean,
    confirm_password: boolean
  } = {
      password: true,
      confirm_password: true
    };
  serverBusy: boolean = false;

  readonly phoneMask: MaskitoOptions = {
    mask: ['(', /\d/, /\d/, /\d/, ')', ' ', /\d/, /\d/, /\d/, '-', /\d/, /\d/, /\d/, /\d/],
  };
  readonly maskPredicate: MaskitoElementPredicate = async (el) => (el as HTMLIonInputElement).getInputElement();

  constructor(
    private replace_pipe: ReplacePipe,
    private utility_service: UtilityService,
    private user_service: UserService,
    private organization_service: OrganizationService,
  ) { }

  ngOnInit() {
    const get_started_form = this.full_form.get('get_started_form');
    let field_ok: string, non_field: string;
    if (get_started_form?.get('login_type')?.value === 'phone') {
      field_ok = 'telefono';
      non_field = 'email';
    } else {
      field_ok = 'email';
      non_field = 'telefono';
    }
    this.form.get(field_ok)?.setValue(get_started_form?.get('value_to_verify')?.value);
    this.form.get(non_field)?.reset();

    if (this.is_not_event) {
      this.form.get('is_available')?.setValue(true);
    }
  }

  async onRegister() {
    this.serverBusy = true;
    const payload = this.form.value;

    const get_started_form = this.full_form.get('get_started_form');
    let value_to_verify: string;
    let login_type: string;
    if (get_started_form?.get('login_type')?.value === 'phone') {
      // check email if exists.
      value_to_verify = this.form.get('email')?.value;
      login_type = 'email';
    } else {
      // check phone if exists.
      value_to_verify = this.form.get('telefono')?.value;
      login_type = 'phone';
    }
    const translation = 'An user with this ${login_type} already exists.';
    // const translation = this.translate_service.instant('users.user_with_value_already_exists');
    // const value_trans = login_type == 'phone' ? 'phone' : 'email';
    // const item_value_trans = this.translate_service.instant(value_trans);
    const item_value_trans = login_type == 'phone' ? 'phone' : 'email';
    const message = this.replace_pipe.transform(translation, 'login_type', item_value_trans);
    const response: any = await this.user_service.checkUserAvailable(value_to_verify, payload.idIglesia, login_type)
      .catch(error => {
        console.error(error);
        if (!error.error.msg.Message) {
          this.utility_service.toast(message, 'bottom', 3000);
          this.serverBusy = false;
        } else {
          this.utility_service.toast(message, 'bottom', 3000);
          this.serverBusy = false;
        }
        return;
      })
    if (response) {
      if (response.message && response.message === 'This user exists but not in your organization.') {
        this.utility_service.toast(message, 'bottom', 3000);
        this.serverBusy = false;
        return;
      }
      if (response.message && response.message === 'This user exist but was deleted.') {
        this.utility_service.toast(message, 'bottom', 3000);
        this.serverBusy = false;
        return;
      }
      console.log(response);
      console.log('Email not exist');
      this.completeRegister(payload);
    }
  }

  async completeRegister(payload: any) {
    let message_success: string;
    let message_error: string;

    // payload.pass = UserService.encryptPass(payload.password);

    // const message_valid_organization = this.translate_service.instant('users.select_valid_organization');
    // const message_valid_role = this.translate_service.instant('users.select_valid_role');
    const message_valid_organization = 'Please select a valid organization.';
    const message_valid_role = 'Please select a valid role.';
    if (Array.isArray(payload.idIglesia)) {
      if (payload.idIglesia.length > 0) {
        payload.idIglesia = payload.idIglesia[0].idIglesia;
      } else {
        this.utility_service.toast(message_valid_organization, 'bottom', 3000);
        this.serverBusy = false;
        return;
      }
    } else if (payload.idIglesia == null) {
      this.utility_service.toast(message_valid_organization, 'bottom', 3000);
      this.serverBusy = false;
      return;
    }
    if (payload.idIglesia === 0) {
      this.utility_service.toast(message_valid_organization, 'bottom', 3000);
      this.serverBusy = false;
      return;
    }
    if (Array.isArray(payload.idUserType)) {
      if (payload.idUserType.length > 0) {
        payload.idUserType = payload.idUserType[0].idUserType;
      } else {
        this.utility_service.toast(message_valid_role, 'bottom', 3000);
        this.serverBusy = false;
        return;
      }
    } else if (payload.idUserType == null) {
      this.utility_service.toast(message_valid_role, 'bottom', 3000);
      this.serverBusy = false;
      return;
    }
    if (payload.idUserType === 0) {
      this.utility_service.toast(message_valid_role, 'bottom', 3000);
      this.serverBusy = false;
      return;
    }
    if (payload.password !== payload.confirm_password) {
      // const message = this.translate_service.instant('users.password_did_not_match');
      const message = `Your passwords didn't match.`;
      this.utility_service.toast(message, 'bottom', 3000);
      this.serverBusy = false;
      return;
    }
    // message_success = this.replace_pipe.transform(this.translate_service.instant('users.created_successfully'), 'email', payload.email);
    message_success = this.replace_pipe.transform('User: ${email}, created successfully.', 'email', payload.email);
    message_error = `Error creating user.`;
    // payload.created_by = this.currentUser.idUsuario;
    console.log(payload);
    payload.idOrganization = this.idOrganization;
    const response: any = await this.user_service.register(payload)
      .catch((error: any) => {
        console.error(error);
        this.utility_service.toast(`${message_error}`, 'bottom', 3000, 'error-toast');
        this.serverBusy = false;
        return;
      })
    if (response) {
      payload.idUsuario = response.idUsuario;
      const idUsuario = payload.idUsuario;
      this.utility_service.toast(`${message_success}`, 'bottom');
      this.serverBusy = false;

      this.register_response.emit(response);
    }
  }
}
