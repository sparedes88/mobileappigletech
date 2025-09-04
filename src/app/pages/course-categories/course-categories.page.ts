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
  cardType: string = ''; // New property to track the type of view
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
    this.cardType = this.route.snapshot.paramMap.get('cardType') || '';
    const categoryIdsParam = this.route.snapshot.paramMap.get('categoryIds') || '';
    this.categoryIds = categoryIdsParam ? categoryIdsParam.split(',') : [];
    
    // Set card label based on cardType
    switch(this.cardType) {
      case 'topic-categories':
        this.cardLabel = 'Topic Categories';
        break;
      case 'category-subcategories':
        this.cardLabel = 'Subcategories';
        break;
      default:
        this.cardLabel = 'Course Categories';
    }
    
    // Get card label from query parameters (override if provided)
    this.route.queryParams.subscribe(params => {
      if (params['cardLabel']) {
        this.cardLabel = params['cardLabel'];
      }
      console.log('📚 Card Label:', this.cardLabel);
    });
    
    console.log('📚 Course Categories Page - Church ID:', this.churchId);
    console.log('📚 Course Categories Page - Card Type:', this.cardType);
    console.log('📚 Course Categories Page - Category IDs:', this.categoryIds);
    
    this.loadCategories();
  }

  async loadCategories() {
    try {
      this.loading = true;
      this.topics = [];
      this.categories = [];
      this.church = null;

      // Load church data first
      this.church = await this.firebaseService.getChurchById(this.churchId);
      console.log('🏛️ Church data:', this.church);

      // Load all topics and categories
      this.topics = await this.firebaseService.getTopics(this.churchId);
      this.categories = await this.firebaseService.getCourseCategories(this.churchId);

    } catch (error) {
      console.error('❌ Error loading data:', error);
      this.error = 'Failed to load data. Please try again.';
    } finally {
      this.loading = false;
    }
  }

  // Load categories within a specific topic
  async loadTopicCategories() {
    console.log('🏷️ Loading categories for specific topic...');
    
    const [allTopics, allCategories] = await Promise.all([
      this.firebaseService.getTopics(this.churchId),
      this.firebaseService.getCourseCategories(this.churchId)
    ]);

    // Filter categories based on the provided category IDs
    let filteredCategories = allCategories;
    if (this.categoryIds.length > 0) {
      filteredCategories = allCategories.filter(category => 
        this.categoryIds.includes(category.id)
      );
    }

    // For topic-categories view, just show the filtered categories
    this.categories = filteredCategories;
    console.log(`📚 Showing ${this.categories.length} categories`);
  }

  // Load subcategories within a specific category
  async loadCategorySubcategories() {
    console.log('📚 Loading subcategories for specific category...');
    
    if (this.categoryIds.length > 0) {
      const categoryId = this.categoryIds[0]; // Take the first category ID
      const allCategories = await this.firebaseService.getCourseCategories(this.churchId);
      
      // Find the specific category and show its subcategories
      const category = allCategories.find(cat => cat.id === categoryId);
      if (category) {
        this.categories = [category]; // Show just this category with its subcategories
        console.log(`📑 Showing category with ${category.subcategories?.length || 0} subcategories`);
      }
    }
  }

  // Load default view (topics organized view)
  async loadDefaultView() {
    const [allTopics, allCategories] = await Promise.all([
      this.firebaseService.getTopics(this.churchId),
      this.firebaseService.getCourseCategories(this.churchId)
    ]);

    console.log(`📊 Loaded ${allTopics.length} topics and ${allCategories.length} categories`);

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
    
    console.log('📊 Final Data Summary:');
    console.log(`  Topics: ${this.topics.length}`);
    console.log(`  Categories: ${this.categories.length}`);
  }

  onTopicClick(topic: any) {
    console.log('🏷️ Topic clicked:', topic.name);
    // Navigate to categories within this topic using the same template
    const topicCategoryIds = topic.categoriesData?.map((cat: any) => cat.id) || [];
    this.navCtrl.navigateForward(['/church', this.churchId, 'card', 'topic-categories', topicCategoryIds.join(',')]);
  }

  onCategoryClick(category: any) {
    console.log('📚 Category clicked:', category.name);
    // Navigate to subcategories within this category using the same template
    this.navCtrl.navigateForward(['/church', this.churchId, 'card', 'category-subcategories', category.id]);
  }

  onSubcategoryClick(category: any, subcategory: any) {
    console.log('📑 Subcategory clicked:', `${category.name} > ${subcategory.name}`);
    // Navigate to subcategory detail page
    this.navCtrl.navigateForward(['/church', this.churchId, 'subcategory-detail', category.id, subcategory.id]);
  }

  selectTopic(topic: any) {
    console.log('🏷️ Topic selected:', topic.name);
    console.log('🏷️ Topic has', topic.categoriesData?.length || 0, 'categories');
  }

  goBack() {
    this.navCtrl.back();
  }

  // Helper method for template
  getCategoryNames(categories: any[]): string {
    if (!categories || categories.length === 0) return '';
    return categories.map(cat => cat.name).join(', ');
  }

  // Helper methods for church header (replicated from church-detail)
  getChurchBannerUrl(): string {
    if (!this.church) return '';
    
    // Check for banner in church data
    if (this.church.banner) {
      return this.church.banner;
    }
    
    return '';
  }

  getChurchLogoUrl(): string {
    if (!this.church) return '';
    
    // Check for logo in church data
    if (this.church.logo) {
      return this.church.logo;
    }
    
    return '';
  }

  onImageError(event: any, fallbackIcon: string) {
    console.log('Image failed to load, hiding image');
    const img = event.target;
    img.style.display = 'none';
    
    // Show fallback icon
    const container = img.parentElement;
    if (container) {
      container.classList.add('show-fallback-icon');
      const icon = container.querySelector('ion-icon');
      if (icon) {
        icon.setAttribute('name', fallbackIcon);
      }
    }
  }

  // Helper method to get category image URL
  getCategoryImageUrl(category: any): string {
    if (!category) {
      console.log('getCategoryImageUrl: category is null/undefined');
      return '';
    }
    
    console.log('getCategoryImageUrl for category:', category.name, {
      hasImage: !!category.image,
      hasImageUrl: !!category.imageUrl,
      image: category.image,
      imageUrl: category.imageUrl
    });
    
    // Check for image in category data
    if (category.image) {
      return category.image;
    }
    
    // Check for imageUrl in category data
    if (category.imageUrl) {
      return category.imageUrl;
    }
    
    console.log('getCategoryImageUrl: no image found for category:', category.name);
    return '';
  }

  // Helper method to get subcategory image URL
  getSubcategoryImageUrl(subcategory: any): string {
    if (!subcategory) return '';
    
    // Check for image in subcategory data
    if (subcategory.image) {
      return subcategory.image;
    }
    
    // Check for imageUrl in subcategory data
    if (subcategory.imageUrl) {
      return subcategory.imageUrl;
    }
    
    return '';
  }

  getTopicImageUrl(topic: any): string {
    if (!topic) return '';
    if (topic.image) return topic.image;
    if (topic.imageUrl) return topic.imageUrl;
    return '';
  }
}
