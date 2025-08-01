import { Component, Input, OnInit } from '@angular/core';
import { UtilityService } from 'src/app/services/utility.service';
import { PaymentParams } from '../event-checkout/event-checkout.page';
import { ActivatedRoute, Router } from '@angular/router';
import { CartService } from 'src/app/services/cart.service';
import { UserService } from 'src/app/services/user.service';
import { OrganizationService } from 'src/app/services/organization.service';
import { EventService } from 'src/app/services/event.service';
import { FormBuilder, FormControl, FormGroup, Validators } from '@angular/forms';
import { NavController, ToastButton } from '@ionic/angular';
import { MaskitoElementPredicate, MaskitoOptions } from '@maskito/core';

@Component({
  selector: 'app-event-summary',
  templateUrl: './event-summary.page.html',
  styleUrls: ['./event-summary.page.scss'],
})
export class EventSummaryPage implements OnInit {

  @Input() idOrganization: number;
  @Input() idEvent: number;
  @Input() invoice_id: string;
  @Input() event: any;

  init: boolean = false;
  show_another_mail: boolean = false;
  processing: boolean = false;
  spinners: {
    email: boolean;
    sms: boolean;
  } = {
      email: false,
      sms: false,
    }
  array_size: number[] = [1, 2, 3]

  payment_params: Partial<PaymentParams> = {};
  params_to_exclude: string[] = [];
  user_data: any;

  organization: any;
  invoice_ticket: any;

  resend_email_form: FormGroup = this.form_builder.group({
    email: new FormControl('', [Validators.required, Validators.email])
  });

  phone_form: FormGroup = this.form_builder.group({
    country_code: new FormControl('', [Validators.required]),
    phone: new FormControl('', [Validators.required]),
    set_invalid: new FormControl(false)
  });

  modal_phone_is_open: boolean = false;

  readonly phoneMask: MaskitoOptions = {
    mask: ['(', /\d/, /\d/, /\d/, ')', ' ', /\d/, /\d/, /\d/, '-', /\d/, /\d/, /\d/, /\d/],
  };
  readonly maskPredicate: MaskitoElementPredicate = async (el) => (el as HTMLIonInputElement).getInputElement();

  constructor(
    private activated_route: ActivatedRoute,
    private utility_service: UtilityService,
    private shopping_cart: CartService,
    private user_service: UserService,
    private router: Router,
    private organization_service: OrganizationService,
    private event_service: EventService,
    private form_builder: FormBuilder,
    private nav_ctrl: NavController
  ) {
    this.idOrganization = this.activated_route.snapshot.params['idOrganization'];
    this.idEvent = this.activated_route.snapshot.params['idEvent'];
    this.invoice_id = this.activated_route.snapshot.params['invoice_id'];
    // this.session_id = this.activated_route.snapshot.queryParams['session_id'];

    const query_params = this.activated_route.snapshot.queryParams;

    Object.keys(query_params).forEach((key: keyof PaymentParams) => {
      this.payment_params[key] = query_params[key] as string;
    })
    if (this.payment_params.payment_status) {
      if (this.payment_params.payment_status === 'success') {
        this.utility_service.toast(`Great news! Your payment has been successfully processed and confirmed. Thank you for your payment!`, 'bottom', 3000);
        this.shopping_cart.cleanCart();
        this.params_to_exclude.push('payment_status');
      }
    }
    if (this.payment_params.user_token) {
      this.loginWithToken();
      this.params_to_exclude.push('user_token');
    }
  }

  get show_back(): string {
    const query_params = this.activated_route.snapshot.queryParams;
    if (query_params['back_to']) {
      return query_params['back_to'];
    }
    return '';
  }

  ngOnInit() {
    this.setParams();
    this.initComponent();
  }

  setParams() {
    if (this.params_to_exclude.length > 0) {
      const currentParams = this.activated_route.snapshot.queryParamMap;

      // Filter out parameters you want to exclude
      const filteredParams: any = {};
      currentParams.keys.forEach(key => {
        if (!this.params_to_exclude.includes(key)) { // Modify this condition according to your needs
          filteredParams[key] = currentParams.get(key);
        } else {
          filteredParams[key] = null;
        }
      });
      console.log(filteredParams);

      // Navigate to the updated URL
      this.router.navigate([], {
        relativeTo: this.activated_route,
        queryParams: filteredParams,
        queryParamsHandling: 'merge' // Merge with existing query parameters
      });
    }
  }

  async initComponent() {
    await this.getOrganization();
    await this.getEventDetail();
    await this.getSummaryInfo();
    this.init = true;
  }

  async getOrganization() {
    const response = await this.organization_service.getOrganization(this.idOrganization)
      .catch(error => {
        console.error(error);
        return;
      });
    if (response) {
      this.organization = response.organization;
    }
  }

  async getEventDetail() {
    const response: any = await this.event_service.getEventDetail(this.idEvent);
    if (response) {
      this.event = response;
    }

  }

  async getSummaryInfo() {
    const payload = {
      idOrganization: this.idOrganization,
      idEvent: this.idEvent,
      invoice_id: this.invoice_id
    }
    const response: any = await this.event_service.getSummary(payload)
      .catch(error => {
        console.error(error);
        this.utility_service.toast(`Oops! It looks like we couldn't locate your tickets just yet. But no worries, we're on it and will make sure to sort this out for you.`, 'bottom', 3500);
        this.nav_ctrl.navigateBack(`/${this.idOrganization}/events`);
        return;
      });
    if (response) {
      this.invoice_ticket = response;
    }
  }

  toggleEmailConfirm(value: boolean) {
    this.show_another_mail = value;
    if (!value) {
      this.resend_email_form.reset();
    }
  }

  async resendEmail(email?: string) {
    this.processing = true;
    this.spinners.email = true;
    if (email) {
      this.resend_email_form.get('email')?.setValue(email);
    }
    this.resend_email_form.markAllAsTouched();
    if (this.resend_email_form.invalid) {
      this.utility_service.toast('Please enter a valid email address', 'bottom', 3000, 'error-toast');
      this.processing = false;
      this.spinners.email = false;
      return;
    }

    const payload = {
      idOrganization: this.idOrganization,
      idEvent: this.idEvent,
      invoice_id: this.invoice_id,
      email: this.resend_email_form.get('email')?.value
    }
    const response = await this.event_service.sendEmail(payload).catch(error => {
      console.error(error);
      this.utility_service.toast(`We couldn't send your tickets to ${this.resend_email_form.get('email')?.value}`, 'bottom', 3000, 'error-toast');
      return;
    });
    // logic to send
    setTimeout(() => {
      if (response) {
        this.utility_service.toast(`Tickets sent to ${this.resend_email_form.get('email')?.value}`, 'bottom', 3000);
        this.toggleEmailConfirm(false);
      }
      this.processing = false;
      this.spinners.email = false;
    }, 1500);
  }

  async resendSMS() {
    this.processing = true;
    this.spinners.sms = true;
    const payload = {
      idOrganization: this.idOrganization,
      idEvent: this.idEvent,
      invoice_id: this.invoice_id
    }
    const response = await this.event_service.sendSMS(payload).catch(error => {
      console.error(error);
      if (error.error.status_code === 422) {
        const buttons: ToastButton[] = [
          {
            text: 'Yes',
            role: 'info',
            handler: () => {
              console.log('More Info clicked');
              this.modal_phone_is_open = true;
            },
          }
        ];
        this.utility_service.toast(`${error.error.message} Do you want to add a phone?`, 'bottom', 6000, 'toast-custom', true, buttons);
      } else {
        this.utility_service.toast(`We couldn't send your tickets via SMS`, 'bottom', 3000, 'error-toast');
      }
      return;
    });
    // logic to send
    setTimeout(() => {
      if (response) {
        this.utility_service.toast(`Tickets sent to SMS`, 'bottom', 3000);
        this.toggleEmailConfirm(false);
      }
      this.processing = false;
      this.spinners.sms = false;
    }, 1500);
  }

  async loginWithToken() {
    if (this.payment_params.user_token) {
      const response: any = await this.user_service.loginWithToken(this.payment_params.user_token, 'sso')
        .catch(error => {
          console.error(error);
          return
        });
      console.log(response);
      if (response) {
        this.user_data = response;
      }
    }
  }

  async addPhone() {
    this.processing = true;
    this.spinners.sms = true;
    const payload = this.phone_form.value;
    payload.email = this.invoice_ticket.email;
    const response: any = await this.user_service.linkPhoneToUser(payload)
      .catch((error: any) => {
        console.error(error);
        if (error.error.status_code === 409) {
          this.phone_form.get('set_invalid')?.setValue(true);
        }
        this.spinners.sms = false;
        this.processing = false;
        this.utility_service.toast(error.error.message, 'bottom', 3000, 'error-toast');
        return;
      });
    if (response) {
      this.resendSMS();
      setTimeout(() => {
        this.modal_phone_is_open = false;
        this.spinners.sms = false;
        this.processing = false;
        this.phone_form.reset();
      }, 1500);
    }
  }

  resetControl() {
    this.phone_form.get('set_invalid')?.setValue(false);
  }

  closeModal() {
    this.modal_phone_is_open = false;
    setTimeout(() => {
      this.phone_form.reset();
    }, 200);
  }

}
