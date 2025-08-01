import { Component, ElementRef, Input, OnInit, ViewChild } from '@angular/core';
import { FormBuilder, FormControl, FormGroup, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterStateSnapshot } from '@angular/router';
import { IonModal, ModalController, NavController, ToastButton, openURL } from '@ionic/angular';
import { sameValueValidator } from 'src/app/models/custom-validator.model';
import { CartService, CurrentShoppingCart, LocalityItem } from 'src/app/services/cart.service';
import { EventService } from 'src/app/services/event.service';
import { OrganizationService } from 'src/app/services/organization.service';
import { UtilityService } from 'src/app/services/utility.service';
import {
  Appearance, CreatePaymentMethodData, CreatePaymentMethodFromElement, Stripe, StripeCardCvcElement, StripeCardElement, StripeCardExpiryElement, StripeCardExpiryElementChangeEvent, StripeCardNumberElement, StripeCardNumberElementChangeEvent, StripeElementsOptionsClientSecret, StripePaymentElement, StripePaymentElementChangeEvent, StripePaymentElementOptions, loadStripe,
  StripeElements,
  StripeElementsOptionsMode,
  PaymentIntent
} from '@stripe/stripe-js';
import { environment } from 'src/environments/environment';
import { firstValueFrom } from 'rxjs';
import { UserService } from 'src/app/services/user.service';
import { Browser } from '@capacitor/browser';
import { v4 as uuidv4 } from 'uuid';
import * as moment from 'moment-timezone';
import { SimpleLoginComponent } from 'src/app/login/simple-login/simple-login.component';
import { Location } from '@angular/common';
import { AppSettingsService } from 'src/app/services/app-settings.service';

export enum StripeErrors {
  'generic_decline' = 'Tu tarjeta ha sido rechazada, por favor confirma los datos de tu tarjeta y vuelve a intentarlo.',
  'card_declined' = 'Tu tarjeta ha sido rechazada, por favor confirma los datos de tu tarjeta y vuelve a intentarlo.',
  'lost_card' = 'Tu tarjeta ha sido rechazada, por favor confirma los datos de tu tarjeta y vuelve a intentarlo.',
  'stolen_card' = 'Tu tarjeta ha sido rechazada, por favor confirma los datos de tu tarjeta y vuelve a intentarlo.',
  'insufficient_funds' = 'Tu tarjeta no tiene fondos suficientes.',
  'expired_card' = 'La tarjeta ha caducado.',
  'incorrect_cvc' = 'El código de seguridad de tu tarjeta es incorrecto.',
  'processing_error' = 'Ha ocurrido un error durante el procesamiento de la tarjeta. Vuelve a intentarlo en unos minutos.',
  'invalid_request_error' = 'Hubo un error procesando tu donación, por favor confirma los datos de tu tarjeta y vuelve a intentarlo más tarde.',
  'payment_method' = 'Tu tarjeta ha sido rechazada, por favor confirma los datos de tu tarjeta y vuelve a intentarlo más tarde.',
  'payment_intent_unexpected_state' = 'No pudimos procesar este pago. Es posible que tu sesión de compra haya expirado. Por favor, vuelve a la app para generar una nueva transacción.',
  'payment_session_expired' = 'This session already expired. Please generate a new session from the app by clicking on Checkout.',
  'payment_session_finished' = 'This session has already been completed and paid for. Please generate a new session from the app by clicking on Checkout'
}

export interface PaymentParams {
  [key: string]: string;
  summary: string;
  user_token: string;
  session_id: string;
  payment_status: string
  token: string;
  sso_type: 'standalone' | 'sso';
}

export interface InitPaymentPayload {
  amount: number;
  idOrganization: number;
  session_id: string;
  current_ticket: CurrentShoppingCart;
  timezone: string;
  idGroupEvent: number;
  idUser?: number;
  needs_approval?: boolean;
  user_token?: string;
}

@Component({
  selector: 'app-event-checkout',
  templateUrl: './event-checkout.page.html',
  styleUrls: ['./event-checkout.page.scss'],
})
export class EventCheckoutPage implements OnInit {

  @Input() idOrganization: number;
  @Input() idEvent: number;
  @Input() event: any;
  @Input() session_id!: string;

  elements!: StripeElements;
  payment!: StripePaymentElement;
  stripe!: Stripe;

  is_local_path: boolean = false;
  organization: any;
  checkout_process: 'init' | 'login' = 'init'

  form: FormGroup = this.form_builder.group({
    hide_contact_info: new FormControl(false),
    contact_info: new FormGroup({
      first_name: new FormControl('', [Validators.required]),
      last_name: new FormControl('', [Validators.required]),
      email: new FormControl('', [Validators.required]),
      confirm_email: new FormControl('', [Validators.required]),
    }, {
      validators: sameValueValidator('email', 'confirm_email')
    }),
    payment_info: new FormGroup({
      payment_method: new FormControl('', [Validators.required]),
      client_secret: new FormControl('', [Validators.required]),
      payment_method_id: new FormControl('', [Validators.required]),
      hide_radio_options: new FormControl(false)
    })
  });

  payment_params: Partial<PaymentParams> = {};
  payment_intent!: PaymentIntent;
  customer: any;

  loaders: {
    payment_methods: boolean;
    cancel_button: boolean;
    processing: boolean;
  } = {
      payment_methods: true,
      cancel_button: false,
      processing: false
    }
  was_checkout: boolean = false;

  constructor(
    private activated_route: ActivatedRoute,
    public shopping_cart: CartService,
    private organization_service: OrganizationService,
    private event_service: EventService,
    private utility_service: UtilityService,
    private form_builder: FormBuilder,
    private user_service: UserService,
    private router: Router,
    private modal_ctrl: ModalController,
    private location: Location,
    private nav_ctrl: NavController,
    private app_settings_service: AppSettingsService
  ) {
    this.idOrganization = this.activated_route.snapshot.params['idOrganization'];
    this.idEvent = this.activated_route.snapshot.params['idEvent'];
    this.session_id = this.activated_route.snapshot.queryParams['session_id'];

    const query_params = this.activated_route.snapshot.queryParams;

    Object.keys(query_params).forEach((key: keyof PaymentParams) => {
      this.payment_params[key] = query_params[key] as string;
    })
    if (!this.payment_params.sso_type) {
      this.payment_params.sso_type = 'sso';
    }
    if (!this.payment_params.user_token) {
      this.loaders.payment_methods = false;
    }
    const user = this.app_settings_service.getUser();
    if (user && !this.payment_params.user_token) {
      this.payment_params.user_token = user.sso_login_code;
    }
    if ((this.payment_params.summary && this.payment_params.session_id) || this.payment_params.user_token) {
      this.setNextStep();
    }
    if (this.payment_params.payment_status) {
      if (this.payment_params.payment_status === 'success') {
        this.utility_service.toast(`Great news! Your payment has been successfully processed and confirmed. Thank you for your payment!`, 'bottom', 3000);
        this.nav_ctrl.navigateForward(`/${this.idOrganization}/events/detail/${this.idEvent}/summary/${this.payment_params.token}`);
        this.shopping_cart.cleanCart();
      }
    }
  }
  async setNextStep() {
    let user_data;
    if (this.payment_params.user_token) {
      // login with token
      user_data = await this.loginWithToken();
      if (user_data && (this.payment_params.summary && this.payment_params.session_id)) {
        this.linkPayment(user_data);
      }
    } else {
      this.loaders.payment_methods = false;
    }
    if (this.payment_params.summary) {
      const payload = {
        idOrganization: this.idOrganization,
        session_id: this.session_id,
        idGroupEvent: this.idEvent,
        summary: this.payment_params.summary
      }
      const response: any = await this.shopping_cart.retrievePayment(payload).catch(error => {
        console.error(error);
        this.utility_service.toast(error.error.message, 'bottom', 3000, 'error-toast');
        setTimeout(() => {
          window.close();
        }, 4000);
        // return to app.
        return;
      });
      if (response) {
        this.shopping_cart.current_ticket = response.ticket_info;
        this.checkout_process = 'login';
        this.payment_intent = response.payment_intent;
        if (!this.payment_params.user_token) {
          if (this.shopping_cart.current_ticket.total > 0) {
            setTimeout(() => {
              this.payment_info_form.get('payment_method')?.setValue('card');
              this.setControlsForPaymentMethod();
            }, 800);
          }
        } else {
          if (!user_data) {
            setTimeout(() => {
              this.payment_info_form.get('payment_method')?.setValue('card');
              this.setControlsForPaymentMethod();
            }, 800);
          }
        }
      }
    }
  }
  async loginWithToken() {
    if (this.payment_params.user_token) {
      this.loaders.processing = true;
      const response: any = await this.user_service.loginWithToken(this.payment_params.user_token, this.payment_params.sso_type).catch(error => {
        console.error(error);
        return;
      });
      if (response) {
        const user_data = response;
        this.setUserData(user_data);
        this.loaders.processing = false;
        return user_data;
      } else {
        this.loaders.processing = false;
      }
    }
  }

  setUserData(user_data: any) {
    this.form.get('contact_info')?.get('first_name')?.setValue(user_data.name);
    this.form.get('contact_info')?.get('last_name')?.setValue(user_data.lastName);
    this.form.get('contact_info')?.get('email')?.setValue(user_data.email);
    this.form.get('contact_info')?.get('confirm_email')?.setValue(user_data.email);
    this.contact_info_form.addControl('idUser', new FormControl(user_data.idUser));
    this.form.get('hide_contact_info')?.setValue(true);
  }

  get picture_banner() {
    if (this.event) {
      if (this.event.file_info) {
        if (this.event.file_info.src_path) {
          if (
            this.event.file_info.src_path.startsWith('blob') ||
            this.event.file_info.src_path.startsWith('capacitor') ||
            this.event.file_info.src_path.startsWith('http')
          ) {
            this.is_local_path = true;
          }
          return this.event.file_info.src_path;
        }
      }
    }
    if (this.organization) {
      if (this.organization.banner) {
        this.is_local_path = false;
        return this.organization.banner;
      }
    }
  }

  get available_localities(): LocalityItem[] {
    if (this.event?.register?.has_localities) {
      return this.event?.localities;
    } else {
      const item: LocalityItem = {
        id: this.event?.idGroupEvent,
        cost: this.event?.ticket_cost,
        quantity: 0,
        name: this.event?.name,
        description: this.event?.description,
        available_spaces: [
          {
            id: 1,
            quantity: 1
          },
          {
            id: 2,
            quantity: 3
          },
          {
            id: 4,
            quantity: 4
          },
          {
            id: 5,
            quantity: 5
          },
        ]
      }
      return [item];
    }
  }

  get contact_info_form(): FormGroup {
    return this.form.get('contact_info') as FormGroup;
  }

  get payment_info_form(): FormGroup {
    return this.form.get('payment_info') as FormGroup;
  }

  get has_email_error(): boolean {
    const contact_info_group: FormGroup = this.form.get('contact_info') as FormGroup;
    const email_control = contact_info_group.get('email');
    const confirm_email_control = contact_info_group.get('confirm_email');
    if (email_control?.valid && confirm_email_control?.valid) {
      return contact_info_group.getError('sameValue');
    }
    return false;
  }

  ngOnInit() {
    this.init();
  }

  async init() {
    await this.getDetail();
    await this.getOrganization();
    if (this.organization.publickey || this.event.register?.ticket_cost === 0) {
      setTimeout(async () => {
        await this.initStripe();
      }, 500);
    } else {
      this.utility_service.toast(`This organization hasn't set stripe settings.`, 'bottom', 3000, 'error-toast');
      this.nav_ctrl.navigateBack(`/${this.idOrganization}/events/detail/${this.idEvent}`);
    }
  }

  async initStripe() {
    this.stripe = await loadStripe(this.organization.publickey) as any;
  }

  async getOrganization() {
    const response = await this.organization_service.getOrganization(this.idOrganization, { include_stripe: true })
      .catch(error => {
        console.error(error);
        return;
      });
    if (response) {
      this.organization = response.organization;
    }
  }

  async getDetail() {
    const response: any = await this.event_service.getEventDetail(this.idEvent);
    if (response) {
      this.event = response;
    }
  }

  async checkout() {
    this.loaders.processing = true;
    if (this.shopping_cart.current_ticket.tickets.length === 0) {
      await this.utility_service.toast(`You need to add at least one ticket to continue.`, 'bottom', 3000);
      this.loaders.processing = false;
      return;
    }
    if (this.checkout_process === 'init') {
      if (this.event.register?.need_approval) {
        const buttons: ToastButton[] = [
          {
            text: 'Yes',
            role: 'info',
            handler: () => {
            },
          }
        ];
        const toast = await this.utility_service.toast(`Looks like you need approval to join this event! Want to send a request?`, 'bottom', 6000, 'toast-custom', true, buttons);
        const { data, role } = await toast.onWillDismiss();
        if (role === 'timeout' || role === 'info') {
          this.loaders.processing = false;
          if (role === 'info') {
            if (!this.payment_params.user_token) {
              const user = this.app_settings_service.getUser();
              let login_response: { data: any; role: string | undefined };
              if (user) {
                login_response = {
                  role: 'confirm',
                  data: user
                }
              } else {
                login_response = await this.makeLogin();
              }
              if (login_response.role === 'confirm') {
                this.loaders.processing = true;
                this.payment_params.user_token = login_response.data.sso_login_code;
                this.setUserData(login_response.data);
                this.requestPayment(true);
              }
            } else {
              this.loaders.processing = true;
              this.requestPayment(true);
            }
          }
        }
      } else {
        this.requestPayment();
      }
    } else if (this.checkout_process === 'login') {
      // // {
      // //   payment_method: selected_card.id
      // // }
      this.loaders.processing = true;
      if (!this.contact_info_form.valid) {
        this.contact_info_form.markAllAsTouched();
        this.utility_service.toast(`Please fill the contact info form.`, 'bottom', 3000, 'error-toast');
        this.loaders.processing = false;
        return;
      }
      const payment_info = this.payment_info_form.value;

      if (payment_info.payment_method === 'card' && this.shopping_cart.current_ticket.total > 0) {
        const data: CreatePaymentMethodFromElement = {
          element: this.payment
        }
        const { error: submitError } = await this.elements.submit();
        if (submitError) {
          this.loaders.processing = false;
          // handleError(submitError);
          return;
        }
        const payment_method = await this.stripe.createPaymentMethod(data);
        this.payment_info_form.get('payment_method_id')?.setValue(payment_method.paymentMethod?.id);
      }
      if (this.payment_info_form.get('payment_method_id')?.value || this.shopping_cart.current_ticket.total === 0) {
        const payload_confirm = {
          session_id: this.session_id,
          payment_id: this.payment_intent?.id,
          payment_method_id: this.payment_info_form.get('payment_method_id')?.value || null,
          idOrganization: this.idOrganization,
          idGroupEvent: this.idEvent,
          donation_type: 98, //means ticket category tickets
          id: undefined,
          summary: this.payment_params.summary,
          contact_info: this.contact_info_form.value
        }
        // customer_id: this.customer.id,
        const register_response: any = await this.shopping_cart.checkout(payload_confirm)
          .catch(error => {
            console.error(error);
            let message: string;
            if (error.error?.message) {
              message = StripeErrors[error.error?.message as keyof typeof StripeErrors];
              this.utility_service.toast(message, 'bottom', 3000, 'error-toast');
              if (error.error?.message === 'payment_session_expired' || error.error?.message === 'payment_session_finished') {
                setTimeout(() => {
                  window.close();
                }, 4000);
              }
            } else {
              this.utility_service.toast('Something went wrong. Try again in a few minutes.', 'bottom', 3000, 'error-toast');
            }
            return;
          });
        if (register_response) {
          let url = `${environment.redirect_url}/${this.idOrganization}/events/detail/${this.idEvent}/summary/${register_response.invoice_id}?payment_status=success`;
          if (this.payment_params.user_token) {
            url += `&user_token=${this.payment_params.user_token}`
          }
          window.location.href = url;
          window.open(url, '_system');

          setTimeout(() => {
            window.close();
          }, 3000);
          // // Browser.open({
          // //   url
          // // }).then(() => {
          // //   window.close();
          // // })
        }
      } else {
        this.utility_service.toast('Please select a payment method.', 'bottom', 3000, 'error-toast');
        this.loaders.processing = false;
      }
    }
  }
  async requestPayment(needs_approval?: boolean) {
    // if (!this.session_id) {
    // }
    this.session_id = uuidv4();
    const current_ticket = this.shopping_cart.current_ticket;
    const payload: InitPaymentPayload = {
      amount: this.shopping_cart.current_ticket.total * 100,
      idOrganization: this.idOrganization,
      session_id: this.session_id,
      current_ticket: this.shopping_cart.current_ticket,
      timezone: moment.tz.guess(),
      idGroupEvent: this.idEvent,
    }
    if (needs_approval) {
      payload.idUser = this.contact_info_form.get('idUser')?.value;
      payload.needs_approval = true;
      payload.user_token = this.payment_params.user_token;
      this.payment_params.sso_type = 'standalone';
    } else {
      delete payload.idUser;
      delete payload.needs_approval;
      delete payload.user_token;
      this.payment_params.sso_type = 'sso';
    }
    const init_payment: any = await this.shopping_cart.initPayment(payload)
      .catch(error => {
        console.error(error);
        if (error.error.status_code === 422) {
          this.utility_service.toast(error.error.message, 'bottom', 4000, 'error-toast');
        } else if (error.error.status_code === 409) {
          this.utility_service.toast(error.error.message, 'bottom', 5500, 'toast-custom');
        }
        this.loaders.processing = false;
        return;
      });
    if (init_payment) {
      this.payment_params.session_id = payload.session_id;
      this.payment_params.summary = init_payment.summary;
      // this.payment_params.user_token = '1f41419d-600d-40b4-92c3-b6fcb90764ec';
      const params = new URLSearchParams();
      for (const key in this.payment_params) {
        const key_obj: keyof PaymentParams = key as keyof PaymentParams;
        if (this.payment_params.hasOwnProperty(key_obj) && this.payment_params[key_obj] !== undefined) {
          params.append(key, this.payment_params[key_obj] as string);
        }
      }

      const base_url = `${environment.site_url}/${this.idOrganization}/events/detail/${this.idEvent}/checkout`
      const url = `${base_url}${params.size > 0 ? '?' + params.toString() : ''}`
      if (needs_approval) {
        this.was_checkout = true;
        this.utility_service.toast(`We've got your request to join this event! 😊 Just hang tight while we process your request. We'll get back to you shortly!`,
          'bottom',
          4500,
          'toast-custom');
        this.nav_ctrl.navigateBack(`/${this.idOrganization}/events/detail/${this.idEvent}`);
      } else {
        try {
          window.location.href = url;
          window.open(url, '_system');
        } catch (e) {
          openURL(url, null, 'forward');
        }
      }
      this.loaders.processing = false;
    } else {
      this.loaders.processing = false;
    }
  }

  async initStripePaymentElement() {
    const appearance: Appearance = {};
    const options: StripePaymentElementOptions = {
      layout: {
        type: 'accordion',
        defaultCollapsed: false,
        radios: true,
        spacedAccordionItems: false
      },
      fields: {
        billingDetails: {
          name: 'auto',
          email: 'auto'
        }
      },
      applePay: {},
    };
    // clientSecret: response.client_secret,
    const options_elements: StripeElementsOptionsMode = {
      mode: 'payment',
      appearance: appearance,
      amount: this.shopping_cart.current_ticket.total * 100,
      currency: 'usd',
      paymentMethodCreation: 'manual'
    }
    this.payment_info_form.get('client_secret')?.setValue(this.payment_intent.client_secret);
    this.elements = this.stripe.elements(options_elements);
    this.payment = this.elements.create('payment', options);
    this.payment.mount('#payment-element');
    this.payment.on('ready', (event: any) => {
      if (!this.customer) {
        this.loaders.cancel_button = false;
      } else {
        if (this.customer?.payment_methods.length === 0) {
          this.loaders.cancel_button = false;
        } else {
          this.loaders.cancel_button = true;
        }
      }
    })
    this.payment.on('change', (event: StripePaymentElementChangeEvent) => {
      if (event.complete) {
        // this.card_exp.focus();
      }
    });
  }

  addItemToTicket(locality: LocalityItem) {
    this.shopping_cart.addItem(locality);
  }

  localityInCart(locality: LocalityItem) {
    const item = this.shopping_cart.findItem(locality);
    return item ? item.quantity : 0;
  }

  async removeItemFromTicket(locality: LocalityItem, full_delete: boolean = false) {
    if (full_delete && locality.quantity > 1) {
      const response = await this.utility_service.confirm({
        header: 'Are you sure?',
        message: 'Please confirm you want to remove all these places.'
      },
        'No',
        'Delete it');

      if (response) {
        this.shopping_cart.removeItem(locality, full_delete);
      }
    } else {
      this.shopping_cart.removeItem(locality, full_delete);
    }
  }

  async setControlsForPaymentMethod() {
    const payment_method: 'card' | 'apple_pay' = this.payment_info_form.value.payment_method;
    if (payment_method === 'card') {
      await this.initStripePaymentElement();
      this.payment_info_form.get('hide_radio_options')?.setValue(true);
      this.payment_info_form.get('payment_method_id')?.setValue('');
    } else {
      this.payment_info_form.get('payment_method_id')?.setValue(payment_method);
    }
  }

  async resetPaymentMethods() {
    this.payment_info_form.get('hide_radio_options')?.setValue(false);
    this.payment_info_form.get('payment_method')?.setValue('');
    if (this.payment) {
      this.payment.unmount();
      this.payment.off('change')
      this.payment.destroy();
    }
    this.loaders.cancel_button = false;
  }

  async requestToLogin() {
    const want_login = await this.makeLogin();
    if (want_login.role === 'confirm') {
      this.loaders.payment_methods = true;
      this.payment_params.user_token = want_login.data.sso_login_code;
      this.setUserData(want_login.data);
      this.resetPaymentMethods();
      this.linkPayment(want_login.data);
    }
  }

  async linkPayment(user_data: any) {
    const link_payload = {
      email: user_data.email,
      idOrganization: this.idOrganization,
      idGroupEvent: this.idEvent,
      session_id: this.session_id,
      contact_info: this.contact_info_form.value
    }

    const response_link: any = await this.shopping_cart.linkPaymentToCustomer(link_payload);
    this.customer = response_link.customer;
    this.loaders.payment_methods = false;
    if (this.customer.payment_methods?.length === 0) {
      if (this.shopping_cart.current_ticket.total > 0) {
        this.payment_info_form.get('payment_method')?.setValue('card');
        await this.setControlsForPaymentMethod();
      }
    }
  }

  async makeLogin(link_after_payment?: boolean) {
    const modal = await this.modal_ctrl.create({
      component: SimpleLoginComponent,
      componentProps: {
        generate_sso_login: true,
        idOrganization: this.idOrganization
      }
    });
    modal.present();

    const { data, role } = await modal.onWillDismiss();
    return { data, role };
  }

  getCCClass(brand: string) {
    return `/assets/svgs/${brand}.svg`
    // const inline_brands = ['visa', 'mastercard', 'jcb', 'discover', 'amex']
    // if (inline_brands.includes(brand)) {
    //   return `fa-cc-${brand}`
    // } else if (brand === 'diners') {
    //   return 'fa-cc-diners-club'
    // } else {
    //   return 'fas fa-credit-card'
    // }
  }

  fixMonth(month: number) {
    if (month < 10) {
      return `0${month}`
    } else {
      return month
    }
  }

  async confirmLeave(currentRoute: any, currentState: any, nextState: RouterStateSnapshot) {
    if (this.shopping_cart.has_items && !this.was_checkout) {
      if (nextState) {
        if (nextState.url === `/${this.idOrganization}/events/detail/${this.idEvent}`) {
          const response = await this.utility_service.confirm({
            header: 'You have items on your cart',
            message: 'Are you sure you want to continue? You will lose all the tickets in your cart'
          },
            'No',
            'Go back');
          if (response) {
            this.shopping_cart.cleanCart();
          }
          return response;
        } else {
          return true;
        }
      } else {
        return true;
      }
    } else {
      if (this.was_checkout) {
        this.was_checkout = false;
        this.shopping_cart.cleanCart();
      }
      return true;
    }
  }

  recalculateTotal() {
    this.shopping_cart.recalculateTotal();
  }

}
