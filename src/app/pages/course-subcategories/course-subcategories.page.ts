import { Component, OnInit } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { NavController } from '@ionic/angular';
import { FirebaseService } from '../../services/firebase.service';

@Component({
  selector: 'app-course-subcategories',
  templateUrl: './course-subcategories.page.html',
  styleUrls: ['./course-subcategories.page.scss'],
})
export class CourseSubcategoriesPage implements OnInit {
  churchId: string = '';
  categoryId: string = '';
  categoryName: string = '';
  subcategories: any[] = [];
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
    
    console.log('📑 Course Subcategories Page - Church ID:', this.churchId);
    console.log('📑 Course Subcategories Page - Category ID:', this.categoryId);
    console.log('📑 All route params:', this.route.snapshot.paramMap.keys.map(key => `${key}: ${this.route.snapshot.paramMap.get(key)}`));
    
    if (!this.categoryId) {
      console.error('❌ No category ID found in route parameters');
      this.error = 'Invalid category selected';
      this.loading = false;
      return;
    }
    
    this.loadSubcategories();
  }

  async loadSubcategories() {
    try {
      this.loading = true;
      console.log('🔄 Loading subcategories for category:', this.categoryId);
      
      // Load the specific category to get its subcategories
      const category = await this.firebaseService.getCategoryById(this.categoryId);
      
      if (category) {
        this.categoryName = category.name;
        this.subcategories = category.subcategories || [];
        console.log(`📋 Loaded ${this.subcategories.length} subcategories for ${category.name}`);
        console.log('🏷️ Category name set to:', this.categoryName);
      } else {
        console.error('❌ Category not found for ID:', this.categoryId);
        throw new Error('Category not found');
      }
      
    } catch (error) {
      console.error('❌ Error loading subcategories:', error);
      this.error = 'Failed to load subcategories. Please try again.';
    } finally {
      this.loading = false;
    }
  }

  onSubcategoryClick(subcategory: any) {
    console.log('📑 Subcategory clicked:', subcategory.name);
    // Navigate to subcategory detail page
    this.navCtrl.navigateForward(['/church', this.churchId, 'subcategory-detail', this.categoryId, subcategory.id]);
  }

  goBack() {
    this.navCtrl.back();
  }

  // Get subcategory image URL
  getSubcategoryImageUrl(subcategory: any): string {
    // Check multiple possible field names for subcategory images
    const possibleImageFields = ['image', 'background', 'imageUrl', 'picture', 'photo'];
    
    for (const field of possibleImageFields) {
      if (subcategory?.[field]) {
        return this.firebaseService.getFullImageUrl(subcategory[field]);
      }
    }
    
    return '';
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
}
