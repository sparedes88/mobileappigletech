import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { NgxMaskPipe } from 'ngx-mask';
// import { NgxMaskApplierService } from 'ngx-mask';
import { UserService } from 'src/app/services/user.service';
import { UtilityService } from 'src/app/services/utility.service';

@Component({
  selector: 'app-get-started',
  templateUrl: './get-started.component.html',
  styleUrls: ['./get-started.component.scss'],
})
export class GetStartedComponent implements OnInit {

  @Input() idOrganization!: number;
  @Input() form!: FormGroup;

  @Output() user_status = new EventEmitter<string>();

  constructor(
    private utility_service: UtilityService,
    private user_service: UserService,
    private mask_pipe: NgxMaskPipe
  ) { }

  ngOnInit() { }

  checkType() {
    let only_numbers = true;
    const value_to_verify = this.form.get('value_to_verify')?.value;
    let clean_text = value_to_verify.replace(/\s/g, '');
    clean_text = this.remove_mask(clean_text);

    for (let index = 0; index < clean_text.length; index++) {
      const char = clean_text[index];
      if (Number.isNaN(Number(char))) {
        only_numbers = false;
      }
    }
    if (only_numbers) {
      if (this.form.get('login_type')) {
        this.form.get('login_type')?.setValue('phone');
      } else {
        this.form.addControl('login_type', new FormControl('phone'))
      }
    } else {
      if (value_to_verify.includes('@')) {
        if (this.form.get('login_type')) {
          this.form.get('login_type')?.setValue('email');
        } else {
          this.form.addControl('login_type', new FormControl('email'))
        }
      }
    }

  }

  remove_mask(value: any) {
    const specialCharactersForRemove = ['$', ',', '(', ')', ' ', '-']
    return value
      ? value.replace(this._regExpForRemove(specialCharactersForRemove), '')
      : value;
  }

  _regExpForRemove(specialCharactersForRemove: string[]) {
    return new RegExp(specialCharactersForRemove.map((item) => `\\${item}`).join('|'), 'gi');
  }


  validateInputType() {
    const value_to_verify: string = this.form.get('value_to_verify')?.value;
    let type: string = value_to_verify.includes('@') ? 'email' : 'phone';
    if (this.form.get('login_type')) {
      this.form.get('login_type')?.setValue(type);
    } else {
      this.form.addControl('login_type', new FormControl(type))
    }
    if (type === 'email') {
      const form_control = new FormGroup({
        value_to_verify: new FormControl(value_to_verify, [
          Validators.required,
          Validators.pattern(new RegExp(/(?:[a-z0-9!#$%&'*+/=?^_`{|}~-]+(?:\.[a-z0-9!#$%&'*+/=?^_`{|}~-]+)*|"(?:[\x01-\x08\x0b\x0c\x0e-\x1f\x21\x23-\x5b\x5d-\x7f]|\\[\x01-\x09\x0b\x0c\x0e-\x7f])*")@(?:(?:[a-z0-9](?:[a-z0-9-]*[a-z0-9])?\.)+[a-z0-9](?:[a-z0-9-]*[a-z0-9])?|\[(?:(?:25[0-5]|2[0-4][0-9]|[01]?[0-9][0-9]?)\.){3}(?:25[0-5]|2[0-4][0-9]|[01]?[0-9][0-9]?|[a-z0-9-]*[a-z0-9]:(?:[\x01-\x08\x0b\x0c\x0e-\x1f\x21-\x5a\x53-\x7f]|\\[\x01-\x09\x0b\x0c\x0e-\x7f])+)\])/))
        ])
      });
      if (form_control.get('value_to_verify')?.valid) {
        // continue
        this.continueHandleLogin();
      }
    } else {
      let only_numbers = true;
      let clean_text = value_to_verify.replace(/\s/g, '');
      clean_text = this.remove_mask(clean_text);

      if (clean_text.length === 10) {
        for (let index = 0; index < clean_text.length; index++) {
          const char = clean_text[index];
          if (Number.isNaN(Number(char))) {
            only_numbers = false;
          }
        }
        if (only_numbers) {
          // this.mask_service.maskExpression = '(000) 000-0000';
          // this.mask_service.dropSpecialCharacters = false;
          const format_phone = this.mask_pipe.transform(clean_text, '(000) 000-0000', {
            dropSpecialCharacters: false
          });
          console.log(format_phone);
          this.form.get('value_to_verify')?.setValue(format_phone);
          // continue
          this.continueHandleLogin();
        } else {
          // const message = this.translate_service.instant('users.phone_should_only_numbers');
          const message = `The phone number should has only numbers.`;
          this.utility_service.toast(message, 'bottom', 3000);
        }
      } else {
        // const message = this.translate_service.instant('users.phone_should_has_10_digits');
        const message = `The phone number should has 10 digits.`;
        this.utility_service.toast(message, 'bottom', 3000);
      }
      return;

    }
  }

  async continueHandleLogin() {
    const value_to_verify = this.form.get('value_to_verify')?.value;
    const login_type = this.form.get('login_type')?.value;
    const response: any = await this.user_service.checkUserAvailable(value_to_verify, this.idOrganization, login_type)
      .catch(error => {
        console.error(error);
        if (!error.error.msg.Message) {
          this.user_status.emit('checked_not_available');
        } else {
          this.user_status.emit('checked_error');
        }
        return;
      });
    if (response) {
      if (response.message && response.message === 'This user exists but not in your organization.') {
        this.form.addControl('idUser', new FormControl(response.idUsuario));
        this.user_status.emit('checked_in_organization');
        return;
      }
      if (response.message && response.message === 'This user exist but was deleted.') {
        // const message = this.translate_service.instant('users.user_exist_but_deleted');
        const message = `This user in this organization was deleted. Please contact the organization's admin.`;
        this.utility_service.toast(message, 'bottom', 3000);
        return;
      }
      this.user_status.emit('checked_ok');
    }
  }

}
