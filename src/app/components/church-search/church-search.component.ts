import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { FormBuilder, FormControl, FormGroup } from '@angular/forms';
import { Router } from '@angular/router';
import { Church, FirebaseService } from 'src/app/services/firebase.service';
import { OrganizationService } from 'src/app/services/organization.service';
import { debounceTime, distinctUntilChanged } from 'rxjs/operators';

@Component({
  selector: 'app-church-search',
  templateUrl: './church-search.component.html',
  styleUrls: ['./church-search.component.scss'],
})
export class ChurchSearchComponent implements OnInit {
  @Input() searchForm!: FormGroup;
  @Output() searchResults = new EventEmitter<any[]>();
  @Output() churchSelected = new EventEmitter<Church>();

  churches: Church[] = [];
  filteredChurches: Church[] = [];
  searchQuery: string = '';
  isLoading: boolean = false;

  constructor(
    private firebase_service: FirebaseService,
    private organization_service: OrganizationService,
    private router: Router,
    private form_builder: FormBuilder
  ) {}

  ngOnInit() {
    this.loadChurches();
    this.setupSearchListener();
  }

  /**
   * Load all churches from Firebase on component initialization
   */
  async loadChurches() {
    try {
      this.isLoading = true;
      console.log('🔄 Loading churches from Firebase...');
      this.churches = await this.firebase_service.getAllChurches();
      this.filteredChurches = [...this.churches];
      console.log(`✅ Loaded ${this.churches.length} churches`);
      this.searchResults.emit(this.filteredChurches);
    } catch (error) {
      console.error('❌ Error loading churches:', error);
      // Fallback to existing API if Firebase fails
      this.loadChurchesFromAPI();
    } finally {
      this.isLoading = false;
    }
  }

  /**
   * Fallback method to load churches from existing API
   */
  async loadChurchesFromAPI() {
    try {
      const apiResults = await this.organization_service.filterOrganizations({});
      this.searchResults.emit(apiResults);
    } catch (error) {
      console.error('❌ Error loading churches from API:', error);
    }
  }

  /**
   * Setup real-time search listener
   */
  setupSearchListener() {
    if (this.searchForm && this.searchForm.get('name')) {
      this.searchForm.get('name')?.valueChanges.pipe(
        debounceTime(300),
        distinctUntilChanged()
      ).subscribe(searchValue => {
        this.searchQuery = searchValue || '';
        this.filterChurches();
      });
    }
  }

  /**
   * Filter churches based on search input (real-time)
   */
  filterChurches() {
    if (!this.searchQuery.trim()) {
      this.filteredChurches = [...this.churches];
    } else {
      this.filteredChurches = this.churches.filter(church =>
        church.nombre.toLowerCase().includes(this.searchQuery.toLowerCase())
      );
    }
    
    console.log(`🔍 Filtered to ${this.filteredChurches.length} churches for query: "${this.searchQuery}"`);
    this.searchResults.emit(this.filteredChurches);
  }

  /**
   * Handle church selection
   */
  handleChurchSelect(church: Church) {
    console.log('🏛️ Church selected:', church.nombre);
    this.churchSelected.emit(church);
    this.navigateToChurch(church);
  }

  /**
   * Navigate to church page using idIglesia
   */
  navigateToChurch(church: Church) {
    if (church.idIglesia) {
      console.log(`🚀 Navigating to church: /church/${church.idIglesia}/login`);
      this.router.navigate(['/church', church.idIglesia, 'login']);
    } else {
      console.error('❌ Church missing idIglesia for navigation:', church);
    }
  }

  /**
   * Search button handler
   */
  handleSearch(churchName?: string) {
    const searchName = churchName || this.searchQuery;
    if (!searchName.trim()) return;

    const church = this.churches.find(church => 
      church.nombre.toLowerCase() === searchName.toLowerCase()
    );
    
    if (church) {
      this.handleChurchSelect(church);
    } else {
      console.warn('⚠️ Church not found:', searchName);
    }
  }
}
