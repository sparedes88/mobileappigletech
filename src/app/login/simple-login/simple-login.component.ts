import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { FormBuilder, FormControl, FormGroup, Validators } from '@angular/forms';
import { ActivatedRoute } from '@angular/router';
import { ModalController } from '@ionic/angular';
import { MaskitoElementPredicate, MaskitoOptions } from '@maskito/core';
import { UtilityService } from 'src/app/services/utility.service';

@Component({
  selector: 'app-simple-login',
  templateUrl: './simple-login.component.html',
  styleUrls: ['./simple-login.component.scss'],
})
export class SimpleLoginComponent implements OnInit {

  @Input() idOrganization!: number;
  @Input() is_modal: boolean = true;
  @Input() generate_sso_login: boolean = false;

  @Output() login_success: EventEmitter<any> = new EventEmitter();

  name!: string;

  full_form: FormGroup = new FormGroup({
    user_status: new FormControl(undefined, [Validators.required]),
    get_started_form: this.form_builder.group({
      value_to_verify: ['', [Validators.required]],
      login_type: ''
    }),
    login_form: this.form_builder.group({
      usuario: new FormControl('', [Validators.required]),
      password: new FormControl('', [Validators.required])
    }),
    register_form: this.form_builder.group({
      nombre: ['', Validators.required],
      apellido: ['', Validators.required],
      // tslint:disable-next-line: max-line-length
      email: ['', [Validators.required, Validators.pattern(new RegExp(/(?:[a-z0-9!#$%&'*+/=?^_`{|}~-]+(?:\.[a-z0-9!#$%&'*+/=?^_`{|}~-]+)*|"(?:[\x01-\x08\x0b\x0c\x0e-\x1f\x21\x23-\x5b\x5d-\x7f]|\\[\x01-\x09\x0b\x0c\x0e-\x7f])*")@(?:(?:[a-z0-9](?:[a-z0-9-]*[a-z0-9])?\.)+[a-z0-9](?:[a-z0-9-]*[a-z0-9])?|\[(?:(?:25[0-5]|2[0-4][0-9]|[01]?[0-9][0-9]?)\.){3}(?:25[0-5]|2[0-4][0-9]|[01]?[0-9][0-9]?|[a-z0-9-]*[a-z0-9]:(?:[\x01-\x08\x0b\x0c\x0e-\x1f\x21-\x5a\x53-\x7f]|\\[\x01-\x09\x0b\x0c\x0e-\x7f])+)\])/))]],
      password: ['', [Validators.required, Validators.minLength(6)]],
      confirm_password: ['', [Validators.required, Validators.minLength(6)]],
      pass: [''],
      reset_password: [false],
      calle: [''],
      ciudad: [''],
      provincia: [''],
      zip: [''],
      isSuperUser: false,
      isNewUser: false,
      login_type: '',
      idIglesia: [Validators.required],
      telefono: [''],
      country_code: [Validators.required],
      idUserType: new FormControl(2, [Validators.required]),
      is_available: new FormControl(false, [Validators.required, Validators.pattern(/^(?:1|y(?:es)?|t(?:rue)?|on)$/i)]),
      accept_empty_phone: false
    })
  });

  constructor(
    private modal_ctrl: ModalController,
    private form_builder: FormBuilder,
    private utility_service: UtilityService,
    private activated_route: ActivatedRoute
  ) { }

  get get_started_form(): FormGroup {
    return this.full_form.get('get_started_form') as FormGroup;
  }
  get login_form(): FormGroup {
    return this.full_form.get('login_form') as FormGroup;
  }

  get register_form(): FormGroup {
    return this.full_form.get('register_form') as FormGroup;
  }

  get actual_user_status(): string {
    return this.full_form.get('user_status')?.value;
  }

  set actual_user_status(value: string) {
    this.full_form.get('user_status')?.setValue(value);
  }

  ngOnInit() {
    if (!this.idOrganization) {
      this.idOrganization = this.activated_route.snapshot.params['idOrganization'];
    }
  }

  cancel() {
    if (this.is_modal) {
      return this.modal_ctrl.dismiss(null, 'cancel');
    }
    return false;
  }

  confirm(user: any) {
    if (user) {
      console.log(user);
      if (user) {
        this.login_success.emit(user);
      }
      if (this.is_modal) {
        this.modal_ctrl.dismiss(user, 'confirm');
      }
    }
  }

  getUserStatus(event: string) {
    this.full_form.get('user_status')?.setValue(event);
    console.log(this.full_form);
    this.full_form.get('login_form')?.reset();
    if (this.full_form.get('user_status')?.value === 'checked_ok') {
      this.full_form.get('register_form')?.get('idUserType')?.setValue(2);
      console.log(this.full_form.get('register_form'));
    }
  }

  cancelForm() {
    this.full_form.get('user_status')?.setValue(undefined);
  }

  openResetPassword(event: any) {
    this.actual_user_status = 'reset_password';
  }

  cancelRegister() {
    this.full_form.get('register_form')?.reset();
    this.full_form.get('register_form')?.get('idIglesia')?.setValue(this.idOrganization);
    this.full_form.get('register_form')?.get('idUserType')?.setValue(2);
    this.full_form.get('user_status')?.reset();
  }

}
