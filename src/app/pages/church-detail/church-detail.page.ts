import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { AlertController, ModalController, NavController } from '@ionic/angular';
import { FirebaseService, Church, EventInstance } from 'src/app/services/firebase.service';
import { AppSettingsService } from 'src/app/services/app-settings.service';
import { Auth } from '@angular/fire/auth';

export interface QuickCard {
  id: string;
  label: string;
  path: string;
  background?: string;
  order: number;
  hideText: boolean;
  
  // Image loading state
  imageError?: boolean;
  
  // Horizontal scrolling
  horizontalScroll?: boolean;
  horizontalGroupId?: string;
  horizontalPosition?: number;
  
  // Type-specific fields
  categoryIds?: string[];
  subcategoryIds?: string[];
  categorySelections?: { categoryId: string; subcategoryIds: string[] }[];
  externalUrl?: string;
  categoryId?: string;
  subcategoryId?: string;
  
  // Metadata
  createdAt?: any;
  updatedAt?: any;
}

export interface CardGroup {
  type: 'vertical' | 'horizontal';
  order: number;
  orderValue?: number;
  cards?: QuickCard[];
  groupId?: string;
}

@Component({
  selector: 'app-church-detail',
  templateUrl: './church-detail.page.html',
  styleUrls: ['./church-detail.page.scss'],
})
export class ChurchDetailPage implements OnInit {

  church: Church | null = null;
  quickCards: QuickCard[] = [];
  cardGroups: CardGroup[] = [];
  loading = true;
  error: string | null = null;

  private readonly AVAILABLE_PAGES = [
    { value: "bible", label: "📖 Bible" },
    { value: "mi-perfil", label: "👤 Mi Perfil" },
    { value: "chatv2", label: "💬 Chat" },
    { value: "course-categories", label: "📚 Course Categories" },
    { value: "course-subcategory", label: "📖 Course Subcategory" },
    { value: "external-link", label: "🔗 External Link" },
    { value: "category-detail", label: "📋 Category Detail" },
    { value: "subcategory-detail", label: "📑 Subcategory Detail" },
  ];

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private firebaseService: FirebaseService,
    private alertCtrl: AlertController,
    private app_settings_service: AppSettingsService,
    private auth: Auth,
    private nav_ctrl: NavController
  ) { }

  navigateToProfile() {
    // Check user authentication status in real-time from both localStorage and Firebase Auth
    const user = this.app_settings_service.getUser();
    const firebaseUser = this.auth.currentUser;
    
    console.log('🔍 Profile button clicked');
    console.log('📦 LocalStorage user:', user ? 'Found' : 'Not found');
    console.log('🔥 Firebase Auth user:', firebaseUser ? 'Found' : 'Not found');
    
    // User is authenticated if EITHER localStorage has user OR Firebase Auth has user
    if (user || firebaseUser) {
      // User is logged in, go directly to profile with church context
      console.log('✅ User is authenticated, navigating to profile');

      const churchId = this.route.snapshot.paramMap.get('churchId') || (this.church as any)?.idIglesia || (this.church as any)?.idOrganization;

      // Save lastChurchId to settings for back navigation
      if (churchId) {
        const settings = this.app_settings_service.getSettings();
        settings.lastChurchId = churchId;
        this.app_settings_service.saveSettings(settings);
      }

      // Use router.navigateByUrl to force URL change
      const url = churchId ? `/profile?churchId=${churchId}` : '/profile';
      this.router.navigateByUrl(url, { replaceUrl: false });
    } else {
      // User not logged in, go to login with redirect
      console.log('🔐 User not authenticated, navigating to login with redirect');
      this.router.navigate(['/login'], {
        queryParams: { redirect: this.router.url }
      });
    }
  }

  async ngOnInit() {
    const churchId = this.route.snapshot.paramMap.get('churchId');
    if (churchId) {
      // Save churchId to settings for back navigation from profile
      const settings = this.app_settings_service.getSettings();
      settings.lastChurchId = churchId;
      this.app_settings_service.saveSettings(settings);
      
      await this.loadChurchData(churchId);
    } else {
      this.error = 'Church ID not provided';
      this.loading = false;
    }
  }

  /**
   * Load church data and quick cards
   */
  async loadChurchData(churchId: string) {
    try {
      console.log(`🏛️ Loading church data for: ${churchId}`);
      
      // Load church basic info
      this.church = await this.firebaseService.getChurchById(churchId);
      
      if (!this.church) {
        this.error = 'Church not found';
        this.loading = false;
        return;
      }

      // Load quick cards with enhanced logging
      this.quickCards = await this.firebaseService.getChurchQuickCards(churchId);
      console.log(`✅ Loaded ${this.quickCards.length} quick cards`);

      // Load course categories if any cards reference them
      const cardsWithCategories = this.quickCards.filter((card: any) => 
        card.categoryId || card.categorySelections || 
        card.path === 'course-categories' || card.path === 'course-subcategory'
      );
      
      if (cardsWithCategories.length > 0) {
        console.log(`📚 Found ${cardsWithCategories.length} cards with category references, loading categories...`);
        try {
          const categories = await this.firebaseService.getCourseCategories(churchId);
          console.log(`✅ Loaded ${categories.length} course categories for reference`);
          
          // Store categories for navigation use
          (this as any).courseCategories = categories;
        } catch (categoryError) {
          console.warn('⚠️ Failed to load course categories:', categoryError);
        }
      }
      
      // Organize cards into groups
      this.organizeCards();
      
      this.loading = false;
    } catch (error) {
      console.error('❌ Error loading church data:', error);
      this.error = 'Failed to load church data';
      this.loading = false;
    }
  }

  /**
   * Organize cards into vertical and horizontal groups
   */
  private organizeCards() {
    const groups: { [key: string]: CardGroup } = {};
    const verticalCards: QuickCard[] = [];

    // Separate cards into groups
    this.quickCards.forEach(card => {
      if (card.horizontalScroll && card.horizontalGroupId) {
        const groupId = card.horizontalGroupId;
        
        if (!groups[groupId]) {
          groups[groupId] = {
            type: 'horizontal',
            order: card.order,
            orderValue: card.order,
            cards: [],
            groupId: groupId
          };
        }
        
        groups[groupId].cards!.push(card);
        // Update group order to be the minimum order of its cards
        groups[groupId].orderValue = Math.min(groups[groupId].orderValue!, card.order);
      } else {
        verticalCards.push(card);
      }
    });

    // Sort cards within horizontal groups by horizontalPosition
    Object.values(groups).forEach(group => {
      if (group.cards) {
        group.cards.sort((a, b) => (a.horizontalPosition || 0) - (b.horizontalPosition || 0));
      }
    });

    // Create final card groups array
    this.cardGroups = [];

    // Add all vertical cards as one group if any exist
    if (verticalCards.length > 0) {
      verticalCards.sort((a, b) => a.order - b.order);
      this.cardGroups.push({
        type: 'vertical' as const,
        order: Math.min(...verticalCards.map(card => card.order)),
        cards: verticalCards
      });
    }

    // Add horizontal groups
    this.cardGroups.push(...Object.values(groups));

    // Sort all groups by order (lowest to highest)
    this.cardGroups.sort((a, b) => {
      const orderA = a.type === 'vertical' ? a.order : (a.orderValue || a.order);
      const orderB = b.type === 'vertical' ? b.order : (b.orderValue || b.order);
      return orderA - orderB;
    });

    console.log('📋 Organized cards into groups:', this.cardGroups);
    console.log('📊 Total vertical cards:', verticalCards.length);
    console.log('📊 Total horizontal groups:', Object.keys(groups).length);
  }

  /**
   * Handle card click navigation with comprehensive routing logic
   */
  async handleCardClick(card: any) {
    console.log('🎯 Card clicked:', card.label, '(', card.path, ')');
    
    // Log detailed card information for debugging
    if (card.categoryId || card.categorySelections) {
      console.log('📋 Card category info:', {
        categoryId: card.categoryId,
        subcategoryId: card.subcategoryId,
        categorySelections: card.categorySelections,
        categoryIds: card.categoryIds,
        subcategoryIds: card.subcategoryIds
      });
    }

    if (!card.path) {
      console.warn('⚠️ Card has no path defined:', card);
      
      // Special handling for Bible cards that don't have a path
      if (card.label && card.label.toLowerCase().includes('bible')) {
        console.log('📖 Found Bible card without path, showing coming soon message');
        await this.showComingSoonAlert('Bible', 'The Bible feature is coming soon!');
        return;
      }
      return;
    }

    // Handle external link type
    if (card.path === 'external-link') {
      if (!card.externalUrl) {
        console.warn('⚠️ External link card has no URL:', card);
        return;
      }
      console.log('🔗 Opening external URL:', card.externalUrl);
      window.open(card.externalUrl, '_blank');
      return;
    }

    // Handle category detail type - show detailed info about the category
    if (card.path === 'category-detail') {
      if (!card.categoryId) {
        console.warn('⚠️ Category detail card has no categoryId:', card);
        return;
      }
      
      // Try to find category details from loaded data
      const categories = (this as any).courseCategories || [];
      const category = categories.find((cat: any) => cat.id === card.categoryId);
      
      if (category) {
        console.log('📋 Category detail for:', category.name, `(${category.subcategories?.length || 0} subcategories)`);
        await this.showComingSoonAlert(
          `${category.name} - Category Detail`, 
          `Category detail view for "${category.name}" is coming soon!\n\nThis category has ${category.subcategories?.length || 0} subcategories.`
        );
      } else {
        await this.showComingSoonAlert('Course Categories', 'Category detail view is coming soon!');
      }
      return;
    }

    // Handle subcategory detail type - show detailed info about the subcategory
    if (card.path === 'subcategory-detail') {
      if (!card.categoryId || !card.subcategoryId) {
        console.warn('⚠️ Subcategory detail card missing required IDs:', card);
        return;
      }
      
      // Try to find subcategory details from loaded data
      const categories = (this as any).courseCategories || [];
      const category = categories.find((cat: any) => cat.id === card.categoryId);
      const subcategory = category?.subcategories?.find((sub: any) => sub.id === card.subcategoryId);
      
      if (category && subcategory) {
        console.log('📑 Subcategory detail for:', `${category.name} > ${subcategory.name}`);
        await this.showComingSoonAlert(
          `${subcategory.name} - Subcategory Detail`, 
          `Subcategory detail view for "${subcategory.name}" in "${category.name}" is coming soon!`
        );
      } else {
        await this.showComingSoonAlert('Course Subcategories', 'Subcategory detail view is coming soon!');
      }
      return;
    }

    // Handle Bible page type
    if (card.path === 'bible') {
      console.log('📖 Bible feature coming soon');
      await this.showComingSoonAlert('Bible', 'The Bible feature is coming soon!');
      return;
    }

    // Handle course-subcategory type - show info about selected categories/subcategories
    if (card.path === 'course-subcategory') {
      const categories = (this as any).courseCategories || [];
      let detailMessage = 'Course subcategory view is coming soon!';
      
      if (card.categorySelections && card.categorySelections.length > 0) {
        const selectionDetails = card.categorySelections.map((selection: any) => {
          const category = categories.find((cat: any) => cat.id === selection.categoryId);
          const subcategoryNames = selection.subcategoryIds?.map((subId: string) => {
            const subcategory = category?.subcategories?.find((sub: any) => sub.id === subId);
            return subcategory?.name || subId;
          }) || [];
          
          return `${category?.name || selection.categoryId}: ${subcategoryNames.join(', ')}`;
        });
        
        detailMessage = `This card will show courses from:\n\n${selectionDetails.join('\n')}\n\nFeature coming soon!`;
      }
      
      console.log('📖 Course subcategory feature coming soon');
      await this.showComingSoonAlert('Course Subcategories', detailMessage);
      return;
    }

    // Handle course-categories type - navigate to course categories page
    if (card.path === 'course-categories') {
      const categories = (this as any).courseCategories || [];
      let categoryIds: string[] = [];
      
      if (card.categoryIds && card.categoryIds.length > 0) {
        categoryIds = card.categoryIds;
        const categoryNames = card.categoryIds.map((catId: string) => {
          const category = categories.find((cat: any) => cat.id === catId);
          return category?.name || catId;
        });
        
        console.log('📚 Navigating to course categories:', categoryNames.join(', '));
      } else {
        console.log('📚 Navigating to all course categories');
      }
      
      // Navigate to course categories page
      const categoryIdsParam = categoryIds.length > 0 ? categoryIds.join(',') : 'all';
      this.router.navigate(['/church', this.church?.id, 'course-categories', categoryIdsParam], {
        queryParams: { cardLabel: card.label }
      });
      return;
    }

    // Handle Mi Perfil (Profile) type
    if (card.path === 'mi-perfil') {
      console.log('👤 Profile feature coming soon');
      await this.showComingSoonAlert('Profile', 'Profile feature is coming soon!');
      return;
    }

    // Handle Chat type
    if (card.path === 'chatv2') {
      console.log('💬 Chat feature coming soon');
      await this.showComingSoonAlert('Chat', 'Chat feature is coming soon!');
      return;
    }

    // Handle Events type - show Firebase events
    if (card.path === 'events') {
      console.log('🎪 Loading events from Firebase...');
      await this.showChurchEvents();
      return;
    }

    // For any other card types, show coming soon
    console.log(`🚀 Feature "${card.path}" coming soon`);
    await this.showComingSoonAlert(card.label, `The ${card.label} feature is coming soon!`);
  }

  /**
   * Show a coming soon alert
   */
  private async showComingSoonAlert(title: string, message: string) {
    const alert = await this.alertCtrl.create({
      header: `${title} - Coming Soon!`,
      message: message,
      buttons: ['OK']
    });
    await alert.present();
  }

  /**
   * Show church events from Firebase
   */
  private async showChurchEvents() {
    if (!this.church?.idIglesia) {
      console.error('❌ No church ID available for events');
      await this.showComingSoonAlert('Events', 'Unable to load events. Church information not available.');
      return;
    }

    try {
      // Show loading (we'll use a simpler approach since AlertController doesn't support spinners)
      console.log('🔄 Loading events for church:', this.church.idIglesia);

      // Fetch events from Firebase
      const events = await this.firebaseService.getChurchEvents(this.church.idIglesia);

      if (events.length === 0) {
        await this.showNoEventsAlert();
        return;
      }

      // Show events in an alert
      await this.showEventsAlert(events);

    } catch (error) {
      console.error('❌ Error loading church events:', error);
      await this.showComingSoonAlert('Events', 'Sorry, there was an error loading events. Please try again later.');
    }
  }

  /**
   * Show no events available alert
   */
  private async showNoEventsAlert() {
    const alert = await this.alertCtrl.create({
      header: 'No Upcoming Events',
      message: `${this.church?.nombre} has no upcoming events scheduled at this time.`,
      buttons: ['OK']
    });
    await alert.present();
  }

  /**
   * Show events in a formatted alert
   */
  private async showEventsAlert(events: EventInstance[]) {
    const eventsText = events.slice(0, 10).map((event, index) => {
      // Format date from MM-DD-YYYY to readable format
      const dateParts = event.startDate.split('-');
      const eventDate = new Date(parseInt(dateParts[2]), parseInt(dateParts[0]) - 1, parseInt(dateParts[1]));
      const formattedDate = eventDate.toLocaleDateString('en-US', { 
        weekday: 'short', 
        month: 'short', 
        day: 'numeric' 
      });
      
      // Format time
      const timeFormat = event.startHour || '00:00';
      const [hours, minutes] = timeFormat.split(':');
      const eventTime = new Date();
      eventTime.setHours(parseInt(hours), parseInt(minutes));
      const formattedTime = eventTime.toLocaleTimeString('en-US', { 
        hour: 'numeric', 
        minute: '2-digit',
        hour12: true 
      });

      return `${index + 1}. ${event.title}\n   📅 ${formattedDate} at ${formattedTime}`;
    }).join('\n\n');

    const message = events.length > 10 
      ? `${eventsText}\n\n... and ${events.length - 10} more events`
      : eventsText;

    const alert = await this.alertCtrl.create({
      header: `Upcoming Events (${events.length})`,
      message: message,
      buttons: [
        {
          text: 'View All Events',
          handler: () => {
            // Navigate to full events page
            this.router.navigate(['/', this.church?.idIglesia, 'events']);
          }
        },
        {
          text: 'Close',
          role: 'cancel'
        }
      ]
    });
    await alert.present();
  }

  /**
   * Get card background image URL
   */
  getCardImageUrl(card: QuickCard): string {
    if (!card.background) return '';
    return this.firebaseService.getFullImageUrl(card.background);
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

  /**
   * Go back to search
   */
  goBack() {
    this.router.navigate(['/search']);
  }

  /**
   * Handle default navigation actions
   */
  handleDefaultNavigation(action: string) {
    if (!this.church?.idIglesia) return;
    
    switch (action) {
      case 'events':
        this.router.navigate(['/', this.church.idIglesia, 'events']);
        break;
      case 'login':
        this.router.navigate(['/login'], {
          queryParams: { redirect: `/church/${this.church.idIglesia}` }
        });
        break;
    }
  }

  /**
   * Hide an element when image fails to load
   */
  hideElement(event: any) {
    const element = event.target as HTMLElement;
    if (element) {
      element.style.display = 'none';
    }
  }

}
