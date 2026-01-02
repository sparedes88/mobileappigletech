import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { NavController } from '@ionic/angular';
import { FirebaseService } from '../../services/firebase.service';
import { AppSettingsService } from 'src/app/services/app-settings.service';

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
    private firebaseService: FirebaseService,
    private appSettingsService: AppSettingsService,
    private router: Router
  ) {}

  ngOnInit() {
    console.log('🚀 Course Categories Page - Initializing...');
    
    // Subscribe to route parameter changes (important for when component is reused)
    this.route.paramMap.subscribe(params => {
      console.log('🔄 Route parameters changed:', params);
      
      // Get route parameters
      this.churchId = params.get('churchId') || '';
      this.cardType = params.get('cardType') || '';
      const categoryIdsParam = params.get('categoryIds') || '';
      this.categoryIds = categoryIdsParam ? categoryIdsParam.split(',') : [];
      
      // Save churchId to settings for back navigation from profile
      if (this.churchId) {
        const settings = this.appSettingsService.getSettings();
        settings.lastChurchId = this.churchId;
        this.appSettingsService.saveSettings(settings);
      }
      
      console.log('🏛️ Church ID:', this.churchId);
      console.log('🏷️ Card Type:', this.cardType);
      console.log('📋 Category IDs:', this.categoryIds);
      console.log('📋 Category IDs param:', categoryIdsParam);
      
      // Set card label based on cardType
      switch(this.cardType) {
        case 'topic-categories':
          this.cardLabel = 'Topic Categories';
          break;
        case 'category-subcategories':
          this.cardLabel = 'Subcategories';
          console.log('🔥 DEBUG: Card type is category-subcategories, expecting to show subcategories');
          break;
        default:
          this.cardLabel = 'Course Categories';
      }
      
      // Load data based on new parameters
      this.loadCategories();
    });
    
    // Get card label from query parameters (override if provided)
    this.route.queryParams.subscribe(params => {
      if (params['cardLabel']) {
        this.cardLabel = params['cardLabel'];
      }
      console.log('📚 Card Label:', this.cardLabel);
    });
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

      // Use church name in header when available
      if (this.church?.nombre) {
        this.cardLabel = this.church.nombre;
      }

      // Handle different card types
      switch(this.cardType) {
        case 'topic-categories':
          console.log('🏷️ Loading topic categories...');
          await this.loadTopicCategories();
          break;
        case 'category-subcategories':
          console.log('📚 Loading category subcategories...');
          console.log('🔥 DEBUG: About to call loadCategorySubcategories with categoryIds:', this.categoryIds);
          await this.loadCategorySubcategories();
          console.log('🔥 DEBUG: loadCategorySubcategories completed');
          break;
        default:
          console.log('📋 Loading default view...');
          await this.loadDefaultView();
          break;
      }

      // Log the final data that will be rendered
      console.log('📊 ===== FINAL DATA READY FOR RENDERING =====');
      console.log(`📊 Topics: ${this.topics.length}`);
      console.log(`📊 Categories: ${this.categories.length}`);
      if (this.categories.length > 0) {
        this.categories.forEach((cat, index) => {
          const imageUrl = this.getCategoryImageUrl(cat);
          console.log(`  [${index + 1}] ${cat.name} - Image: ${imageUrl ? '✅ ' + imageUrl : '❌ NO IMAGE'}`);
          if (cat.subcategories?.length > 0) {
            cat.subcategories.forEach((sub: any, subIndex: number) => {
              const subImageUrl = this.getSubcategoryImageUrl(sub);
              console.log(`      [${subIndex + 1}] ${sub.name} - Image: ${subImageUrl ? '✅ ' + subImageUrl : '❌ NO IMAGE'}`);
            });
          }
        });
      }
      console.log('📊 ==========================================');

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
    console.log('🏷️ Card type:', this.cardType);
    console.log('🏷️ Category IDs from route:', this.categoryIds);
    
    const [allTopics, allCategories] = await Promise.all([
      this.firebaseService.getTopics(this.churchId),
      this.firebaseService.getCourseCategories(this.churchId)
    ]);

    console.log('🏷️ All topics loaded:', allTopics.length);
    console.log('🏷️ All categories loaded:', allCategories.length);

    // Filter categories based on the provided category IDs
    let filteredCategories = allCategories;
    if (this.categoryIds.length > 0) {
      filteredCategories = allCategories.filter(category => 
        this.categoryIds.includes(category.id)
      );
      console.log('🏷️ Filtered categories:', filteredCategories.length, filteredCategories.map(c => c.name));
    } else {
      console.log('🏷️ No category IDs provided, showing all categories');
    }

    // For topic-categories view, just show the filtered categories
    this.categories = filteredCategories;
    console.log(`📚 Showing ${this.categories.length} categories`);
    
    // Debug: Check each category's structure
    this.categories.forEach((cat: any, index: number) => {
      console.log(`🔍 DEBUG: Category ${index + 1}:`, {
        id: cat.id,
        name: cat.name,
        hasSubcategories: !!cat.subcategories,
        subcategoryCount: cat.subcategories?.length || 0,
        subcategories: cat.subcategories?.map((sub: any) => ({ id: sub.id, name: sub.name })) || []
      });
    });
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
        console.log('🔥 DEBUG: Category details:', {
          id: category.id,
          name: category.name,
          subcategoriesCount: category.subcategories?.length || 0,
          subcategories: category.subcategories?.map((sub: any) => ({ id: sub.id, name: sub.name })) || []
        });
      } else {
        console.log('❌ Category not found with ID:', categoryId);
        console.log('🔥 DEBUG: Available categories:', allCategories.map(cat => ({ id: cat.id, name: cat.name, subCount: cat.subcategories?.length || 0 })));
      }
    } else {
      console.log('❌ No category IDs provided for subcategories view');
    }
  }

  // Load default view (show all categories on first page)
  async loadDefaultView() {
    const allCategories = await this.firebaseService.getCourseCategories(this.churchId);

    console.log(`📊 Loaded ${allCategories.length} categories`);
    console.log('📋 Displaying all categories directly on first page');
    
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
    
    // Sort categories by order if they have an order property
    this.categories.sort((a, b) => (a.order || 0) - (b.order || 0));
    
    console.log('📊 Final Data Summary:');
    console.log(`  Categories: ${this.categories.length}`);
    this.categories.forEach((cat, index) => {
      console.log(`  ${index + 1}. ${cat.name} (order: ${cat.order || 'not set'})`);
    });
  }

  onTopicClick(topic: any, event?: Event) {
    console.log('🏷️ Topic clicked:', topic);
    console.log('🏷️ Topic categoriesData:', topic.categoriesData);
    console.log('🏷️ Topic has categories:', topic.categories);
    
    if (event) {
      event.stopPropagation();
      event.preventDefault();
    }
    
    // Navigate to categories within this topic using the same template
    const topicCategoryIds = topic.categoriesData?.map((cat: any) => cat.id) || [];
    console.log('🏷️ Topic category IDs:', topicCategoryIds);
    
    if (topicCategoryIds.length === 0) {
      console.log('🏷️ No categories found for this topic');
      return;
    }
    
    console.log('🏷️ Navigating to topic categories:', topicCategoryIds.join(','));
    this.navCtrl.navigateForward(['/church', this.churchId, 'card', 'topic-categories', topicCategoryIds.join(',')]);
  }

  onCategoryClick(category: any, event?: Event) {
    console.log('� DEBUG: onCategoryClick triggered!');
    console.log('🔥 DEBUG: Event object:', event);
    console.log('🔥 DEBUG: Category object:', category);
    console.log('🔥 DEBUG: Category name:', category?.name);
    console.log('🔥 DEBUG: Category ID:', category?.id);
    console.log('🔥 DEBUG: Category has subcategories:', !!category?.subcategories);
    console.log('🔥 DEBUG: Number of subcategories:', category?.subcategories?.length || 0);

    if (event) {
      console.log('🔥 DEBUG: Stopping event propagation and preventing default');
      event.stopPropagation();
      event.preventDefault();
    } else {
      console.log('🔥 DEBUG: No event object provided');
    }

    // Check if category has subcategories
    if (!category?.subcategories || category.subcategories.length === 0) {
      console.log('🔥 DEBUG: Category has no subcategories, cannot navigate');
      return;
    }

    console.log('🔥 DEBUG: Category has subcategories, proceeding with navigation');

    // Navigate to subcategories within this category using the same template
    const navigationPath = ['/church', this.churchId, 'card', 'category-subcategories', category.id];
    console.log('� DEBUG: Navigation path:', navigationPath);
    console.log('🔥 DEBUG: Church ID:', this.churchId);
    console.log('🔥 DEBUG: Category ID for navigation:', category.id);

    try {
      console.log('🔥 DEBUG: Attempting navigation...');
      this.navCtrl.navigateForward(navigationPath);
      console.log('🔥 DEBUG: Navigation method called successfully');
    } catch (error) {
      console.error('🔥 DEBUG: Navigation failed with error:', error);
    }
  }

  // Debug method to log category rendering
  debugCategoryRender() {
    console.log('🔍 DEBUG: Rendering categories section with', this.categories?.length || 0, 'categories');
    if (this.categories && this.categories.length > 0) {
      this.categories.forEach((cat: any, index: number) => {
        console.log(`🔍 DEBUG: Category ${index + 1} in template:`, {
          id: cat.id,
          name: cat.name,
          hasSubcategories: !!cat.subcategories,
          subcategoryCount: cat.subcategories?.length || 0
        });
      });
    }
  }

  // Debug method to log subcategory rendering
  debugSubcategoryRender(category: any) {
    console.log('🔍 DEBUG: Rendering subcategories for category:', category.name, {
      categoryId: category.id,
      hasSubcategories: !!category.subcategories,
      subcategoryCount: category.subcategories?.length || 0,
      subcategories: category.subcategories?.map((sub: any) => ({ id: sub.id, name: sub.name })) || []
    });
  }

  onSubcategoryClick(category: any, subcategory: any, event?: Event) {
    console.log('📑 Subcategory clicked:', `${category.name} > ${subcategory.name}`);
    if (event) {
      event.stopPropagation();
      event.preventDefault();
    }
    
    // Navigate to subcategory detail page
    console.log('📑 Navigating to subcategory detail:', category.id, subcategory.id);
    this.navCtrl.navigateForward(['/church', this.churchId, 'subcategory-detail', category.id, subcategory.id]);
  }

  selectTopic(topic: any) {
    console.log('🏷️ Topic selected:', topic.name);
    console.log('🏷️ Topic has', topic.categoriesData?.length || 0, 'categories');
  }

  goBack() {
    this.navCtrl.back();
  }

  goToProfileOrLogin() {
    const user = this.appSettingsService.getUser?.();

    if (user) {
      // Save lastChurchId to settings for back navigation
      if (this.churchId) {
        const settings = this.appSettingsService.getSettings();
        settings.lastChurchId = this.churchId;
        this.appSettingsService.saveSettings(settings);
      }

      // Navigate to profile carrying churchId so back returns here
      // Use navigateByUrl to force URL update
      const url = this.churchId ? `/profile?churchId=${this.churchId}` : '/profile';
      this.router.navigateByUrl(url, { replaceUrl: false });
    } else {
      // Go to login with redirect back to this page and churchId
      this.router.navigate(['/login'], {
        queryParams: {
          redirect: this.router.url,
          churchId: this.churchId || undefined,
        },
      });
    }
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
    const img = event.target;
    const imgSrc = img.src;
    console.error(`❌ Image failed to load: ${imgSrc}`);
    
    // Mark the card as having an image error so the gradient shows
    const card = img.closest('ion-card');
    if (card) {
      card.classList.add('image-error');
    }
    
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
      return '';
    }
    
    // Check for imageUrls array (Firebase structure)
    if (category.imageUrls && Array.isArray(category.imageUrls) && category.imageUrls.length > 0) {
      console.log('📸 Category image URL (from imageUrls array):', category.imageUrls[0]);
      return category.imageUrls[0];
    }
    
    // Fallback: Check for single image property
    if (category.image) {
      console.log('📸 Category image URL (from image property):', category.image);
      return category.image;
    }
    
    // Fallback: Check for imageUrl property
    if (category.imageUrl) {
      console.log('📸 Category image URL (from imageUrl property):', category.imageUrl);
      return category.imageUrl;
    }
    
    console.warn('⚠️ No image URL found for category:', category.name);
    return '';
  }

  // Helper method to get subcategory image URL
  getSubcategoryImageUrl(subcategory: any): string {
    if (!subcategory) return '';
    
    // Check for imageUrls array (Firebase structure)
    if (subcategory.imageUrls && Array.isArray(subcategory.imageUrls) && subcategory.imageUrls.length > 0) {
      console.log('📸 Subcategory image URL (from imageUrls array):', subcategory.imageUrls[0]);
      return subcategory.imageUrls[0];
    }
    
    // Fallback: Check for single image property
    if (subcategory.image) {
      console.log('📸 Subcategory image URL (from image property):', subcategory.image);
      return subcategory.image;
    }
    
    // Fallback: Check for imageUrl property
    if (subcategory.imageUrl) {
      console.log('📸 Subcategory image URL (from imageUrl property):', subcategory.imageUrl);
      return subcategory.imageUrl;
    }
    
    console.warn('⚠️ No image URL found for subcategory:', subcategory.name);
    return '';
  }

  getTopicImageUrl(topic: any): string {
    if (!topic) return '';
    
    // Check for imageUrls array (Firebase structure)
    if (topic.imageUrls && Array.isArray(topic.imageUrls) && topic.imageUrls.length > 0) {
      console.log('📸 Topic image URL (from imageUrls array):', topic.imageUrls[0]);
      return topic.imageUrls[0];
    }
    
    // Fallback: Check for single image property
    if (topic.image) {
      console.log('📸 Topic image URL (from image property):', topic.image);
      return topic.image;
    }
    
    // Fallback: Check for imageUrl property
    if (topic.imageUrl) {
      console.log('📸 Topic image URL (from imageUrl property):', topic.imageUrl);
      return topic.imageUrl;
    }
    
    console.warn('⚠️ No image URL found for topic:', topic.name);
    return '';
  }
}
