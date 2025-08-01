import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { AbstractControl, FormBuilder, FormControl, FormGroup, Validators } from '@angular/forms';
import { MaskitoElementPredicate, MaskitoOptions } from '@maskito/core';
import { PasswordValidator, areEqual } from 'src/app/models/custom-validator.model';
import { OrganizationService } from 'src/app/services/organization.service';
import { UserService } from 'src/app/services/user.service';
import { UtilityService } from 'src/app/services/utility.service';

@Component({
  selector: 'app-reset-password',
  templateUrl: './reset-password.component.html',
  styleUrls: ['./reset-password.component.scss'],
})
export class ResetPasswordComponent implements OnInit {

  @Input() full_form!: FormGroup;
  @Input() form!: FormGroup;
  @Input() idOrganization!: number;
  @Input() is_standalone: boolean = false;

  @Output() cancel_login = new EventEmitter();

  verification_code_form: FormGroup = this.form_builder.group({
    code: new FormControl('', [Validators.required, Validators.minLength(9), Validators.maxLength(9)])
  });

  new_password_form: FormGroup = this.form_builder.group({
    matching_passwords: new FormGroup({
      password: new FormControl('', Validators.compose([
        Validators.required,
        Validators.minLength(6),
        Validators.maxLength(50)
      ])),
      confirm_password: new FormControl('', [
        Validators.required,
        Validators.minLength(6),
        Validators.maxLength(50)
      ])
    }, {
      validators: areEqual()
    }),
    token: new FormControl('', [Validators.required])
    // (formGroup: FormGroup) => PasswordValidator.areEqual(formGroup)),
  });

  get password_did_not_match() {
    const control: any = this.new_password_form.get('matching_passwords');
    return control.hasError('areEqual') && (control.dirty || control.touched)
  }

  actual_step: number = 1;
  selected_type!: string;
  organization: any;
  options!: {
    email: string;
    phone: string
  }
  show_detail_loading: boolean = true;

  is_verifying: boolean = false;
  wait_reset: boolean = false;
  waiting_time: number = 0;

  readonly code_mask: MaskitoOptions = {
    mask: [
      ...Array(4).fill(/\d/),
      '-',
      ...Array(4).fill(/\d/)
    ],
  };

  readonly maskPredicate: MaskitoElementPredicate = async (el) => (el as HTMLIonInputElement).getInputElement();

  constructor(
    private form_builder: FormBuilder,
    private user_service: UserService,
    private organization_service: OrganizationService,
    private utility_service: UtilityService
  ) { }

  ngOnInit() {
    this.getOptions();
  }
  async getOptions() {
    if (this.idOrganization) {
      this.getOrganization();
    } else {
      this.show_detail_loading = false;
    }

    const options = this.full_form.get('get_started_form')?.value;
    this.selected_type = options.login_type;
    const response: any = await this.user_service.getLoginOptions({
      type: options.login_type,
      value: options.value_to_verify
    })
      .catch(error => {
        return;
      });
    if (response) {
      this.options = response.options;
    }
  }
  async getOrganization() {
    const iglesia_response: any = await this.organization_service.getOrganization(this.idOrganization)
      .catch(err => {
        console.error(err)
        this.show_detail_loading = false;
        return;
      });
    if (iglesia_response) {
      this.organization = iglesia_response.iglesia;
      this.show_detail_loading = false;
    }
  }

  async sentRequestToReset() {
    this.waiting_time = 60;
    const options = this.full_form.get('get_started_form')?.value;
    let known_value: string;
    if (options.login_type === 'phone') {
      known_value = this.options.phone;
    } else {
      known_value = this.options.email;
    }
    const response: any = await this.user_service.requestPasswordReset({
      type: this.selected_type,
      value: known_value,
      language: localStorage.getItem('lang') || 'es',
      idIglesia: this.idOrganization
    })
      .catch(error => {
        return;
      });
    if (response) {
      this.actual_step = 2;
      const interval = setInterval(() => {
        this.waiting_time--;
        if (this.waiting_time === 0) {
          clearInterval(interval);
        }
      }, 1000);
    }
  }

  async updatePassword() {
    this.wait_reset = true;
    const token = this.new_password_form.get('token')?.value;
    const password = this.new_password_form.get('matching_passwords')?.get('password')?.value;
    const response: any = await this.user_service.resetPassword({
      token,
      password,
      language: localStorage.getItem('lang') || 'es',
      idIglesia: this.idOrganization
    })
      .catch(error => {
        this.wait_reset = false;
        return;
      });
    if (response) {
      if (response.msg.Code === 200) {
        this.actual_step = 4;
        this.wait_reset = false;
        if (this.is_standalone) {
          setTimeout(() => {
            this.cancel_login.emit();
          }, 1000);
        }
      } else {
        this.utility_service.toast('Something went wrong trying to reset your password. Please try again.', 'bottom', 3000);
        // this.utility_service.toast(this.translate_service.instant('users.something_wrong_at_reset'), ToastType.success);
        setTimeout(() => {
          this.wait_reset = false;
          this.cancel_login.emit('checked_ok');
        }, 3000);
      }
    }
  }

  async verifyCode() {
    this.is_verifying = true;
    const options = this.full_form.get('get_started_form')?.value;
    let known_value: string;
    if (options.login_type === 'phone') {
      known_value = this.options.phone;
    } else {
      known_value = this.options.email;
    }
    const code = this.verification_code_form.value.code.replace('-', '');
    const response: any = await this.user_service.verifyCode({
      code,
      value: known_value,
    }).catch(error => {
      this.is_verifying = false;
      return;
    });
    if (response) {
      if (response.msg.Code === 200) {
        this.actual_step = 3;
        this.new_password_form.get('token')?.setValue(response.token);
      } else {
        this.new_password_form.get('token')?.setValue(undefined);
        if (response.msg.Code === 403) {
          this.actual_step = 1;
          this.utility_service.toast('Your verification code is already expired. Try generating a new one.', 'bottom', 3000);
          // this.utility_service.toast(this.translate_service.instant('users.reset_token_expired'), 'bottom', 3000);
          this.verification_code_form.get('code')?.setValue(undefined);
        } else {
          this.utility_service.toast('Please check that your verification code is correct.', 'bottom', 3000, 'error-toast');
          // this.utility_service.toast(this.translate_service.instant('users.reset_token_expired'), 'bottom', 3000);
        }
        setTimeout(() => {
          this.is_verifying = false;
        }, 3000);
      }
    }
  }

}
