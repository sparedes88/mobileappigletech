import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { FormGroup, Validators } from '@angular/forms';
import { UserService } from 'src/app/services/user.service';
import { UtilityService } from 'src/app/services/utility.service';

@Component({
  selector: 'app-login-portal',
  templateUrl: './login-portal.component.html',
  styleUrls: ['./login-portal.component.scss'],
})
export class LoginPortalComponent implements OnInit {

  @Input() full_form!: FormGroup;
  @Input() form!: FormGroup;
  @Input() generate_sso_login: boolean = false;

  @Output() cancel_login = new EventEmitter();
  @Output() login_response = new EventEmitter();
  @Output() open_reset = new EventEmitter();

  show_detail_loading: boolean = false;

  constructor(
    private utility_service: UtilityService,
    private user_service: UserService
  ) { }

  ngOnInit() {
    const user = this.full_form.get('get_started_form')?.get('value_to_verify')?.value;
    if (this.full_form.get('get_started_form')?.get('login_type')?.value === 'email') {
      this.form.get('usuario')?.setValidators([
        Validators.required,
        Validators.pattern(new RegExp(/(?:[a-z0-9!#$%&'*+/=?^_`{|}~-]+(?:\.[a-z0-9!#$%&'*+/=?^_`{|}~-]+)*|"(?:[\x01-\x08\x0b\x0c\x0e-\x1f\x21\x23-\x5b\x5d-\x7f]|\\[\x01-\x09\x0b\x0c\x0e-\x7f])*")@(?:(?:[a-z0-9](?:[a-z0-9-]*[a-z0-9])?\.)+[a-z0-9](?:[a-z0-9-]*[a-z0-9])?|\[(?:(?:25[0-5]|2[0-4][0-9]|[01]?[0-9][0-9]?)\.){3}(?:25[0-5]|2[0-4][0-9]|[01]?[0-9][0-9]?|[a-z0-9-]*[a-z0-9]:(?:[\x01-\x08\x0b\x0c\x0e-\x1f\x21-\x5a\x53-\x7f]|\\[\x01-\x09\x0b\x0c\x0e-\x7f])+)\])/))
      ]);
    }
    this.form.get('usuario')?.setValue(user);
  }

  async makeLogin(form: FormGroup) {
    if (form.invalid) {
      // const message = this.translate_service.instant('generals.check_form');
      const message = `Please check the form and try again`;
      this.utility_service.toast(message, 'bottom', 3000, 'error-toast');
      return
    }
    // Start login progress
    this.show_detail_loading = true;

    const form_values = form.value;

    if (this.generate_sso_login) {
      form_values.sso_login = true;
    }
    // form_values.pass = UserService.encryptPass(form_values.password);
    const user_data: any = await this.user_service.login(form_values)
      .catch(error => {
        console.error(error);
        // const message = this.translate_service.instant('users.auth_incorrect');
        const message = `The credentials provided are not correct`;
        this.utility_service.toast(message, 'bottom', 3000, 'error-toast');
        this.show_detail_loading = false;
        return;
      });
    if (user_data) {
      console.log(user_data);
      this.user_service.setUser(user_data);
      this.login_response.emit(user_data);
    }
  }

  resetPassword(form: FormGroup) {
    let type: string = this.full_form.get('get_started_form')?.get('login_type')?.value.includes('@') ? 'email' : 'phone';
    form.value.type = type;
    // this.loading = true;
    this.open_reset.emit({
      type,
      value: form.value.usuario,
    });
  }

}
