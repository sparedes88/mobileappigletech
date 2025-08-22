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
  topics: any[] = [];
  categories: any[] = [];
  church: any = null;
  loading = true;
  error = '';
  cardLabel: string = 'Course Categories'; // Default fallback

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
    
    // Get card label from query parameters
    this.route.queryParams.subscribe(params => {
      this.cardLabel = params['cardLabel'] || 'Course Categories';
      console.log('📚 Card Label:', this.cardLabel);
    });
    
    console.log('📚 Course Categories Page - Church ID:', this.churchId);
    console.log('📚 Course Categories Page - Category IDs:', this.categoryIds);
    
    this.loadCategories();
  }

  async loadCategories() {
    try {
      this.loading = true;
      console.log('🔄 Loading church data, topics and categories for church:', this.churchId);
      console.log('🔍 Category IDs from URL:', this.categoryIds);
      
      // Clear existing data
      this.topics = [];
      this.categories = [];
      this.church = null;
      
      console.log('📡 Starting Firebase queries...');
      
      // Load church data, topics and categories
      const [churchData, allTopics, allCategories] = await Promise.all([
        this.firebaseService.getChurchById(this.churchId),
        this.firebaseService.getTopics(this.churchId),
        this.firebaseService.getCourseCategories(this.churchId)
      ]);

      this.church = churchData;
      console.log('🏛️ Church data:', this.church);
      console.log(`📊 Loaded ${allTopics.length} topics and ${allCategories.length} categories`);
      console.log('🏷️ Topics:', allTopics);
      console.log('📚 Categories:', allCategories);

      // If we have topics, organize them regardless of category IDs
      if (allTopics.length > 0) {
        console.log('🏷️ Organizing categories under topics...');
        
        // Filter categories based on categoryIds if provided
        let filteredCategories = allCategories;
        if (this.categoryIds.length > 0) {
          filteredCategories = allCategories.filter(category => 
            this.categoryIds.includes(category.id)
          );
          console.log(`📋 Filtered ${filteredCategories.length} categories from ${allCategories.length} total`);
        } else {
          console.log(`📋 Using all ${filteredCategories.length} categories`);
        }
        
        // Organize categories under topics
        this.topics = allTopics.map(topic => {
          // Find categories that belong to this topic
          const topicCategories = filteredCategories.filter(category => 
            topic.categories && topic.categories.includes(category.id)
          );
          
          console.log(`🏷️ Topic "${topic.name}" has ${topicCategories.length} categories:`, topicCategories.map(c => c.name));
          
          return {
            ...topic,
            categoriesData: topicCategories // Store actual category data
          };
        });
        
        // Find categories that don't belong to any topic (orphaned categories)
        const categoriesInTopics = this.topics.flatMap(topic => 
          topic.categoriesData.map((cat: any) => cat.id)
        );
        const orphanedCategories = filteredCategories.filter(category => 
          !categoriesInTopics.includes(category.id)
        );
        
        console.log('🏷️ Orphaned categories (not in any topic):', orphanedCategories.length, orphanedCategories.map(c => c.name));
        
        // If there are orphaned categories, create a default topic for them
        if (orphanedCategories.length > 0) {
          this.topics.push({
            id: 'orphaned',
            name: 'Other Categories',
            description: 'Categories not assigned to any topic',
            categoriesData: orphanedCategories,
            isOrphaned: true
          });
        }
        
        console.log(`📋 Final organization: ${this.topics.length} topics`);
        this.topics.forEach(topic => {
          console.log(`  📋 Topic "${topic.name}": ${topic.categoriesData.length} categories`);
        });
        
      } else {
        console.log('📋 No topics found, showing categories directly');
        console.log('🔍 Will check if categories should be filtered...');
        
        // Filter categories based on categoryIds if provided
        if (this.categoryIds.length > 0) {
          this.categories = allCategories.filter(category => 
            this.categoryIds.includes(category.id)
          );
          console.log(`📋 Filtered categories: ${this.categories.length}/${allCategories.length}`);
        } else {
          this.categories = allCategories;
          console.log(`📋 Using all categories: ${this.categories.length}`);
        }
      }
      
    } catch (error) {
      console.error('❌ Error loading categories:', error);
      console.error('❌ Error details:', error);
      this.error = 'Failed to load course categories. Please try again.';
    } finally {
      this.loading = false;
      console.log('✅ Loading complete. Final state:');
      console.log(`  Topics: ${this.topics.length}`);
      console.log(`  Categories: ${this.categories.length}`);
    }
  }

  onCategoryClick(category: any) {
    console.log('📚 Category clicked:', category.name);
    // Navigate to subcategories page for this category
    this.navCtrl.navigateForward(['/church', this.churchId, 'course-subcategories', category.id]);
  }

  onSubcategoryClick(category: any, subcategory: any) {
    console.log('📑 Subcategory clicked:', `${category.name} > ${subcategory.name}`);
    // Navigate to subcategory detail page
    this.navCtrl.navigateForward(['/church', this.churchId, 'subcategory-detail', category.id, subcategory.id]);
  }

  selectTopic(topic: any) {
    console.log('🏷️ Topic selected:', topic.name);
    // Instead of filtering to just one topic, we could scroll to it or highlight it
    // For now, let's just log the selection - all topics and their categories remain visible
    console.log('🏷️ Topic has', topic.categoriesData?.length || 0, 'categories');
  }

  goBack() {
    this.navCtrl.back();
  }

  // Helper method for template
  getCategoryNames(categories: any[]): string {
    if (!categories || categories.length === 0) return '';
    return categories.map(c => c.name).join(', ');
  }

  /**
   * Get church banner URL
   */
  getChurchBannerUrl(): string {
    if (!this.church?.banner) return '';
    return this.firebaseService.getFullImageUrl(this.church.banner);
  }

  /**
   * Get church logo URL
   */
  getChurchLogoUrl(): string {
    if (!this.church?.logo) return '';
    return this.firebaseService.getFullImageUrl(this.church.logo);
  }

  // Get category image URL
  getCategoryImageUrl(category: any): string {
    // Check multiple possible field names for category images
    const possibleImageFields = ['image', 'background', 'imageUrl', 'picture', 'photo'];
    let imageValue = null;
    
    for (const field of possibleImageFields) {
      if (category?.[field]) {
        imageValue = category[field];
        break;
      }
    }
    
    // If no category image, try to use the first subcategory's image
    if (!imageValue && category?.subcategories?.length > 0) {
      for (const subcategory of category.subcategories) {
        for (const field of possibleImageFields) {
          if (subcategory?.[field]) {
            imageValue = subcategory[field];
            break;
          }
        }
        if (imageValue) break; // Found an image, stop looking
      }
    }
    
    if (!imageValue) {
      return '';
    }
    
    return this.firebaseService.getFullImageUrl(imageValue);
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
