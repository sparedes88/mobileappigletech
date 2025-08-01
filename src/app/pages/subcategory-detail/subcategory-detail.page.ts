import { Component, OnInit } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { NavController } from '@ionic/angular';
import { FirebaseService } from '../../services/firebase.service';

@Component({
  selector: 'app-subcategory-detail',
  templateUrl: './subcategory-detail.page.html',
  styleUrls: ['./subcategory-detail.page.scss'],
})
export class SubcategoryDetailPage implements OnInit {
  churchId: string = '';
  categoryId: string = '';
  subcategoryId: string = '';
  category: any = null;
  subcategory: any = null;
  loading = true;
  error = '';

  constructor(
    private route: ActivatedRoute,
    private navCtrl: NavController,
    private firebaseService: FirebaseService
  ) {}

  ngOnInit() {
    // Get route parameters
    this.churchId = this.route.snapshot.paramMap.get('churchId') || '';
    this.categoryId = this.route.snapshot.paramMap.get('categoryId') || '';
    this.subcategoryId = this.route.snapshot.paramMap.get('subcategoryId') || '';
    
    console.log('📄 Subcategory Detail Page - Church ID:', this.churchId);
    console.log('📄 Subcategory Detail Page - Category ID:', this.categoryId);
    console.log('📄 Subcategory Detail Page - Subcategory ID:', this.subcategoryId);
    
    this.loadSubcategoryDetail();
  }

  async loadSubcategoryDetail() {
    try {
      this.loading = true;
      console.log('🔄 Loading subcategory detail...');
      
      // Load all categories for the church to find the specific category and subcategory
      const allCategories = await this.firebaseService.getCourseCategories(this.churchId);
      
      // Find the specific category
      this.category = allCategories.find(cat => cat.id === this.categoryId);
      
      if (!this.category) {
        this.error = 'Category not found';
        console.error('❌ Category not found:', this.categoryId);
        return;
      }

      // Find the specific subcategory
      this.subcategory = this.category.subcategories?.find((sub: any) => sub.id === this.subcategoryId);
      
      if (!this.subcategory) {
        this.error = 'Subcategory not found';
        console.error('❌ Subcategory not found:', this.subcategoryId);
        return;
      }

      console.log(`📄 Loaded subcategory: ${this.subcategory.name} from category: ${this.category.name}`);
      
    } catch (error) {
      console.error('❌ Error loading subcategory detail:', error);
      this.error = 'Failed to load subcategory details. Please try again.';
    } finally {
      this.loading = false;
    }
  }

  goBack() {
    this.navCtrl.back();
  }

  goToCategory() {
    this.navCtrl.navigateBack(['/church', this.churchId, 'course-subcategories', this.categoryId]);
  }

  goToCategories() {
    this.navCtrl.navigateBack(['/church', this.churchId, 'course-categories', 'all']);
  }

  // Get subcategory image URL
  getSubcategoryImageUrl(): string {
    if (!this.subcategory?.image) return '';
    return this.firebaseService.getFullImageUrl(this.subcategory.image);
  }

  // Get category image URL
  getCategoryImageUrl(): string {
    if (!this.category?.image) return '';
    return this.firebaseService.getFullImageUrl(this.category.image);
  }

  // Get additional subcategory properties for display
  getSubcategoryProperties(): {key: string, value: any}[] {
    if (!this.subcategory) return [];
    
    const excludeKeys = ['id', 'name', 'description', 'image'];
    const properties: {key: string, value: any}[] = [];
    
    Object.keys(this.subcategory).forEach(key => {
      if (!excludeKeys.includes(key) && this.subcategory[key] !== null && this.subcategory[key] !== undefined) {
        properties.push({
          key: this.formatPropertyKey(key),
          value: this.formatPropertyValue(this.subcategory[key])
        });
      }
    });
    
    return properties;
  }

  // Format property key for display
  private formatPropertyKey(key: string): string {
    return key.charAt(0).toUpperCase() + key.slice(1).replace(/([A-Z])/g, ' $1');
  }

  // Format property value for display
  private formatPropertyValue(value: any): string {
    if (typeof value === 'object') {
      return JSON.stringify(value, null, 2);
    }
    return String(value);
  }

  // Handle image loading errors
  onImageError(event: any, fallbackIcon: string = 'image-outline') {
    const img = event.target;
    const parent = img.parentElement;
    
    // Hide the img and show an icon instead
    img.style.display = 'none';
    
    // Create ion-icon element if it doesn't exist
    if (!parent.querySelector('ion-icon')) {
      const icon = document.createElement('ion-icon');
      icon.name = fallbackIcon;
      icon.style.fontSize = '48px';
      icon.style.color = 'var(--ion-color-medium)';
      parent.appendChild(icon);
    }
  }

  getSubcategoryProperties(): Array<{key: string, value: any}> {
    if (!this.subcategory) return [];
    
    const properties: Array<{key: string, value: any}> = [];
    const excludedKeys = ['id', 'name', 'description'];
    
    Object.keys(this.subcategory).forEach(key => {
      if (!excludedKeys.includes(key) && this.subcategory[key] !== null && this.subcategory[key] !== undefined) {
        let value = this.subcategory[key];
        
        // Format the value based on its type
        if (typeof value === 'object') {
          value = JSON.stringify(value);
        } else if (typeof value === 'boolean') {
          value = value ? 'Yes' : 'No';
        }
        
        // Format the key to be more readable
        const formattedKey = key.replace(/([A-Z])/g, ' $1').replace(/^./, str => str.toUpperCase());
        
        properties.push({
          key: formattedKey,
          value: value
        });
      }
    });
    
    return properties;
  }
}
