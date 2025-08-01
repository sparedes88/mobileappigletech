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
  categoryName: string = '';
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
    
    this.loadSubcategory();
  }

  async loadSubcategory() {
    try {
      this.loading = true;
      console.log('🔄 Loading subcategory details...');
      
      // Load the category first to get the subcategory
      const category = await this.firebaseService.getCategoryById(this.categoryId);
      
      if (category) {
        this.categoryName = category.name;
        
        // Find the specific subcategory
        this.subcategory = category.subcategories?.find((sub: any) => sub.id === this.subcategoryId);
        
        if (!this.subcategory) {
          throw new Error('Subcategory not found');
        }
        
        console.log('📄 Loaded subcategory:', this.subcategory.name);
      } else {
        throw new Error('Category not found');
      }
      
    } catch (error) {
      console.error('❌ Error loading subcategory:', error);
      this.error = 'Failed to load subcategory details. Please try again.';
    } finally {
      this.loading = false;
    }
  }

  goBack() {
    this.navCtrl.back();
  }

  // Get subcategory image URL
  getSubcategoryImageUrl(): string {
    if (!this.subcategory) return '';
    
    // Check multiple possible field names for subcategory images
    const possibleImageFields = ['image', 'background', 'imageUrl', 'picture', 'photo'];
    
    for (const field of possibleImageFields) {
      if (this.subcategory[field]) {
        return this.firebaseService.getFullImageUrl(this.subcategory[field]);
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
