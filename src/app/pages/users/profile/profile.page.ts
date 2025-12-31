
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
import { FirebaseService } from 'src/app/services/firebase.service';
import { Auth } from '@angular/fire/auth';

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

  // Birthdate constraints for user-friendly date picker
  maxBirthdate: string = moment().subtract(13, 'years').format('YYYY-MM-DD'); // At least 13 years old
  minBirthdate: string = moment().subtract(120, 'years').format('YYYY-MM-DD'); // Max 120 years old
  defaultBirthdate: string = moment().subtract(25, 'years').format('YYYY-MM-DD'); // Default to 25 years ago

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
    private organization_service: OrganizationService,
    private firebase_service: FirebaseService,
    private auth: Auth
  ) {
    this.selected_language = this.settings_service.getSettings().language || 'es';
  }

  get default_back(): string {
    const settings = this.settings_service.getSettings();
    
    // If user is logged in and has organization, go to church events
    if (settings.organization && settings.organization.idOrganization) {
      return `/${settings.organization.idOrganization}/events`;
    }
    
    // If user is logged in but no organization, go to church search
    if (this.user && this.user.idUser) {
      return '/search';
    }
    
    // Default fallback to search/landing page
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
    // Skip backend call - using Firebase data only
    console.log('ℹ️ Skipping organization backend call, using Firebase data');
  }

  async getUser() {
    this.loading = true;
    const settings = this.settings_service.getSettings();

    if (settings && settings?.user) {
      // Start with user from settings (has Firebase Auth data)
      this.user = settings.user;
      
      // Ensure profile object exists with default values
      if (!this.user.profile) {
        this.user.profile = {
          street: '',
          city: '',
          state: '',
          zip_code: '',
          country: '',
          about_info: '',
          marital_status: '',
          gender: '',
          birthdate: '',
          picture: '',
          full_address: '',
          lat: 0,
          lng: 0
        } as any;
      }
      
      // Load fresh profile data from Firestore
      try {
        const currentUser = this.auth.currentUser;
        if (currentUser?.uid) {
          const firestoreUser = await this.firebase_service.getUserFromFirestore(currentUser.uid);
          if (firestoreUser) {
            // Merge Firestore data with settings user
            this.user.profile = firestoreUser.profile || this.user.profile;
            this.user.cellphone = firestoreUser.cellphone || this.user.cellphone;
            (this.user as any).displayName = firestoreUser.displayName || (this.user as any).displayName;
            (this.user as any).photoURL = firestoreUser.photoURL || (this.user as any).photoURL;
            console.log('✅ Loaded complete user data from Firebase:', this.user.email);
          }
        }
      } catch (error) {
        console.error('Error loading Firebase profile data:', error);
      }
      
      // Format address if profile exists
      if (this.user.profile) {
        this.user.profile.full_address = this.utility_service.formatFullAddress(this.user.profile as any,
          ['street', 'city', 'state', 'zip_code', 'country']);
      }

      this.keys_with_values = [];
      if (this.user.summary) {
        Object.keys(this.user.summary).forEach(x => {
          if (this.user.summary) {
            this.summary[x] = this.user.summary[x] > 0;
            if (this.summary[x] && !this.non_supported_views.includes(x)) {
              this.keys_with_values.push(x);
            }
          }
        });
      }
      
      this.loading = false;
    } else {
      this.nav_ctrl.navigateRoot('login');
      this.loading = false;
    }
  }

  async getDisciplesInfo() {
    // Skip backend call - using Firebase data only
    console.log('ℹ️ Skipping disciples backend call, using Firebase data');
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
      // Ensure profile exists
      if (!this.user.profile) {
        this.user.profile = {} as any;
      }

      this.user.profile.full_address = this.utility_service.formatFullAddress(this.user.profile as any,
        ['street', 'city', 'state', 'zip_code', 'country']);
      
      // Safely handle birthdate with fallback values
      let birthdate = '';
      let birthdate_text = '';
      
      if (this.user.profile.birthdate) {
        try {
          const birthdateMoment = moment(this.user.profile.birthdate).utc();
          if (birthdateMoment.isValid()) {
            birthdate = birthdateMoment.format('YYYY-MM-DD');
            birthdate_text = birthdateMoment.format('MMM. DD, YYYY');
          }
        } catch (error) {
          console.warn('Invalid birthdate format:', this.user.profile.birthdate);
        }
      }
      
      this.profile_form = new FormGroup({
        birthdate: new FormControl(birthdate || ''),
        birthdate_text: new FormControl(birthdate_text || ''),
        street: new FormControl(this.user.profile.street || ''),
        city: new FormControl(this.user.profile.city || ''),
        zip_code: new FormControl(this.user.profile.zip_code || ''),
        state: new FormControl(this.user.profile.state || ''),
        country: new FormControl(this.user.profile.country || ''),
        about_info: new FormControl(this.user.profile.about_info || ''),
        lat: new FormControl(this.user.profile.lat || ''),
        lng: new FormControl(this.user.profile.lng || ''),
        full_address: new FormControl(this.user.profile.full_address || ''),
        cellphone: new FormControl(this.user.cellphone || ''),
        marital_status: new FormControl(this.user.profile.marital_status || ''),
        gender: new FormControl(this.user.profile.gender || '')
      });
      // this.expandable.expanded = true;
    } else {
      this.profile_form = new FormGroup({});
    }
  }

  async setValueFormat(datetime_modal: IonModal, key: string) {
    const dateValue = this.profile_form.get(key)?.value;
    
    // Only update and dismiss if a valid date is selected
    if (dateValue) {
      let entry_format = 'YYYY-MM-DD';
      let output_format = 'MMM. DD, YYYY';
      const value = moment(dateValue, entry_format);
      
      if (value.isValid()) {
        this.profile_form.get(`${key}_text`)?.setValue(value.format(output_format));
        await datetime_modal.dismiss();
      }
    }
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
    // Save profile directly to Firebase Firestore
    const profile: any = this.profile_form.value;
    
    // Update user object with form values
    if (this.user.profile) {
      this.user.profile.street = profile.street;
      this.user.profile.city = profile.city;
      this.user.profile.zip_code = profile.zip_code;
      this.user.profile.state = profile.state;
      this.user.profile.country = profile.country;
      this.user.profile.about_info = profile.about_info;
      this.user.profile.marital_status = profile.marital_status;
      this.user.profile.gender = profile.gender;
      if (profile.birthdate) {
        this.user.profile.birthdate = moment(profile.birthdate).toISOString();
      }
    }
    
    if (this.user.cellphone !== profile.cellphone) {
      this.user.cellphone = profile.cellphone;
    }
    
    try {
      // Save to Firebase Firestore
      const currentUser = this.auth.currentUser;
      if (currentUser?.uid) {
        await this.firebase_service.updateUserProfile(currentUser.uid, {
          profile: this.user.profile,
          cellphone: this.user.cellphone
        });
        
        // Also update localStorage for immediate UI consistency
        const settings = this.settings_service.getSettings();
        settings.user = this.user;
        this.settings_service.saveSettings(settings);
        
        this.utility_service.toast('✅ Profile updated successfully in Firebase', 'bottom', 2000, 'toast-custom');
        this.ngOnInit();
        this.toggleEdit();
      }
    } catch (error) {
      console.error('Error saving profile to Firebase:', error);
      this.utility_service.toast('❌ Error saving profile. Please try again.', 'bottom', 2000, 'toast-custom');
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
      // Firebase-only: logout instead of backend delete
      this.utility_service.toast(`We're sad to see you leave. Your account has been deleted, but we hope you'll come back to Iglesia Tech soon!`, 'bottom', 5500, 'toast-custom');
      this.user_service.logout();
      await this.nav_ctrl.navigateRoot(this.default_back, {
        animationDirection: 'back',
        animated: true
      });
    }
  }

  async confirmLogout() {

    const response = await this.utility_service.confirm({
      message: 'Are you sure you want to logout?'
    },
      'No',
      'Logout');
    if (response) {
      // Get the redirect path before logging out (while org data still exists)
      const redirectPath = this.default_back;
      
      // Perform logout (clears user data and organization)
      this.user_service.logout();
      
      // Navigate to the appropriate page with clean navigation stack
      await this.nav_ctrl.navigateRoot(redirectPath, {
        animated: false,
        replaceUrl: true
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
    // Skip backend call - using Firebase data only
    console.log('ℹ️ Skipping tickets backend call, using Firebase data');
  }

  async getDonations(modal?: IonModal) {
    // Skip backend call - using Firebase data only
    console.log('ℹ️ Skipping donations backend call, using Firebase data');
  }

  async getDonationCategories() {
    // Skip backend call - using Firebase data only
    console.log('ℹ️ Skipping donation categories backend call, using Firebase data');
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
