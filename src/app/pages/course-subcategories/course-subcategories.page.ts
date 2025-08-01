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
  category: any = null;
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
    
    console.log('📖 Course Subcategories Page - Church ID:', this.churchId);
    console.log('📖 Course Subcategories Page - Category ID:', this.categoryId);
    
    this.loadSubcategories();
  }

  async loadSubcategories() {
    try {
      this.loading = true;
      console.log('🔄 Loading subcategories for category:', this.categoryId);
      
      // Load all categories for the church to find the specific category
      const allCategories = await this.firebaseService.getCourseCategories(this.churchId);
      
      // Find the specific category
      this.category = allCategories.find(cat => cat.id === this.categoryId);
      
      if (!this.category) {
        this.error = 'Category not found';
        console.error('❌ Category not found:', this.categoryId);
        return;
      }

      // Get subcategories from the category
      this.subcategories = this.category.subcategories || [];
      
      console.log(`📋 Found category: ${this.category.name} with ${this.subcategories.length} subcategories`);
      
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
}
