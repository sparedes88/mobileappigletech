import { Component, ElementRef, OnInit, OnDestroy, ViewChild } from '@angular/core';
import { IonModal } from '@ionic/angular';
import { Item } from '../../components/filter/filter.component';
import { FormBuilder, FormControl, FormGroup } from '@angular/forms';
import { OrganizationService } from 'src/app/services/organization.service';
import { OrganizationEventsPage } from '../organization-events/organization-events.page';
import { AppSettingsService } from 'src/app/services/app-settings.service';
import { Router } from '@angular/router';
import { FirebaseService, Church } from 'src/app/services/firebase.service';

@Component({
  selector: 'app-landing-v2',
  templateUrl: './landing-v2.page.html',
  styleUrls: ['./landing-v2.page.scss'],
})
export class LandingV2Page implements OnInit, OnDestroy {

  @ViewChild('modal_select') modal_select!: IonModal;
  @ViewChild('container_flex', { static: true }) container!: ElementRef<HTMLElement>;
  display_v2: boolean = true;

  component = OrganizationEventsPage;
  selectedStatesText = 'Nothing selected';
  selectedFruits: string[] = [];

  banner!: any;
  counter: number = 0;

  organizations: any[] = [];
  churches: Church[] = []; // Firebase churches
  filteredChurches: Church[] = []; // Filtered Firebase churches
  useFirebaseSearch: boolean = true; // Toggle between Firebase and API search

  fruits: Item[] = [
    { text: 'Apple', value: 'apple' },
    { text: 'Apricot', value: 'apricot' },
    { text: 'Banana', value: 'banana' },
    { text: 'Blackberry', value: 'blackberry' },
    { text: 'Blueberry', value: 'blueberry' },
    { text: 'Cherry', value: 'cherry' },
    { text: 'Cranberry', value: 'cranberry' },
    { text: 'Grape', value: 'grape' },
    { text: 'Grapefruit', value: 'grapefruit' },
    { text: 'Guava', value: 'guava' },
    { text: 'Jackfruit', value: 'jackfruit' },
    { text: 'Lime', value: 'lime' },
    { text: 'Mango', value: 'mango' },
    { text: 'Nectarine', value: 'nectarine' },
    { text: 'Orange', value: 'orange' },
    { text: 'Papaya', value: 'papaya' },
    { text: 'Passionfruit', value: 'passionfruit' },
    { text: 'Peach', value: 'peach' },
    { text: 'Pear', value: 'pear' },
    { text: 'Plantain', value: 'plantain' },
    { text: 'Plum', value: 'plum' },
    { text: 'Pineapple', value: 'pineapple' },
    { text: 'Pomegranate', value: 'pomegranate' },
    { text: 'Raspberry', value: 'raspberry' },
    { text: 'Strawberry', value: 'strawberry' },
  ];

  bg_counter: number = 0;
  private intervalRef: any;
  interval: any;
  types: string[] = [
    'Church',
    'Radio',
    'Organization',
    'Ministry',
    'Business',
  ]

  search_form: FormGroup = this.form_builder.group({
    name: new FormControl(undefined),
    city: new FormControl([]),
    state: new FormControl([]),
    category: new FormControl([]),
    denomination: new FormControl([]),
    city_text: new FormControl('Nothing selected'),
    state_text: new FormControl('Nothing selected'),
    category_text: new FormControl('Nothing selected'),
    denomination_text: new FormControl('Nothing selected')
  });

  dropdowns: {
    states: any[];
    cities: any[];
    denominations: any[];
    categories: any[];
  } = {
      states: [],
      cities: [],
      denominations: [],
      categories: []
    }

  test_src = 'https://iglesia-tech-api.e2api.com/external/files/PoderyGloria/images/articulo/1BsqdK6zk1GnEyh5_tab_cover_2_400k49k53z.jpg';

  constructor(
    private form_builder: FormBuilder,
    private organization_service: OrganizationService,
    private app_settings_service: AppSettingsService,
    private router: Router,
    private firebase_service: FirebaseService
  ) { }

  ngOnInit() {
    this.getBanner();
    this.startInterval();
    this.getAvailableCountries();
    this.initializeSearch(); // Initialize Firebase search
    this.scroll();
    this.app_settings_service.saveOrganization(undefined);
  }

  /**
   * Initialize search functionality - try Firebase first, fallback to API
   */
  async initializeSearch() {
    try {
      console.log('🔥 Initializing Firebase church search...');
      this.churches = await this.firebase_service.getAllChurches();
      
      // Show first 10 churches by default (auto-populate)
      this.filteredChurches = this.churches.slice(0, 10);
      
      // Convert to existing format for display
      this.organizations = this.filteredChurches.map(church => ({
        idIglesia: church.idIglesia,
        name: church.nombre,
        logo: church.logo,
        address: church.address,
        city: church.city,
        state: church.state,
        denomination: church.denomination,
        category: church.category
      }));
      
      console.log(`✅ Loaded ${this.churches.length} churches from Firebase`);
      console.log(`📋 Auto-populated with first ${this.filteredChurches.length} churches`);
      this.useFirebaseSearch = true;
    } catch (error) {
      console.error('❌ Firebase initialization failed, falling back to API:', error);
      this.useFirebaseSearch = false;
      await this.search(); // Fallback to original API search
    }
    this.setup();
  }

  scroll = () => {
    function scrollHorizontally(e: any) {
      e = window.event || e;
      console.log(e);

      var delta = Math.max(-1, Math.min(1, (e.wheelDelta || -e.detail)));
      console.log(delta);
      console.log(e.wheelDelta || -e.detail);
      const main_cont = document.getElementById('main-content');
      if (main_cont) {
        console.log(main_cont.scrollTop);
        console.log(main_cont.scrollLeft);
        if (main_cont.scrollLeft != null) {
          main_cont.scrollLeft -= (delta * 40); // Multiplied by 40
          console.log(main_cont.scrollLeft);
        }
      }
      e.preventDefault();
    }
    const main_cont = document.getElementById('main-content');
    console.log(main_cont);
    if (main_cont) {
      // IE9, Chrome, Safari, Opera
      main_cont.addEventListener("mousewheel", scrollHorizontally, false);
      // Firefox
      main_cont.addEventListener("DOMMouseScroll", scrollHorizontally, false);
    } else {
      // IE 6/7/8
      // document.getElementById('main-content').attachEvent("onmousewheel", scrollHorizontally);
    }
  }
  async getBanner() {
    const response: any = await this.organization_service.getBanner();
    if (response) {
      this.banner = response;
    } else {
      this.banner = undefined;
    }
  }

  get organization_type(): string {
    return this.types[this.bg_counter];
  }

  get link_to() {
    const user = this.app_settings_service.getUser();
    if (user) {
      return `/profile`;
    }
    return `/login`
  }

  get params() {
    const user = this.app_settings_service.getUser();
    if (user) {
      return {};
    }
    return { redirect: this.router.url }
  }
  startInterval() {
    this.intervalRef = setInterval(() => {
      this.bg_counter = (this.bg_counter + 1) % 5;
    }, 3000);
  }

  async getAvailableCountries() {
    const response = await this.organization_service.getAvailableCountries();
    this.dropdowns.states = response.events[0].states;
    const response_categories = await this.organization_service.getCategories();
    if (response_categories) {
      this.dropdowns.categories = response_categories;
    }
    const response_denominations = await this.organization_service.getDenominations();
    if (response_denominations) {
      this.dropdowns.denominations = response_denominations;
    }
  }

  private formatData(array: any[], name_key?: string) {
    let text = '';
    const size = 2;
    const first_states = array.slice(0, size);
    text = first_states.map(x => name_key ? x[name_key] : x).join(', ');
    if (array.length > size) {
      text += `... (${array.length - size}+)`;
    }
    return text;
  }

  itemSelectionChanged(modal_select: IonModal, selected_value: string[], form_key: 'state' | 'city' | 'denomination' | 'category') {
    this.search_form.get(form_key)?.setValue(selected_value);
    let states = [];
    if (form_key === 'state') {
      this.selectedStatesText = 'Nothing selected';
      states = this.dropdowns.states.filter(x => selected_value.includes(x.abbreviation));
      if (states) {
        this.dropdowns.cities = [];
        states.forEach(x => this.dropdowns.cities = this.dropdowns.cities.concat(x.cities));
        this.search_form.get('city')?.setValue([]);
        this.search_form.get('city_text')?.setValue('Nothing selected');
      }
    }
    let array: any[] = [];
    let key_name;
    if (form_key === 'state') {
      array = states;
      key_name = 'state';
    } else if (form_key === 'city') {
      array = selected_value;
    } else {
      if (form_key === 'category') {
        array = this.dropdowns.categories.filter(c => selected_value.includes(c.id));
      } else {
        array = this.dropdowns.denominations.filter(c => selected_value.includes(c.id));
      }
      key_name = 'name';
    }
    this.search_form.get(`${form_key}_text`)?.setValue(this.formatData(array, key_name));
    modal_select.dismiss();
  }

  /**
   * Handle real-time search input for auto-population
   */
  async onSearchInput(event: any) {
    const searchQuery = event.target.value;
    console.log('🔍 Real-time search:', searchQuery);
    
    if (this.useFirebaseSearch) {
      if (searchQuery && searchQuery.trim().length > 0) {
        // Filter churches based on search query (no limit)
        this.filteredChurches = this.churches.filter(church =>
          church.nombre.toLowerCase().includes(searchQuery.toLowerCase()) ||
          (church.city && church.city.toLowerCase().includes(searchQuery.toLowerCase())) ||
          (church.state && church.state.toLowerCase().includes(searchQuery.toLowerCase())) ||
          (church.denomination && church.denomination.toLowerCase().includes(searchQuery.toLowerCase()))
        );
      } else {
        // Show first 10 churches when search is cleared (auto-populate)
        this.filteredChurches = this.churches.slice(0, 10);
      }
      
      console.log(`✅ Found ${this.filteredChurches.length} churches matching "${searchQuery}"`);
    } else {
      // For API search, still use the existing search method
      await this.search();
    }
  }

  async search(modal?: IonModal) {
    if (modal) {
      modal.dismiss();
    }

    const payload = this.search_form.value;
    delete payload.city_text;
    delete payload.category_text;
    delete payload.state_text;
    delete payload.denomination_text;

    if (this.useFirebaseSearch) {
      // Use Firebase search
      await this.searchWithFirebase(payload);
    } else {
      // Use original API search
      await this.searchWithAPI(payload);
    }

    this.setup();
  }

  /**
   * Search using Firebase
   */
  async searchWithFirebase(payload: any) {
    try {
      console.log('🔍 Searching with Firebase:', payload);
      
      if (payload.name && payload.name.trim()) {
        // Filter churches based on search query (comprehensive search)
        this.filteredChurches = this.churches.filter(church =>
          church.nombre.toLowerCase().includes(payload.name.toLowerCase()) ||
          (church.city && church.city.toLowerCase().includes(payload.name.toLowerCase())) ||
          (church.state && church.state.toLowerCase().includes(payload.name.toLowerCase())) ||
          (church.denomination && church.denomination.toLowerCase().includes(payload.name.toLowerCase()))
        );
      } else {
        // Show first 10 churches when no search query (auto-populate)
        this.filteredChurches = this.churches.slice(0, 10);
      }

      // Convert to existing format for display
      this.organizations = this.filteredChurches.map(church => ({
        idIglesia: church.idIglesia,
        name: church.nombre,
        logo: church.logo,
        address: church.address,
        city: church.city,
        state: church.state,
        denomination: church.denomination,
        category: church.category
      }));

      console.log(`✅ Found ${this.organizations.length} churches`);
    } catch (error) {
      console.error('❌ Firebase search failed:', error);
      // Fallback to API search
      this.useFirebaseSearch = false;
      await this.searchWithAPI(payload);
    }
  }

  /**
   * Search using original API
   */
  async searchWithAPI(payload: any) {
    try {
      console.log('🌐 Searching with API:', payload);
      const response: any = await this.organization_service.filterOrganizations(payload);
      if (response) {
        this.organizations = response;
      } else {
        this.organizations = [];
      }
      console.log(`✅ API returned ${this.organizations.length} organizations`);
    } catch (error) {
      console.error('❌ API search failed:', error);
      this.organizations = [];
    }
  }

  /**
   * Handle church selection for Firebase churches
   */
  onChurchSelected(church: Church) {
    console.log('🏛️ Church selected:', church.nombre);
    if (church.idIglesia) {
      this.router.navigate(['/church', church.idIglesia]);
    } else {
      console.error('❌ Church missing idIglesia:', church);
    }
  }

  /**
   * Handle church search (for direct search button)
   */
  handleChurchSearch(churchName: string) {
    if (this.useFirebaseSearch) {
      const church = this.churches.find(church => 
        church.nombre.toLowerCase() === churchName.toLowerCase()
      );
      if (church) {
        this.onChurchSelected(church);
      }
    }
  }

  setup() {
    const container = this.container.nativeElement;

    Array.from(container.children).forEach((child: any, i) => {
      const order = i % 3;
      child.style.order = order;
    });
  }


  updateInitForm(event: any) {
    this.search_form.get('name')?.setValue(event.target.value);
  }

  findSecretOrganization() {
    this.counter++;
    if (this.counter === 3) {
      this.router.navigateByUrl(`/99999/events`)
      this.counter = 0;
    }
  }

  /**
   * Handle image loading errors by trying alternative paths or showing fallback
   */
  onImageError(event: any, church: Church) {
    console.warn(`❌ Failed to load image for church: ${church.nombre}`, church.logo);
    
    // Check for malformed URLs and clean them
    if (church.logo && church.logo.includes('iglesia-tech-api.e2api.com')) {
      const httpIndex = church.logo.indexOf('http', 1); // Find second occurrence
      if (httpIndex > 0) {
        const cleanedUrl = church.logo.substring(httpIndex);
        console.log(`🔧 Attempting to fix malformed URL: ${cleanedUrl}`);
        church.logo = cleanedUrl;
        return; // Let Angular try the cleaned URL
      }
    }
    
    // If the church has a logo URL, try alternative Firebase Storage paths
    if (church.logo && church.idIglesia && !church.logo.startsWith('http')) {
      // Try different common logo paths in Firebase Storage
      const alternativePaths = [
        `church_logos/${church.idIglesia}.jpg`,
        `church_logos/${church.idIglesia}.png`,
        `churches/${church.idIglesia}/logo.jpg`,
        `churches/${church.idIglesia}/logo.png`,
        `churches/${church.idIglesia}/logo/logo.jpg`,
        `churches/${church.idIglesia}/logo/logo.png`
      ];
      
      // Try the first alternative path
      const nextPath = alternativePaths[0];
      if (nextPath) {
        const alternativeUrl = this.firebase_service.getFullImageUrl(`/${nextPath}`);
        console.log(`🔄 Trying alternative image path: ${alternativeUrl}`);
        church.logo = alternativeUrl;
        return; // Let Angular try the new URL
      }
    }
    
    // If no alternatives work, clear the logo to show fallback icon
    church.logo = '';
  }

  /**
   * Handle Add New Church button click
   */
  addNewChurch() {
    console.log('➕ Add New Church button clicked');
    // TODO: Navigate to add church form or show modal
    // For now, we can show an alert or navigate to a form page
    alert('Add New Church feature coming soon!');
  }

  ngOnDestroy() {
    if (this.intervalRef) {
      clearInterval(this.intervalRef);
    }
  }

}
