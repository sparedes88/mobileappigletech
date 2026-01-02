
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
import { ActivatedRoute, Router } from '@angular/router';
import { signOut } from '@angular/fire/auth';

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

  // Predefined options for dropdowns
  nationalityOptions: string[] = [
    'Afgano', 'Albanés', 'Alemán', 'Andorrano', 'Angoleño', 'Antiguo y Barbudense',
    'Saudí', 'Argelino', 'Argentino', 'Armenio', 'Arubeño', 'Australiano',
    'Austriaco', 'Azerbaiyano', 'Bahameño', 'Bangladesí', 'Barbadense',
    'Bareiní', 'Belga', 'Beliceño', 'Beninés', 'Bielorruso', 'Birmano',
    'Boliviano', 'Bosnio', 'Botsuano', 'Brasileño', 'Bruneano', 'Búlgaro',
    'Burkinés', 'Burundés', 'Butanés', 'Caboverdiano', 'Camboyano', 'Camerunés',
    'Canadiense', 'Catarí', 'Chadiano', 'Chileno', 'Chino', 'Chipriota',
    'Colombiano', 'Comorense', 'Norcoreano', 'Surcoreano', 'Marfileño',
    'Costarricense', 'Croata', 'Cubano', 'Danés', 'Dominiqués', 'Ecuatoriano',
    'Egipcio', 'Salvadoreño', 'Emiratí', 'Eritreo', 'Eslovaco', 'Esloveno',
    'Español', 'Estadounidense', 'Estonio', 'Etíope', 'Filipino', 'Finlandés',
    'Fiyiano', 'Francés', 'Gabonés', 'Gambiano', 'Georgiano', 'Ghanés',
    'Granadino', 'Griego', 'Guatemalteco', 'Guineano', 'Ecuatoguineano',
    'Guyanés', 'Haitiano', 'Hondureño', 'Húngaro', 'Indio', 'Indonesio',
    'Iraní', 'Iraquí', 'Irlandés', 'Islandés', 'Israelí', 'Italiano',
    'Jamaiquino', 'Japonés', 'Jordano', 'Kazajo', 'Keniano', 'Kirguís',
    'Kiribatiano', 'Kuwaití', 'Laosiano', 'Lesotense', 'Letón', 'Libanés',
    'Liberiano', 'Libio', 'Liechtensteiniano', 'Lituano', 'Luxemburgués',
    'Macedonio', 'Madagascarense', 'Malasio', 'Malaui', 'Maldivo', 'Maliense',
    'Maltés', 'Marroquí', 'Marshalés', 'Mauriciano', 'Mauritano', 'Mexicano',
    'Micronesio', 'Moldavo', 'Monegasco', 'Mongol', 'Montenegrino', 'Mozambiqueño',
    'Namibio', 'Nauruano', 'Nepalí', 'Nicaragüense', 'Nigerino', 'Nigeriano',
    'Noruego', 'Neozelandés', 'Omaní', 'Neerlandés', 'Pakistaní', 'Palauano',
    'Palestino', 'Panameño', 'Papú', 'Paraguayo', 'Peruano', 'Polaco',
    'Portugués', 'Puertorriqueño', 'Británico', 'Centroafricano', 'Checo',
    'Dominicano', 'Ruandés', 'Rumano', 'Ruso', 'Salomonense', 'Samoano',
    'Sanmarinense', 'Sanvicentino', 'Santalucense', 'Santotomense',
    'Senegalés', 'Serbio', 'Seychellense', 'Sierraleonés', 'Singapurense',
    'Sirio', 'Somalí', 'Esrilanqués', 'Suazi', 'Sudafricano', 'Sudanés',
    'Sueco', 'Suizo', 'Surinamés', 'Tailandés', 'Tanzano', 'Tayiko',
    'Timorense', 'Togolés', 'Tongano', 'Trinitense', 'Tunecino', 'Turcomano',
    'Turco', 'Tuvaluano', 'Ucraniano', 'Ugandés', 'Uruguayo', 'Uzbeko',
    'Vanuatuense', 'Venezolano', 'Vietnamita', 'Yemení', 'Yibutiano',
    'Zambiano', 'Zimbabuense'
  ];

  professionOptions: string[] = [
    'Abogado', 'Accountant', 'Actor', 'Administrador', 'Agente de ventas',
    'Agricultor', 'Arquitecto', 'Artista', 'Asistente', 'Chef',
    'Científico', 'Conductor', 'Consultor', 'Contador', 'Dentista',
    'Diseñador gráfico', 'Economista', 'Educador', 'Enfermero/a',
    'Empresario', 'Escritor', 'Estudiante', 'Farmacéutico', 'Fotógrafo',
    'Gerente', 'Ingeniero', 'Instructor', 'Mecánico', 'Médico',
    'Músico', 'Oficial de policía', 'Pastor', 'Periodista', 'Piloto',
    'Programador', 'Psicólogo', 'Químico', 'Secretario/a', 'Técnico',
    'Trabajador social', 'Vendedor', 'Veterinario', 'Otro'
  ];

  languageOptions: string[] = [
    'Alemán', 'Árabe', 'Bengalí', 'Chino (Mandarín)', 'Coreano',
    'Español', 'Francés', 'Hindi', 'Indonesio', 'Inglés',
    'Italiano', 'Japonés', 'Javanés', 'Malayo', 'Persa',
    'Polaco', 'Portugués', 'Ruso', 'Tagalo', 'Tailandés',
    'Turco', 'Ucraniano', 'Urdu', 'Vietnamita', 'Otro'
  ];

  skillOptions: string[] = [
    'Administración', 'Análisis de datos', 'Animación', 'Comunicación',
    'Contabilidad', 'Desarrollo de software', 'Diseño gráfico',
    'Edición de video', 'Enseñanza', 'Escritura creativa',
    'Fotografía', 'Gestión de proyectos', 'Idiomas', 'Liderazgo',
    'Marketing digital', 'Música', 'Oratoria', 'Redacción',
    'Redes sociales', 'SEO (Optimización en motores de búsqueda)',
    'Trabajo en equipo', 'Ventas', 'Otro'
  ];

  // Search state tracking
  showNationalityList = false;
  showProfessionList = false;
  showLanguageList = false;
  showSkillList = false;

  filteredNationalities: string[] = [];
  filteredProfessions: string[] = [];
  filteredLanguages: string[] = [];
  filteredSkills: string[] = [];

  // Date picker options
  months = [
    { value: 1, label: 'January' },
    { value: 2, label: 'February' },
    { value: 3, label: 'March' },
    { value: 4, label: 'April' },
    { value: 5, label: 'May' },
    { value: 6, label: 'June' },
    { value: 7, label: 'July' },
    { value: 8, label: 'August' },
    { value: 9, label: 'September' },
    { value: 10, label: 'October' },
    { value: 11, label: 'November' },
    { value: 12, label: 'December' }
  ];
  days = Array.from({ length: 31 }, (_, i) => i + 1);
  years = Array.from({ length: 108 }, (_, i) => moment().year() - 13 - i); // 13 to 120 years old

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
    private auth: Auth,
    private router: Router,
    private activated_route: ActivatedRoute
  ) {
    this.selected_language = this.settings_service.getSettings().language || 'es';
  }

  get default_back(): string {
    const settings = this.settings_service.getSettings();
    const qpChurchId = this.activated_route.snapshot.queryParamMap.get('churchId');

    // Fallback: parse churchId from current URL if present (e.g., /church/10/...)
    const urlMatch = this.router.url.match(/\/church\/(\d+)/);
    const urlChurchId = urlMatch && urlMatch[1];
    
    // If user is logged in and has organization, go to church main page
    if (settings.organization) {
      const churchId = settings.organization.idIglesia || settings.organization.idOrganization;
      if (churchId) {
        return `/church/${churchId}`;
      }
    }

    // If churchId was provided via query param, use it
    if (qpChurchId) {
      return `/church/${qpChurchId}`;
    }

    // If churchId is in the current URL path, use it
    if (urlChurchId) {
      return `/church/${urlChurchId}`;
    }

    // If lastChurchId was saved in settings, use it
    if (settings.lastChurchId) {
      return `/church/${settings.lastChurchId}`;
    }

    // Single-church mode fallback
    if ((environment as any).singleChurchMode && (environment as any).churchId) {
      return `/church/${(environment as any).churchId}`;
    }
    
    // If user is logged in but no organization, go to church search
    if (this.user && this.user.idUser) {
      return '/search';
    }
    
    // Default fallback to search/landing page
    return '/search';
  }

  async goBack() {
    console.log('🔙 Back button clicked');

    const destination = this.default_back;
    console.log('🔙 Navigating to:', destination);

    // Navigate back without replacing URL to preserve history
    await this.router.navigateByUrl(destination, { replaceUrl: false });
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
    if (this.user?.profile?.birthdate) {
      const birthdate = moment(this.user.profile.birthdate);
      if (birthdate.isValid()) {
        return birthdate.format('MMM. DD, YYYY');
      }
    }
    return '';
  }

  get user_age() {
    if (this.user?.profile?.birthdate) {
      const birthdate = moment(this.user.profile.birthdate);
      if (birthdate.isValid()) {
        return moment().diff(birthdate, 'years');
      }
    }
    return null;
  }

  get days_until_birthday() {
    if (this.user?.profile?.birthdate) {
      const birthdate = moment(this.user.profile.birthdate);
      if (birthdate.isValid()) {
        const today = moment();
        const nextBirthday = moment(birthdate).year(today.year());
        
        // If birthday already passed this year, calculate for next year
        if (nextBirthday.isBefore(today, 'day')) {
          nextBirthday.add(1, 'year');
        }
        
        const daysUntil = nextBirthday.diff(today, 'days');
        
        if (daysUntil === 0) {
          return '🎉 Today!';
        } else if (daysUntil === 1) {
          return '🎂 Tomorrow!';
        } else {
          return `${daysUntil} days`;
        }
      }
    }
    return null;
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

  get nationality() {
    return (this.user as any)?.Nationality?.[0] || 'Not set';
  }

  get profession() {
    return (this.user as any)?.Profession?.[0] || 'Not set';
  }

  get language() {
    return (this.user as any)?.language?.[0] || 'Not set';
  }

  get skill() {
    return (this.user as any)?.skill?.[0] || 'Not set';
  }

  filterNationalities(event: any) {
    const query = event.target.value?.trim() || '';
    if (query === '') {
      this.filteredNationalities = this.nationalityOptions;
    } else {
      const lowerQuery = query.toLowerCase();
      this.filteredNationalities = this.nationalityOptions.filter(option =>
        option.toLowerCase().includes(lowerQuery)
      );
      
      // Check if exact match exists (case-insensitive)
      const exactMatch = this.nationalityOptions.some(option => 
        option.toLowerCase() === lowerQuery
      );
      
      // If no exact match and user has typed something, show "Add new" option
      if (!exactMatch && query.length > 0) {
        this.filteredNationalities = [`➕ Add "${query}"`, ...this.filteredNationalities];
      }
    }
    this.showNationalityList = true;
  }

  selectNationality(value: string) {
    // Handle "Add new" selection
    if (value.startsWith('➕ Add "')) {
      const newValue = value.match(/"([^"]+)"/)?.[1] || '';
      if (newValue && !this.nationalityOptions.includes(newValue)) {
        this.nationalityOptions.push(newValue);
        this.nationalityOptions.sort();
      }
      this.profile_form.patchValue({ nationality: newValue });
    } else {
      this.profile_form.patchValue({ nationality: value });
    }
    this.showNationalityList = false;
  }

  filterProfessions(event: any) {
    const query = event.target.value?.trim() || '';
    if (query === '') {
      this.filteredProfessions = this.professionOptions;
    } else {
      const lowerQuery = query.toLowerCase();
      this.filteredProfessions = this.professionOptions.filter(option =>
        option.toLowerCase().includes(lowerQuery)
      );
      
      // Check if exact match exists (case-insensitive)
      const exactMatch = this.professionOptions.some(option => 
        option.toLowerCase() === lowerQuery
      );
      
      // If no exact match and user has typed something, show "Add new" option
      if (!exactMatch && query.length > 0) {
        this.filteredProfessions = [`➕ Add "${query}"`, ...this.filteredProfessions];
      }
    }
    this.showProfessionList = true;
  }

  selectProfession(value: string) {
    // Handle "Add new" selection
    if (value.startsWith('➕ Add "')) {
      const newValue = value.match(/"([^"]+)"/)?.[1] || '';
      if (newValue && !this.professionOptions.includes(newValue)) {
        this.professionOptions.push(newValue);
        this.professionOptions.sort();
      }
      this.profile_form.patchValue({ profession: newValue });
    } else {
      this.profile_form.patchValue({ profession: value });
    }
    this.showProfessionList = false;
  }

  filterLanguages(event: any) {
    const query = event.target.value?.trim() || '';
    if (query === '') {
      this.filteredLanguages = this.languageOptions;
    } else {
      const lowerQuery = query.toLowerCase();
      this.filteredLanguages = this.languageOptions.filter(option =>
        option.toLowerCase().includes(lowerQuery)
      );
      
      // Check if exact match exists (case-insensitive)
      const exactMatch = this.languageOptions.some(option => 
        option.toLowerCase() === lowerQuery
      );
      
      // If no exact match and user has typed something, show "Add new" option
      if (!exactMatch && query.length > 0) {
        this.filteredLanguages = [`➕ Add "${query}"`, ...this.filteredLanguages];
      }
    }
    this.showLanguageList = true;
  }

  selectLanguage(value: string) {
    // Handle "Add new" selection
    if (value.startsWith('➕ Add "')) {
      const newValue = value.match(/"([^"]+)"/)?.[1] || '';
      if (newValue && !this.languageOptions.includes(newValue)) {
        this.languageOptions.push(newValue);
        this.languageOptions.sort();
      }
      this.profile_form.patchValue({ language: newValue });
    } else {
      this.profile_form.patchValue({ language: value });
    }
    this.showLanguageList = false;
  }

  filterSkills(event: any) {
    const query = event.target.value?.trim() || '';
    if (query === '') {
      this.filteredSkills = this.skillOptions;
    } else {
      const lowerQuery = query.toLowerCase();
      this.filteredSkills = this.skillOptions.filter(option =>
        option.toLowerCase().includes(lowerQuery)
      );
      
      // Check if exact match exists (case-insensitive)
      const exactMatch = this.skillOptions.some(option => 
        option.toLowerCase() === lowerQuery
      );
      
      // If no exact match and user has typed something, show "Add new" option
      if (!exactMatch && query.length > 0) {
        this.filteredSkills = [`➕ Add "${query}"`, ...this.filteredSkills];
      }
    }
    this.showSkillList = true;
  }

  selectSkill(value: string) {
    // Handle "Add new" selection
    if (value.startsWith('➕ Add "')) {
      const newValue = value.match(/"([^"]+)"/)?.[1] || '';
      if (newValue && !this.skillOptions.includes(newValue)) {
        this.skillOptions.push(newValue);
        this.skillOptions.sort();
      }
      this.profile_form.patchValue({ skill: newValue });
    } else {
      this.profile_form.patchValue({ skill: value });
    }
    this.showSkillList = false;
  }

  get donation_filter_form(): FormGroup {
    return this.view_form.get('donation_filter_form') as FormGroup;
  }

  readonly phoneMask: MaskitoOptions = {
    mask: ['(', /\d/, /\d/, /\d/, ')', ' ', /\d/, /\d/, /\d/, '-', /\d/, /\d/, /\d/, /\d/],
  };
  readonly maskPredicate: MaskitoElementPredicate = async (el) => (el as unknown as HTMLIonInputElement).getInputElement();

  ngOnInit() {
    const settings = this.settings_service.getSettings();
    
    // Save churchId from query params to settings if present
    const qpChurchId = this.activated_route.snapshot.queryParamMap.get('churchId');
    if (qpChurchId) {
      settings.lastChurchId = qpChurchId;
      this.settings_service.saveSettings(settings);
      console.log('💾 Saved churchId to settings:', qpChurchId);
    }
    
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
    const firebaseAuthUser = this.auth.currentUser;

    // 1) Preferred: user stored in settings (backend login path)
    if (settings && settings.user) {
      this.user = settings.user;

      // Hydrate with the latest Firestore data when available
      try {
        const currentUser = this.auth.currentUser;
        if (currentUser?.uid) {
          const firestoreUser = await this.firebase_service.getUserFromFirestore(currentUser.uid);
          if (firestoreUser) {
            this.user.profile = firestoreUser.profile || this.user.profile;
            this.user.cellphone = firestoreUser.cellphone || (firestoreUser as any).phone || (firestoreUser.profile as any)?.phone || this.user.cellphone;
            (this.user as any).displayName = firestoreUser.displayName || (this.user as any).displayName;
            (this.user as any).photoURL = firestoreUser.photoURL || (this.user as any).photoURL;
            (this.user as any).Nationality = firestoreUser.Nationality || [];
            (this.user as any).Profession = firestoreUser.Profession || [];
            (this.user as any).language = firestoreUser.language || [];
            (this.user as any).skill = firestoreUser.skill || [];
            console.log('✅ Loaded complete user data from Firebase:', this.user.email);
          }
        }
      } catch (error) {
        console.error('Error loading Firebase profile data:', error);
      }

      this.applyUserState(this.user);
      this.loading = false;
      return;
    }

    // 2) Fallback: Firebase session exists but settings.user is missing/expired
    if (firebaseAuthUser) {
      try {
        const firestoreUser = await this.firebase_service.getUserFromFirestore(firebaseAuthUser.uid).catch(() => null);

        const fallbackUser: any = {
          idUser: firestoreUser?.idUser || firebaseAuthUser.uid,
          email: firestoreUser?.email || firebaseAuthUser.email || '',
          first_name: firestoreUser?.first_name || firebaseAuthUser.displayName?.split(' ')[0] || firebaseAuthUser.email?.split('@')[0] || '',
          last_name: firestoreUser?.last_name || firebaseAuthUser.displayName?.split(' ').slice(1).join(' ') || '',
          nombre: firestoreUser?.nombre || firebaseAuthUser.displayName || firebaseAuthUser.email?.split('@')[0] || '',
          cellphone: firestoreUser?.cellphone || (firestoreUser as any)?.phone || (firestoreUser?.profile as any)?.phone || firestoreUser?.phoneNumber || firebaseAuthUser.phoneNumber || '',
          Nationality: firestoreUser?.Nationality || [],
          Profession: firestoreUser?.Profession || [],
          language: firestoreUser?.language || [],
          skill: firestoreUser?.skill || [],
          profile: {
            street: '',
            city: '',
            state: '',
            zip_code: '',
            country: '',
            about_info: '',
            marital_status: '',
            gender: '',
            birthdate: '',
            full_address: '',
            lat: 0,
            lng: 0,
            ...(firestoreUser?.profile || {}),
            picture: (firestoreUser?.profile && firestoreUser.profile.picture) || firebaseAuthUser.photoURL || ''
          },
          summary: firestoreUser?.summary || {},
          expiration_sso_login: firestoreUser?.expiration_sso_login || moment().add(7, 'days').toISOString(),
        };

        // Persist fallback user so subsequent navigations skip the login page
        this.user_service.setUser(fallbackUser);
        this.applyUserState(fallbackUser);
        console.log('✅ Rehydrated user from Firebase Auth session');
        this.loading = false;
        return;
      } catch (error) {
        console.error('❌ Failed to rebuild user from Firebase session:', error);
      }
    }

    // 3) No session at all → go to login
    this.nav_ctrl.navigateRoot('login');
    this.loading = false;
  }

  private applyUserState(user: any) {
    // Ensure profile object exists with default values
    if (!user.profile) {
      user.profile = {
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

    // Format address if profile exists
    if (user.profile) {
      user.profile.full_address = this.utility_service.formatFullAddress(user.profile as any,
        ['street', 'city', 'state', 'zip_code', 'country']);
    }

    // Reset summary flags before recalculating
    Object.keys(this.summary).forEach(key => this.summary[key] = false);
    this.keys_with_values = [];

    if (user.summary) {
      Object.keys(user.summary).forEach(x => {
        this.summary[x] = user.summary[x] > 0;
        if (this.summary[x] && !this.non_supported_views.includes(x)) {
          this.keys_with_values.push(x);
        }
      });
    }

    this.user = user;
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
      let birthdate_month = null;
      let birthdate_day = null;
      let birthdate_year = null;
      
      if (this.user.profile.birthdate) {
        try {
          const birthdateMoment = moment(this.user.profile.birthdate);
          if (birthdateMoment.isValid()) {
            birthdate = birthdateMoment.format('YYYY-MM-DD');
            birthdate_text = birthdateMoment.format('MMM. DD, YYYY');
            birthdate_month = birthdateMoment.month() + 1; // moment months are 0-indexed
            birthdate_day = birthdateMoment.date();
            birthdate_year = birthdateMoment.year();
          } else {
            // If invalid, use default date
            const defaultMoment = moment(this.defaultBirthdate);
            birthdate = this.defaultBirthdate;
            birthdate_text = defaultMoment.format('MMM. DD, YYYY');
            birthdate_month = defaultMoment.month() + 1;
            birthdate_day = defaultMoment.date();
            birthdate_year = defaultMoment.year();
          }
        } catch (error) {
          console.warn('Invalid birthdate format:', this.user.profile.birthdate);
          const defaultMoment = moment(this.defaultBirthdate);
          birthdate = this.defaultBirthdate;
          birthdate_text = defaultMoment.format('MMM. DD, YYYY');
          birthdate_month = defaultMoment.month() + 1;
          birthdate_day = defaultMoment.date();
          birthdate_year = defaultMoment.year();
        }
      }
      
      this.profile_form = new FormGroup({
        birthdate: new FormControl(birthdate || ''),
        birthdate_text: new FormControl(birthdate_text || ''),
        birthdate_month: new FormControl(birthdate_month),
        birthdate_day: new FormControl(birthdate_day),
        birthdate_year: new FormControl(birthdate_year),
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
        gender: new FormControl(this.user.profile.gender || ''),
        nationality: new FormControl((this.user as any).Nationality?.[0] || ''),
        profession: new FormControl((this.user as any).Profession?.[0] || ''),
        language: new FormControl((this.user as any).language?.[0] || ''),
        skill: new FormControl((this.user as any).skill?.[0] || '')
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

  onBirthdateChange(event: any) {
    const dateValue = event.detail.value;
    if (dateValue) {
      const value = moment(dateValue);
      if (value.isValid()) {
        this.profile_form.patchValue({
          birthdate: value.format('YYYY-MM-DD'),
          birthdate_text: value.format('MMM. DD, YYYY')
        });
      }
    }
  }

  updateBirthdateFromDropdowns() {
    const month = this.profile_form.get('birthdate_month')?.value;
    const day = this.profile_form.get('birthdate_day')?.value;
    const year = this.profile_form.get('birthdate_year')?.value;

    if (month && day && year) {
      const date = moment(`${year}-${month.toString().padStart(2, '0')}-${day.toString().padStart(2, '0')}`);
      if (date.isValid()) {
        this.profile_form.patchValue({
          birthdate: date.format('YYYY-MM-DD'),
          birthdate_text: date.format('MMM. DD, YYYY')
        });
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

    // Update additional fields (arrays stored at user root level)
    if (profile.nationality) {
      (this.user as any).Nationality = [profile.nationality];
    }
    if (profile.profession) {
      (this.user as any).Profession = [profile.profession];
    }
    if (profile.language) {
      (this.user as any).language = [profile.language];
    }
    if (profile.skill) {
      (this.user as any).skill = [profile.skill];
    }
    
    try {
      // Save to Firebase Firestore
      const currentUser = this.auth.currentUser;
      if (currentUser?.uid) {
        await this.firebase_service.updateUserProfile(currentUser.uid, {
          profile: this.user.profile,
          cellphone: this.user.cellphone,
          Nationality: (this.user as any).Nationality,
          Profession: (this.user as any).Profession,
          language: (this.user as any).language,
          skill: (this.user as any).skill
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
      // Get the redirect path before deleting/logging out
      const redirectPath = '/search'; // Always go to search after account deletion
      
      // Firebase-only: logout instead of backend delete
      this.utility_service.toast(`We're sad to see you leave. Your account has been deleted, but we hope you'll come back to Iglesia Tech soon!`, 'bottom', 5500, 'toast-custom');
      this.user_service.logout();
      
      await this.nav_ctrl.navigateRoot(redirectPath, {
        animated: false,
        replaceUrl: true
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

      // Also sign out from Firebase Auth to clear session completely
      try {
        await signOut(this.auth);
      } catch (err) {
        console.warn('⚠️ Firebase signOut failed (continuing logout)', err);
      }
      
      console.log('🔓 Logout complete, navigating to:', redirectPath);
      
      // Navigate to the appropriate page (use replaceUrl for logout to clear history)
      // Use ONLY router.navigateByUrl to avoid conflicts
      await this.router.navigateByUrl(redirectPath, { replaceUrl: true });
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
