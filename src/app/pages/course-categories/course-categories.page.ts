import { Component, OnInit } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { NavController } from '@ionic/angular';
import { FirebaseService } from '../../services/firebase.service';

@Component({
  selector: 'app-course-categories',
  templateUrl: './course-categories.page.html',
  styleUrls: ['./course-categories.page.scss'],
})
export class CourseCategoriesPage implements OnInit {
  churchId: string = '';
  categoryIds: string[] = [];
  categories: any[] = [];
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
    const categoryIdsParam = this.route.snapshot.paramMap.get('categoryIds') || '';
    this.categoryIds = categoryIdsParam ? categoryIdsParam.split(',') : [];
    
    console.log('📚 Course Categories Page - Church ID:', this.churchId);
    console.log('📚 Course Categories Page - Category IDs:', this.categoryIds);
    
    this.loadCategories();
  }

  async loadCategories() {
    try {
      this.loading = true;
      console.log('🔄 Loading categories for church:', this.churchId);
      
      // Load all categories for the church
      const allCategories = await this.firebaseService.getCourseCategories(this.churchId);
      
      // Filter categories based on categoryIds if provided
      if (this.categoryIds.length > 0) {
        this.categories = allCategories.filter(category => 
          this.categoryIds.includes(category.id)
        );
        console.log(`📋 Filtered ${this.categories.length} categories from ${allCategories.length} total`);
      } else {
        this.categories = allCategories;
        console.log(`📋 Loaded all ${this.categories.length} categories`);
      }
      
      // Log category details
      this.categories.forEach(category => {
        console.log(`📚 Category: ${category.name} (${category.subcategories?.length || 0} subcategories)`);
      });
      
    } catch (error) {
      console.error('❌ Error loading categories:', error);
      this.error = 'Failed to load course categories. Please try again.';
    } finally {
      this.loading = false;
    }
  }

  onCategoryClick(category: any) {
    console.log('📚 Category clicked:', category.name);
    // Navigate to subcategories page for this category
    this.navCtrl.navigateForward(['/church', this.churchId, 'course-subcategories', category.id]);
  }

  onSubcategoryClick(category: any, subcategory: any) {
    console.log('📑 Subcategory clicked:', `${category.name} > ${subcategory.name}`);
    // This method can be removed since we won't show subcategories on this page anymore
    // Navigate to subcategory detail page
    this.navCtrl.navigateForward(['/church', this.churchId, 'subcategory-detail', category.id, subcategory.id]);
  }

  goBack() {
    this.navCtrl.back();
  }
}
