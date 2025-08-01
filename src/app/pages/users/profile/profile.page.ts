
import { LoadingController, PopoverController, NavController, ModalController, IonModal } from '@ionic/angular';
import { FormGroup, FormControl, Validators, FormBuilder } from '@angular/forms';
import { Component, OnInit } from '@angular/core';
import { environment } from 'src/environments/environment';
import { UserService } from 'src/app/services/user.service';
import { AppSettingsService } from 'src/app/services/app-settings.service';
import { UtilityService } from 'src/app/services/utility.service';
import { AddressModel } from 'src/app/models/address.model';
import { CrudOptionsComponent } from 'src/app/components/crud-options/crud-options.component';
import * as moment from 'moment-timezone';
import { MaskitoElementPredicate, MaskitoOptions } from '@maskito/core';
import { MomentDatePipe } from 'src/app/pipes/moment-date.pipe';
import { User } from 'src/app/models/user.model';
import { OrganizationService } from 'src/app/services/organization.service';

export interface ButtonInterface {
  text: string;
  value: string;
  items: any[];
  name_key: string;
}
@Component({
  selector: 'app-profile',
  templateUrl: './profile.page.html',
  styleUrls: ['./profile.page.scss'],
})
export class ProfilePage implements OnInit {

  user!: User;
  selected_language: string = 'es';
  toggle_edit: boolean = false;
  loading: boolean = true;
  profile_form: FormGroup = new FormGroup({});

  view_form: FormGroup = new FormGroup({
    value: new FormControl('my_info', [Validators.required]),
    tickets_view: new FormControl('incoming'),
    donation_filter_form: this.form_builder.group({
      from: new FormControl(moment().startOf('month').format('YYYY-MM-DD')),
      from_text: new FormControl(moment().startOf('month').format('MMM. DD, YYYY')),
      to: new FormControl(moment().endOf('month').format('YYYY-MM-DD')),
      to_text: new FormControl(moment().endOf('month').format('MMM. DD, YYYY')),
      category: new FormControl(''),
      category_text: new FormControl(''),
      search: new FormControl()
    })
  });

  general_template_items = [
    'processes',
    'categories',
    'levels',
    'groups',
    'disciples'
  ]

  non_supported_views: string[] = [
  ]
  // 'categories',
  // 'directories',
  // 'levels',
  // 'donations',
  // 'groups',
  // 'events',

  donation_categories: any[] = [];

  summary: {
    categories: boolean;
    processes: boolean;
    directories: boolean;
    levels: boolean;
    donations: boolean;
    groups: boolean;
    events: boolean;
    tickets: boolean;
    commitments: boolean;
    disciples: boolean;
    [key: string]: any;
  } = {
      categories: false,
      processes: false,
      directories: false,
      levels: false,
      donations: false,
      groups: false,
      events: false,
      tickets: false,
      commitments: false,
      disciples: false
    };

  loaders: {
    categories: boolean;
    processes: boolean;
    directories: boolean;
    levels: boolean;
    donations: boolean;
    groups: boolean;
    events: boolean;
    tickets: boolean;
    [key: string]: any;
  } = {
      categories: false,
      processes: false,
      directories: false,
      levels: false,
      donations: false,
      groups: false,
      events: false,
      tickets: false,
    }

  buttons: ButtonInterface[] = [
    { text: 'Categories', value: 'categories', items: [], name_key: 'descripcion' },
    { text: 'Processes', value: 'processes', items: [], name_key: 'name' },
    { text: 'Directories', value: 'directories', items: [], name_key: 'descripcion' },
    { text: 'Levels', value: 'levels', items: [], name_key: 'descripcion' },
    { text: 'Donations', value: 'donations', items: [], name_key: 'descripcion' },
    { text: 'Groups', value: 'groups', items: [], name_key: 'title' },
    { text: 'Events', value: 'events', items: [], name_key: 'descripcion' },
    { text: 'Commitments', value: 'commitments', items: [], name_key: 'descripcion' },
    { text: 'Disciples', value: 'disciples', items: [], name_key: 'full_name' },
    { text: 'My tickets', value: 'tickets', items: [], name_key: 'descripcion' }
  ]
  keys_with_values: string[] = [];

  full_form: FormGroup = this.form_builder.group({
    get_started_form: this.form_builder.group({
      value_to_verify: ['', [Validators.required]],
      login_type: ''
    })
  })

  login_form: FormGroup = this.form_builder.group({
    usuario: new FormControl('', [Validators.required]),
    password: new FormControl('', [Validators.required])
  });
  idOrganization!: number;
  isModalOpen: boolean = false;
  is_search_modal_open: boolean = false;
  organization: any;

  constructor(
    private settings_service: AppSettingsService,
    private user_service: UserService,
    private loading_ctrl: LoadingController,
    private popover_ctrl: PopoverController,
    private nav_ctrl: NavController,
    private modal_ctrl: ModalController,
    private utility_service: UtilityService,
    private form_builder: FormBuilder,
    private moment_date_pipe: MomentDatePipe,
    private organization_service: OrganizationService
  ) {
    this.selected_language = this.settings_service.getSettings().language || 'es';
  }

  get default_back(): string {
    const settings = this.settings_service.getSettings();
    if (settings.organization) {
      return `/${settings.organization.idOrganization}/events`;
    }
    return '/search';
  }

  get filtered_buttons(): ButtonInterface[] {
    return this.buttons.filter(x => this.keys_with_values.includes(x.value));
  }

  get selected_button(): ButtonInterface | undefined {
    const selected_item = this.view_form.get('value')?.value;
    return this.buttons.find(x => x.value === selected_item);
  }

  get selected_item() {
    const selected_item = this.view_form.get('value')?.value;
    if (selected_item === 'my_info') {
      return 'My info';
    }
    return this.buttons.find(x => x.value === selected_item)?.text;
  }

  get user_birthdate() {
    if (this.user) {
      return this.moment_date_pipe.transform(this.user.profile?.birthdate, 'MMM. DD, YYYY', '', true);
    }
    return '';
  }

  get is_general_template() {
    return this.general_template_items.includes(this.view_form.get('value')?.value);
  }

  get marital_status() {
    const married_status = ['casado', 'casada']
    if (this.user) {
      return married_status.includes(this.user.profile?.marital_status.toLowerCase()) ? 'Married' : 'Single';
    }
    return '';
  }
  get gender() {
    const gender_status = ['masculino']
    if (this.user) {
      return gender_status.includes(this.user.profile?.gender.toLowerCase()) ? 'Male' : 'Female';
    }
    return '';
  }

  get donation_filter_form(): FormGroup {
    return this.view_form.get('donation_filter_form') as FormGroup;
  }

  readonly phoneMask: MaskitoOptions = {
    mask: ['(', /\d/, /\d/, /\d/, ')', ' ', /\d/, /\d/, /\d/, '-', /\d/, /\d/, /\d/, /\d/],
  };
  readonly maskPredicate: MaskitoElementPredicate = async (el) => (el as HTMLIonInputElement).getInputElement();

  ngOnInit() {
    const settings = this.settings_service.getSettings();
    let idOrganization: number | undefined = undefined;
    if (settings.organization) {
      idOrganization = settings.organization.idOrganization;
      if (idOrganization) {
        this.idOrganization = idOrganization;
      }
    }
    this.getUser();
    this.getOrganization();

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

  async getUser() {
    this.loading = true;
    const settings = this.settings_service.getSettings();

    if (settings && settings?.user) {
      this.user = settings.user;
      const response: any = await this.user_service.getUser(this.user.idUser, this.idOrganization);
      if (response) {
        this.user = response.user;
        this.user.profile.full_address = this.utility_service.formatFullAddress(this.user.profile as any,
          ['street', 'city', 'state', 'zip_code', 'country']);

        this.keys_with_values = [];
        Object.keys(this.user.summary).forEach(x => {
          if (this.user.summary) {
            this.summary[x] = this.user.summary[x] > 0;
            if (this.summary[x] && !this.non_supported_views.includes(x)) {
              this.keys_with_values.push(x);
            }
          }
        });
        if ((this.summary.categories || this.summary.processes || this.summary.levels) && this.idOrganization) {
          const response_categories: any = await this.user_service.getCategories({
            idUser: this.user.idUser,
            idOrganization: this.idOrganization
          }).catch(error => {
            console.error(error);
            return;
          })
          if (response_categories) {
            if (this.summary.processes) {
              console.log(response_categories);
              const process_button = this.buttons.find(x => x.value === 'processes');
              if (process_button) {
                process_button.items = response_categories.process;
              }
            }
            if (this.summary.categories) {
              const categories_button = this.buttons.find(x => x.value === 'categories');
              if (categories_button) {
                categories_button.items = response_categories.categoriasMiembros;
              }
            }
            if (this.summary.levels) {
              const levels_button = this.buttons.find(x => x.value === 'levels');
              if (levels_button) {
                levels_button.items = response_categories.niveles;
              }
            }
          }
        }
        if (this.summary.groups) {
          const response_groups: any = await this.user_service.getGroups({
            idUser: this.user.idUser,
            idOrganization: this.idOrganization
          }).catch(error => {
            console.error(error);
            return;
          })

          if (response_groups) {
            const groups_button = this.buttons.find(x => x.value === 'groups');
            if (groups_button) {

              groups_button.items = response_groups.groups.filter((x: any) => x.status);
              console.log(groups_button);
            }
          }
        }
        if (this.summary.donations) {
          this.getDonations();
          this.getDonationCategories();
        }
        if (this.summary.commitments) {
          const payload: {
            idOrganization: number;
            idUser: number;
          } = {
            idOrganization: this.idOrganization,
            idUser: this.user.idUser
          }
          const commitments_response: any = await this.user_service.getCommitments(payload)
            .catch(error => {
              console.error(error);
              return;
            })
          if (commitments_response) {
            const commitments = commitments_response.commitments;
            commitments.forEach((commitment: any) => {
              commitment.commitment_date = moment(commitment.commitment_date).utc().format('YYYY-MM-DD');
            });
            const commitments_button = this.buttons.find(x => x.value === 'commitments');
            if (commitments_button) {
              commitments_button.items = commitments;
            }
          }
        }
        if (this.summary.disciples) {
          console.log(this.summary);
          this.getDisciplesInfo();
        }
        if (this.summary.tickets && this.idOrganization) {
          this.getTickets();
        }
      } else {
        console.error(response);
      }
      this.loading = false;
    } else {
      this.nav_ctrl.navigateRoot('login');
      this.loading = false;
    }
  }
  async getDisciplesInfo() {
    const params: any = {
      idUser: this.user.idUser,
      idOrganization: this.idOrganization
    }
    const response: any = await this.user_service.getDiscipleInfo(params)
      .catch(error => {
        console.error(error);
        return;
      })
    if (response) {
      const disciple_user = response.discipler;
      if (disciple_user.id) {
        let params: {
          idOrganization: number;
          idUser: number;
          idDiscipler?: number
        } = {
          idOrganization: this.idOrganization,
          idUser: this.user.idUser,
          idDiscipler: disciple_user.id
        };
        const response: any = await this.user_service.getDisciples(params)
          .catch(error => {
            console.error(error);
            return;
          });
        if (response) {
          const disciples_button = this.buttons.find(x => x.value === 'disciples');
          if (disciples_button) {
            disciples_button.items = response.disciples
          }
        }
      }
    }
  }

  setProfilePicture() {
    if (this.user) {
      if (this.user.profile) {
        if (this.user.profile.picture) {
          return `${environment.base_url}${this.user.profile.picture}`;
        }
        return `assets/svgs/user-circle-o.svg`;
      }
      return `assets/svgs/user-circle-o.svg`;
    }
    return `assets/svgs/user-circle-o.svg`;
  }

  toggleEdit() {
    this.toggle_edit = !this.toggle_edit;
    if (this.toggle_edit) {
      this.user.profile.full_address = this.utility_service.formatFullAddress(this.user.profile as any,
        ['street', 'city', 'state', 'zip_code', 'country']);
      const birthdate_text = moment(this.user.profile.birthdate).utc().format('MMM. DD, YYYY');
      const birthdate = moment(this.user.profile.birthdate).utc().format('YYYY-MM-DD');
      this.profile_form = new FormGroup({
        birthdate: new FormControl(birthdate),
        birthdate_text: new FormControl(birthdate_text),
        street: new FormControl(this.user.profile.street),
        city: new FormControl(this.user.profile.city),
        zip_code: new FormControl(this.user.profile.zip_code),
        state: new FormControl(this.user.profile.state),
        country: new FormControl(this.user.profile.country),
        about_info: new FormControl(this.user.profile.about_info),
        lat: new FormControl(this.user.profile.lat),
        lng: new FormControl(this.user.profile.lng),
        full_address: new FormControl(this.user.profile.full_address),
        cellphone: new FormControl(this.user.cellphone),
        marital_status: new FormControl(this.user.profile.marital_status),
        gender: new FormControl(this.user.profile.gender)
      });
      // this.expandable.expanded = true;
    } else {
      this.profile_form = new FormGroup({});
    }
  }

  async setValueFormat(datetime_modal: IonModal, key: string) {
    let entry_format = 'YYYY-MM-DD';
    let output_format = 'MMM. DD, YYYY';
    const value = moment(this.profile_form.get(key)?.value, entry_format);
    this.profile_form.get(`${key}_text`)?.setValue(value.format(output_format));
    await datetime_modal.dismiss();
  }
  async setDateDonationFormat(datetime_modal: IonModal, key: string) {
    let entry_format = 'YYYY-MM-DD';
    let output_format = 'MMM. DD, YYYY';
    const value = moment(this.donation_filter_form.get(key)?.value, entry_format);
    this.donation_filter_form.get(`${key}_text`)?.setValue(value.format(output_format));
    await datetime_modal.dismiss();
  }

  getFullAddress(profile: any) {
    if (profile) {
      if (!profile.city
        && !profile.country
        && !profile.state
        && !profile.street
        && !profile.zip_code
      ) {
        return;
      } else {
        const street = profile.street ? profile.street : `<i>--Street--</i>`;
        const city = profile.city ? profile.city : `<i>--City--</i>`;
        // eslint-disable-next-line max-len
        const zip_code = profile.zip_code ? profile.zip_code : `<i>--Zip code--</i>`;
        const state_address = profile.state ? profile.state : `<i>--State--</i>`;
        const country = profile.country ? profile.country : `<i>--Country--</i>`;

        return `${street},<br>
        ${city}, ${zip_code}<br>
        ${state_address}, ${country}
        `;
      }
    }
    return '';
  }

  async saveProfile() {
    const profile: any = this.profile_form.value;
    profile.idUser = this.user.idUser;
    profile.v2 = true;
    const response = await this.user_service.updateProfile(profile)
      .catch(error => {
        console.error(error);
        if (error.error.status_code === 422) {
          this.utility_service.toast(`We update all your info except your phone because is already in use. If you think this is an error, please contact your administrator.`, 'bottom', 6500, 'toast-custom')
          this.ngOnInit();
          this.toggleEdit();
        }
        return;
      });
    if (response) {
      if (this.user.cellphone !== profile.cellphone) {
        const settings = this.settings_service.getSettings();
        this.user.cellphone = profile.cellphone;
        settings.user = this.user;
        this.settings_service.saveSettings(settings);
      }
      this.ngOnInit();
      this.toggleEdit();
    } else {
      console.error(response);
    }

  }

  assignAddress(address: any) {
    console.log(address);

    this.profile_form.patchValue(address);
    console.log(this.profile_form.value);

  }

  async showOptions(event: any) {
    const translated_text = {
      change_password: 'Change password',
      logout: 'Logout',
      close_text: 'Close',
      delete_my_info: 'Delete account'
    };
    const buttons = [
      {
        text: `Refresh`,
        class: 'fixed-bottom-line ion-text-wrap other-crud-options-button',
        color: 'primary',
        icon_name: 'refresh-outline',
        handler: () => {
          // Not implemented yet
          this.ngOnInit();
          this.popover_ctrl.dismiss();
        }
      }
    ];
    // if (this.idOrganization) {
    buttons.push(
      {
        text: `${translated_text.change_password}`,
        class: 'fixed-bottom-line ion-text-wrap other-crud-options-button',
        color: 'medium',
        icon_name: 'lock-closed-outline',
        handler: () => {
          // Not implemented yet
          // this.openModal(ResetPasswordStandaloneComponent);
          this.isModalOpen = true;
          this.full_form.get('get_started_form')?.get('login_type')?.setValue('email');
          this.full_form.get('get_started_form')?.get('value_to_verify')?.setValue(this.user.email);
          this.popover_ctrl.dismiss();
        }
      }
    )
    // }
    buttons.push(
      {
        text: `${translated_text.logout}`,
        class: 'fixed-bottom-line',
        color: 'danger',
        icon_name: 'log-out-outline',
        handler: () => {
          this.popover_ctrl.dismiss();
          this.confirmLogout();
        }
      },
      {
        text: `${translated_text.close_text}`,
        class: 'popover-close-button',
        color: 'gray',
        icon_name: 'close',
        handler: () => {
          this.popover_ctrl.dismiss();
        }
      },
      {
        text: `${translated_text.delete_my_info}`,
        class: 'fixed-bottom-line delete-my-account',
        color: 'light',
        icon_name: 'close-circle-outline',
        handler: () => {
          this.popover_ctrl.dismiss();
          this.confirmDelete();
        }
      }
    );

    const popover = await this.popover_ctrl.create({
      component: CrudOptionsComponent,
      componentProps: {
        header: 'My profile',
        buttons
      },
      cssClass: 'fixed-scroll-popover',
      event,
      // translucent: true
    });
    return await popover.present();

  }
  async confirmDelete() {
    const response = await this.utility_service.confirm({
      message: 'Are you sure you want to delete your user?'
    },
      'No',
      'Yes, delete my info');
    if (response) {
      const payload = {
        idUser: this.user.idUser
      }
      const response = await this.user_service.deleteInfoUser(payload).
        catch(error => {
          console.error(error);
          return;
        });
      if (response) {
        this.utility_service.toast(`We're sad to see you leave. Your account has been deleted, but we hope you'll come back to Iglesia Tech soon!`, 'bottom', 5500, 'toast-custom');
        this.user_service.logout();
        await this.nav_ctrl.navigateRoot(this.default_back, {
          animationDirection: 'back',
          animated: true
        });
      }
    }
  }

  async confirmLogout() {

    const response = await this.utility_service.confirm({
      message: 'Are you sure you want to logout?'
    },
      'No',
      'Logout');
    if (response) {
      this.user_service.logout();
      await this.nav_ctrl.navigateRoot(this.default_back, {
        animationDirection: 'back',
        animated: true
      });
    }
  }

  getUserStatus(event: string) {
    this.isModalOpen = false;
    console.log(this.full_form);
    this.full_form.get('get_started_form')?.reset();
    this.login_form.reset();
  }

  setOpen(isOpen: boolean) {
    this.isModalOpen = isOpen;
  }

  handleViewChange(event: any) {
    this.is_search_modal_open = false;
    const selected_item = this.view_form.get('value')?.value;;
    console.log(event);
    if (this.toggle_edit && selected_item !== 'my_info') {
      this.toggleEdit();
    }
  }

  handleTicketsViewChange() {
    this.getTickets();
  }

  async getTickets() {
    this.loaders.tickets = true;
    const tickets_button = this.buttons.find(x => x.value === 'tickets');
    if (tickets_button) {
      tickets_button.items = [{}, {}, {}, {}, {}];
    }

    const payload: {
      view_type?: string;
      idUser: number;
      idOrganization: number
    } = {
      idUser: this.user?.idUser,
      idOrganization: this.idOrganization
    }
    if (this.view_form.get('tickets_view')?.value) {
      payload.view_type = this.view_form.get('tickets_view')?.value;
    }
    const response: any = await this.user_service.getTickets(payload)
      .catch((error: any) => {
        console.error(error);
        return;
      });
    if (response) {
      const tickets_button = this.buttons.find(x => x.value === 'tickets');
      if (tickets_button) {
        tickets_button.items = response;
        console.log(tickets_button);
      }
    }
    this.loaders.tickets = false;
  }

  async getDonations(modal?: IonModal) {
    if (modal) {
      this.is_search_modal_open = false;
      // modal.dismiss();
    }
    console.log(this.donation_filter_form.value);
    const search_payload: Partial<{
      from: string;
      to: string;
      category: number;
      search: string;
      idUser: number;
      idOrganization: number;
      [key: string]: string | number
    }> = {};
    const payload = this.donation_filter_form.value;
    console.log(search_payload)
    search_payload.idUser = this.user?.idUser;
    search_payload.idOrganization = this.idOrganization;
    Object.keys(payload).forEach(x => {
      if (!x.includes('_text')) {
        if (payload[x]) {
          search_payload[x] = payload[x];
        }
      }
    });
    const data: any = await this.user_service.getDonations(search_payload)
    if (data) {

      const donations_button = this.buttons.find(x => x.value === 'donations');
      if (donations_button) {
        donations_button.items = data;
        // this.donations = data
        donations_button.items.forEach(iglesia => {
          iglesia.donations.forEach((element: any) => {
            element.covered_fee == 1 ? element.is_covered = 'Yes' : element.is_covered = 'No'
            element.is_manual == 1 ? element.manual = 'Manual' : element.manual = 'Standard'
            element.date = String(element.date).split('T')[0] + ' ' + String(element.date).split('T')[1].split('.')[0]
          })
          iglesia.donations.sort(function (a: any, b: any) {
            return (a.date > b.date) ? -1 : ((a.date < b.date) ? 1 : 0);
          });
        });
      }

    }
  }

  async getDonationCategories() {
    const params = {
      idOrganization: this.idOrganization,
      extended: true
    }
    const response: any = await this.organization_service.getDonationCategories(params)
      .catch(error => {
        console.error(error);
        return;
      })
    if (response) {
      this.donation_categories = response.categories;
    }
  }

  searchViewDismiss() {
    this.is_search_modal_open = false;
  }

  getCategoryName() {
    if (this.donation_filter_form.get('category')?.value) {
      const donation_category = this.donation_categories.find(x => x.idDonationCategory === Number(this.donation_filter_form.get('category')?.value))

      if (donation_category) {
        this.donation_filter_form.get('category_text')?.setValue(donation_category.name);
      }
    }
  }


}
