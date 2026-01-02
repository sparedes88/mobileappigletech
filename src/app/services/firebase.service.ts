import { Injectable } from '@angular/core';
import { Firestore, collection, getDocs, query, where, orderBy, CollectionReference, DocumentData, doc, getDoc, addDoc } from '@angular/fire/firestore';
import { Auth, createUserWithEmailAndPassword, UserCredential } from '@angular/fire/auth';
import { Observable, from } from 'rxjs';
import { map } from 'rxjs/operators';

export interface Church {
  id: string;
  nombre: string;
  idIglesia: string;
  // Add other church properties as needed
  address?: string;
  city?: string;
  state?: string;
  denomination?: string;
  category?: string;
  logo?: string;
  banner?: string;
  description?: string;
}

export interface EventInstance {
  id: string;
  parentEventId: string;
  categoryId?: string;
  subcategoryId?: string;
  churchId: string;
  title: string;
  startDate: string; // MM-DD-YYYY format
  endDate: string; // MM-DD-YYYY format
  startHour: string; // HH:MM format
  endHour: string; // HH:MM format
  imageUrl?: string;
  useSubcategoryImage?: boolean;
  instanceNumber: number;
  isRecurring?: boolean;
  recurrencePattern?: string; // daily, weekly, biweekly, monthly, yearly
  isDeleted?: boolean;
  removed?: boolean;
  status?: string;
  instanceTitle?: string;
  order?: number;
  description?: string;
  location?: string;
}

export interface VideoMaterial {
  url: string;
  type: 'video';
  source: 'youtube' | 'external';
  addedAt?: string; // ISO timestamp
  name?: string;
  description?: string;
}

@Injectable({
  providedIn: 'root'
})
export class FirebaseService {
  private churchesCollection: CollectionReference<DocumentData>;
  private readonly FIREBASE_STORAGE_BASE_URL = 'https://firebasestorage.googleapis.com/v0/b/igletechv1.firebasestorage.app/o';

  constructor(private firestore: Firestore, private auth: Auth) {
    this.churchesCollection = collection(this.firestore, 'churches');
  }

  /**
   * Detects source based on URL
   */
  private detectVideoSource(url: string | undefined): 'youtube' | 'external' {
    if (!url) return 'external';
    const u = url.toLowerCase();
    return u.includes('youtube.com') || u.includes('youtu.be') ? 'youtube' : 'external';
  }

  /**
   * Normalizes a raw material object to `VideoMaterial`
   */
  private normalizeVideoMaterial(material: any): VideoMaterial {
    const url: string = material?.url || '';
    return {
      url,
      type: 'video',
      source: (material?.source as 'youtube' | 'external') || this.detectVideoSource(url),
      addedAt: material?.addedAt,
      name: material?.name,
      description: material?.description,
    };
  }

  /**
   * Convert relative Firebase Storage path to full URL
   * @param relativePath - Path like "/churches/church_123/logo.png"
   * @returns Full Firebase Storage URL
   */
  getFullImageUrl(relativePath: string): string {
    if (!relativePath) return '';
    
    // If it's already a full URL, return as is
    if (relativePath.startsWith('http://') || relativePath.startsWith('https://')) {
      return relativePath;
    }
    
    // Check for malformed URLs that might start with domain name
    if (relativePath.includes('iglesia-tech-api.e2api.com')) {
      // Try to fix malformed URLs by extracting the proper part
      const httpIndex = relativePath.indexOf('http');
      if (httpIndex > 0) {
        return relativePath.substring(httpIndex);
      }
      // If we can't fix it, return empty string to trigger fallback
      console.warn('🚨 Malformed URL detected, using fallback:', relativePath);
      return '';
    }
    
    // Remove leading slash if present
    const cleanPath = relativePath.startsWith('/') ? relativePath.substring(1) : relativePath;
    
    // Encode the path for Firebase Storage
    const encodedPath = encodeURIComponent(cleanPath);
    
    // Return full Firebase Storage URL with download token
    const fullUrl = `${this.FIREBASE_STORAGE_BASE_URL}/${encodedPath}?alt=media`;
    
    console.log(`🖼️ Converting image path: "${relativePath}" → "${fullUrl}"`);
    return fullUrl;
  }

  /**
   * Fetch all churches from Firebase
   */
  async getAllChurches(): Promise<Church[]> {
    try {
      console.log('🔥 Fetching churches from Firebase...');
      const querySnapshot = await getDocs(this.churchesCollection);
      const churches: Church[] = querySnapshot.docs.map(doc => {
        const data = doc.data();
        return {
          id: doc.id,
          ...data,
          // Convert logo path to full Firebase Storage URL
          logo: data['logo'] ? this.getFullImageUrl(data['logo']) : undefined
        } as Church;
      });
      
      console.log(`✅ Fetched ${churches.length} churches from Firebase`);
      return churches;
    } catch (error) {
      console.error('❌ Error fetching churches from Firebase:', error);
      throw error;
    }
  }

  /**
   * Search churches by name (real-time filtering)
   */
  searchChurches(searchQuery: string): Observable<Church[]> {
    return from(this.getAllChurches()).pipe(
      map(churches => 
        churches.filter(church => 
          church.nombre.toLowerCase().includes(searchQuery.toLowerCase())
        )
      )
    );
  }

  /**
   * Find a specific church by name
   */
  async findChurchByName(churchName: string): Promise<Church | null> {
    try {
      const churches = await this.getAllChurches();
      const church = churches.find(church => 
        church.nombre.toLowerCase() === churchName.toLowerCase()
      );
      return church || null;
    } catch (error) {
      console.error('❌ Error finding church by name:', error);
      return null;
    }
  }

  /**
   * Advanced search with multiple filters
   */
  async searchChurchesAdvanced(filters: {
    name?: string;
    city?: string;
    state?: string;
    denomination?: string;
    category?: string;
  }): Promise<Church[]> {
    try {
      const churches = await this.getAllChurches();
      
      return churches.filter(church => {
        let matches = true;
        
        if (filters.name) {
          matches = matches && church.nombre.toLowerCase().includes(filters.name.toLowerCase());
        }
        
        if (filters.city) {
          matches = matches && (church.city?.toLowerCase().includes(filters.city.toLowerCase()) ?? false);
        }
        
        if (filters.state) {
          matches = matches && (church.state?.toLowerCase().includes(filters.state.toLowerCase()) ?? false);
        }
        
        if (filters.denomination) {
          matches = matches && (church.denomination?.toLowerCase().includes(filters.denomination.toLowerCase()) ?? false);
        }
        
        if (filters.category) {
          matches = matches && (church.category?.toLowerCase().includes(filters.category.toLowerCase()) ?? false);
        }
        
        return matches;
      });
    } catch (error) {
      console.error('❌ Error in advanced church search:', error);
      return [];
    }
  }

  /**
   * Get a specific church by ID
   */
  async getChurchById(churchId: string): Promise<Church | null> {
    try {
      console.log(`🔍 Fetching church by ID: ${churchId}`);
      const churchDoc = await getDoc(doc(this.firestore, 'churches', churchId));
      
      if (churchDoc.exists()) {
        const data = churchDoc.data();
        const church: Church = {
          id: churchDoc.id,
          ...data,
          // Convert logo and banner paths to full Firebase Storage URLs
          logo: data['logo'] ? this.getFullImageUrl(data['logo']) : undefined,
          banner: data['banner'] ? this.getFullImageUrl(data['banner']) : undefined
        } as Church;
        
        console.log(`✅ Found church: ${church.nombre}`);
        return church;
      } else {
        console.warn(`⚠️ Church not found: ${churchId}`);
        return null;
      }
    } catch (error) {
      console.error('❌ Error fetching church by ID:', error);
      return null;
    }
  }

  /**
   * Get quick cards for a specific church with proper ordering
   */
  async getChurchQuickCards(churchId: string): Promise<any[]> {
    try {
      console.log(`🎯 Fetching quick cards for church: ${churchId}`);
      const churchDoc = doc(this.firestore, 'churches', churchId);
      const quickCardsCollection = collection(churchDoc, 'quickCards');
      
      // Order by order field descending (higher numbers first), then by createdAt descending
      const quickCardsQuery = query(
        quickCardsCollection, 
        orderBy('order', 'desc'),
        orderBy('createdAt', 'desc')
      );
      
      const querySnapshot = await getDocs(quickCardsQuery);
      const cards = querySnapshot.docs.map(doc => {
        const data = doc.data();
        return {
          id: doc.id,
          ...data,
          // Convert background image path to full Firebase Storage URL
          background: data['background'] ? this.getFullImageUrl(data['background']) : undefined
        } as any; // Use 'any' type to handle dynamic Firebase data
      });
      
      console.log(`✅ Fetched ${cards.length} quick cards`);
      
      // Log card types found for debugging
      if (cards.length > 0) {
        console.log('📋 Card types found:', cards.map(card => `${card.label} (${card.path})`));
        
        // Log cards with category/subcategory references
        const categoryCards = cards.filter(card => card.categoryId || card.categorySelections);
        if (categoryCards.length > 0) {
          console.log('🔗 Cards with category references:', categoryCards.length);
          categoryCards.forEach(card => {
            if (card.categoryId) {
              console.log(`  - ${card.label}: categoryId=${card.categoryId}${card.subcategoryId ? `, subcategoryId=${card.subcategoryId}` : ''}`);
            }
            if (card.categorySelections) {
              console.log(`  - ${card.label}: ${card.categorySelections.length} category selections`);
            }
          });
        }
      }
      
      return cards;
    } catch (error) {
      console.error('❌ Error fetching quick cards:', error);
      return [];
    }
  }

  /**
   * Get course categories for a specific church
   */
  async getCourseCategories(churchId: string): Promise<any[]> {
    try {
      console.log(`📚 Fetching course categories for church: ${churchId}`);
      const categoriesQuery = query(
        collection(this.firestore, 'coursecategories'), 
        where('churchId', '==', churchId)
      );
      
      const querySnapshot = await getDocs(categoriesQuery);
      const categories = querySnapshot.docs.map(doc => {
        const data = doc.data();
        return {
          id: doc.id,
          ...data,
          // Ensure subcategories array exists and has proper structure
          subcategories: data['subcategories'] || []
        } as any; // Use 'any' type to handle dynamic Firebase data
      });
      
      console.log(`✅ Found ${categories.length} course categories for church ${churchId}`);
      
      // Log category structure for debugging
      if (categories.length > 0) {
        categories.forEach(category => {
          console.log(`📖 Category: ${category.name || 'Unnamed'} (${category.id})`);
          console.log(`   📸 Image URLs:`, category.imageUrls || []);
          console.log(`   📄 Subcategories: ${category.subcategories?.length || 0}`);
          if (category.subcategories?.length > 0) {
            category.subcategories.forEach((sub: any, index: number) => {
              console.log(`     ↳ [${index}] ${sub.name || 'Unnamed'} (${sub.id})`);
              console.log(`        📸 Image URLs:`, sub.imageUrls || []);
            });
          }
        });
      }
      
      return categories;
    } catch (error) {
      console.error(`❌ Error fetching course categories for church ${churchId}:`, error);
      return [];
    }
  }

  /**
   * Get course topics for a specific church from Firebase
   * @param churchId The church ID to fetch topics for
   * @returns Promise<any[]> Array of topic documents
   */
  async getTopics(churchId: string): Promise<any[]> {
    try {
      console.log(`🏷️ Fetching course topics for church: "${churchId}" (type: ${typeof churchId})`);
      
      // First try without orderBy in case some documents don't have order field
      const topicsQuery = query(
        collection(this.firestore, 'coursetopics'), 
        where('churchId', '==', churchId)
      );
      
      console.log('🔍 Executing topics query...');
      const querySnapshot = await getDocs(topicsQuery);
      console.log(`📊 Query returned ${querySnapshot.docs.length} documents`);
      
      // If no results with string, try with number
      if (querySnapshot.docs.length === 0 && !isNaN(Number(churchId))) {
        console.log('🔄 No results with string churchId, trying with number...');
        const numericQuery = query(
          collection(this.firestore, 'coursetopics'), 
          where('churchId', '==', Number(churchId))
        );
        const numericSnapshot = await getDocs(numericQuery);
        console.log(`📊 Numeric query returned ${numericSnapshot.docs.length} documents`);
        
        if (numericSnapshot.docs.length > 0) {
          const topics = numericSnapshot.docs.map(doc => {
            const data = doc.data();
            console.log(`📄 Processing topic document ${doc.id}:`, {
              name: data['name'],
              churchId: data['churchId'],
              categories: data['categories'],
              order: data['order']
            });
            return {
              id: doc.id,
              ...data,
              categories: data['categories'] || []
            } as any;
          });
          
          topics.sort((a, b) => {
            const orderA = a.order || 999;
            const orderB = b.order || 999;
            return orderA - orderB;
          });
          
          console.log(`✅ Found ${topics.length} course topics with numeric churchId`);
          return topics;
        }
      }
      
      const topics = querySnapshot.docs.map(doc => {
        const data = doc.data();
        console.log(`📄 Processing topic document ${doc.id}:`, {
          name: data['name'],
          churchId: data['churchId'],
          categories: data['categories'],
          order: data['order']
        });
        return {
          id: doc.id,
          ...data,
          // Ensure categories array exists
          categories: data['categories'] || []
        } as any;
      });
      
      // Sort by order field if it exists, otherwise keep original order
      topics.sort((a, b) => {
        const orderA = a.order || 999;
        const orderB = b.order || 999;
        return orderA - orderB;
      });
      
      console.log(`✅ Found ${topics.length} course topics for church ${churchId}`);
      
      // Log topics structure for debugging
      if (topics.length > 0) {
        topics.forEach(topic => {
          console.log(`🏷️ Topic: ${topic.name || 'Unnamed'} (${topic.id})`);
          console.log(`   📸 Image URLs:`, topic.imageUrls || []);
          console.log(`   📋 Category IDs: ${topic.categories?.length || 0}`);
          if (topic.categories?.length > 0) {
            console.log(`     ↳ ${topic.categories.join(', ')}`);
          }
        });
      } else {
        console.log(`⚠️ No topics found for church ${churchId}. Checking collection existence...`);
        // Try to query the collection without where clause to see if it exists
        const allTopicsQuery = query(collection(this.firestore, 'coursetopics'));
        const allTopicsSnapshot = await getDocs(allTopicsQuery);
        console.log(`📊 Total topics in collection: ${allTopicsSnapshot.docs.length}`);
        if (allTopicsSnapshot.docs.length > 0) {
          console.log('🔍 Sample topics in collection:');
          allTopicsSnapshot.docs.slice(0, 3).forEach(doc => {
            const data = doc.data();
            console.log(`  📄 ${doc.id}: churchId="${data['churchId']}" (type: ${typeof data['churchId']}), name="${data['name']}"`);
          });
        }
      }
      
      return topics;
    } catch (error) {
      console.error(`❌ Error fetching course topics for church ${churchId}:`, error);
      console.error('❌ Error details:', error);
      return [];
    }
  }

  /**
   * Get a specific course category by ID
   */
  async getCategoryById(categoryId: string): Promise<any | null> {
    try {
      console.log(`🎯 Fetching category: ${categoryId}`);
      const categoryDoc = await getDoc(doc(this.firestore, 'coursecategories', categoryId));
      
      if (categoryDoc.exists()) {
        const data = categoryDoc.data();
        const category = {
          id: categoryDoc.id,
          ...data,
          subcategories: data['subcategories'] || []
        } as any; // Use 'any' type to handle dynamic Firebase data
        
        console.log(`✅ Found category: ${category.name || 'Unnamed'} (${category.id})`);
        return category;
      } else {
        console.warn(`⚠️ Category not found: ${categoryId}`);
        return null;
      }
    } catch (error) {
      console.error(`❌ Error fetching category ${categoryId}:`, error);
      throw error;
    }
  }

  /**
   * Get video materials from a specific category document's `materials` array and `videoLinks` array
   */
  async getCategoryVideos(categoryId: string): Promise<VideoMaterial[]> {
    try {
      console.log(`🎥 Fetching videos for category: ${categoryId}`);
      const categoryDoc = await getDoc(doc(this.firestore, 'coursecategories', categoryId));
      if (!categoryDoc.exists()) {
        console.warn(`⚠️ Category not found: ${categoryId}`);
        return [];
      }

      const data = categoryDoc.data();
      const materials: any[] = (data['materials'] as any[]) || [];
      const videoLinks: any[] = (data['videoLinks'] as any[]) || [];
      
      const materialsVideos = materials
        .filter(m => (m?.type || '').toLowerCase() === 'video')
        .map(m => this.normalizeVideoMaterial(m));
      
      const linkVideos = videoLinks
        .filter(v => v?.url)
        .map(v => this.normalizeVideoMaterial(v));
      
      const videos = [...materialsVideos, ...linkVideos];

      console.log(`✅ Found ${videos.length} videos in category ${categoryId} (materials: ${materialsVideos.length}, links: ${linkVideos.length})`);
      return videos;
    } catch (error) {
      console.error(`❌ Error fetching videos for category ${categoryId}:`, error);
      return [];
    }
  }

  /**
   * Get video materials from a subcategory (by index) inside a category document
   */
  async getSubcategoryVideosByIndex(categoryId: string, subIndex: number): Promise<VideoMaterial[]> {
    try {
      console.log(`🎥 Fetching videos for category ${categoryId} subIndex ${subIndex}`);
      const categoryDoc = await getDoc(doc(this.firestore, 'coursecategories', categoryId));
      if (!categoryDoc.exists()) {
        console.warn(`⚠️ Category not found: ${categoryId}`);
        return [];
      }

      const data = categoryDoc.data();
      const subcategories: any[] = (data['subcategories'] as any[]) || [];
      const sub = subcategories[subIndex];
      if (!sub) {
        console.warn(`⚠️ Subcategory index ${subIndex} not found in category ${categoryId}`);
        return [];
      }

      // Check both 'materials' array and 'videoLinks' array
      const materials: any[] = (sub['materials'] as any[]) || [];
      const videoLinks: any[] = (sub['videoLinks'] as any[]) || [];
      
      const materialsVideos = materials
        .filter(m => (m?.type || '').toLowerCase() === 'video')
        .map(m => this.normalizeVideoMaterial(m));
      
      const linkVideos = videoLinks
        .filter(v => v?.url)
        .map(v => this.normalizeVideoMaterial(v));
      
      const videos = [...materialsVideos, ...linkVideos];

      console.log(`✅ Found ${videos.length} videos in subcategory index ${subIndex} (materials: ${materialsVideos.length}, links: ${linkVideos.length})`);
      return videos;
    } catch (error) {
      console.error(`❌ Error fetching subcategory videos for ${categoryId} [${subIndex}]:`, error);
      return [];
    }
  }

  /**
   * Get video materials from a subcategory by subcategory ID inside a category document
   */
  async getSubcategoryVideosById(categoryId: string, subcategoryId: string): Promise<VideoMaterial[]> {
    try {
      console.log(`🎥 Fetching videos for category ${categoryId} subcategory ${subcategoryId}`);
      const categoryDoc = await getDoc(doc(this.firestore, 'coursecategories', categoryId));
      if (!categoryDoc.exists()) {
        console.warn(`⚠️ Category not found: ${categoryId}`);
        return [];
      }

      const data = categoryDoc.data();
      const subcategories: any[] = (data['subcategories'] as any[]) || [];
      const sub = subcategories.find((s: any) => s?.id === subcategoryId);
      if (!sub) {
        console.warn(`⚠️ Subcategory ${subcategoryId} not found in category ${categoryId}`);
        return [];
      }

      // Check both 'materials' array and 'videoLinks' array
      const materials: any[] = (sub['materials'] as any[]) || [];
      const videoLinks: any[] = (sub['videoLinks'] as any[]) || [];
      
      const materialsVideos = materials
        .filter(m => (m?.type || '').toLowerCase() === 'video')
        .map(m => this.normalizeVideoMaterial(m));
      
      const linkVideos = videoLinks
        .filter(v => v?.url)
        .map(v => this.normalizeVideoMaterial(v));
      
      const videos = [...materialsVideos, ...linkVideos];

      console.log(`✅ Found ${videos.length} videos in subcategory ${subcategoryId} (materials: ${materialsVideos.length}, links: ${linkVideos.length})`);
      return videos;
    } catch (error) {
      console.error(`❌ Error fetching subcategory videos for ${categoryId}/${subcategoryId}:`, error);
      return [];
    }
  }

  /**
   * Query all categories for a church and return those with videos in `materials`
   */
  async getCategoriesWithVideos(churchId: string): Promise<Array<{ categoryId: string; name?: string; videos: VideoMaterial[] }>> {
    try {
      console.log(`🎥 Querying categories with videos for church: ${churchId}`);
      const categoriesQuery = query(
        collection(this.firestore, 'coursecategories'),
        where('churchId', '==', churchId)
      );
      const snapshot = await getDocs(categoriesQuery);

      const results: Array<{ categoryId: string; name?: string; videos: VideoMaterial[] }> = [];
      snapshot.forEach(d => {
        const data = d.data();
        const materials: any[] = (data['materials'] as any[]) || [];
        const videos = materials
          .filter(m => (m?.type || '').toLowerCase() === 'video')
          .map(m => this.normalizeVideoMaterial(m));
        if (videos.length > 0) {
          results.push({ categoryId: d.id, name: data['name'], videos });
        }
      });

      console.log(`✅ Found ${results.length} categories with videos`);
      return results;
    } catch (error) {
      console.error(`❌ Error querying categories with videos for church ${churchId}:`, error);
      return [];
    }
  }

  /**
   * Find subcategory within a category by subcategory ID
   */
  findSubcategoryInCategory(category: any, subcategoryId: string): any | null {
    if (!category?.subcategories || !Array.isArray(category.subcategories)) {
      return null;
    }
    
    return category.subcategories.find((sub: any) => sub.id === subcategoryId) || null;
  }

  /**
   * Get detailed card information including resolved category/subcategory data
   */
  async getCardWithDetails(card: any, churchId: string): Promise<any> {
    try {
      const cardWithDetails = { ...card };
      
      // For cards with category references, fetch the full category data
      if (card.categoryId) {
        const category = await this.getCategoryById(card.categoryId);
        if (category) {
          cardWithDetails.categoryDetails = category;
          
          // If there's also a subcategory ID, find the subcategory details
          if (card.subcategoryId) {
            const subcategory = this.findSubcategoryInCategory(category, card.subcategoryId);
            if (subcategory) {
              cardWithDetails.subcategoryDetails = subcategory;
              console.log(`🔗 Card "${card.label}" links to: ${category.name} > ${subcategory.name}`);
            }
          } else {
            console.log(`🔗 Card "${card.label}" links to category: ${category.name}`);
          }
        }
      }
      
      // For cards with multiple category selections, fetch all category details
      if (card.categorySelections && Array.isArray(card.categorySelections)) {
        const categoryDetails = [];
        for (const selection of card.categorySelections) {
          const category = await this.getCategoryById(selection.categoryId);
          if (category) {
            const subcategoryDetails = selection.subcategoryIds?.map((subId: string) => 
              this.findSubcategoryInCategory(category, subId)
            ).filter(Boolean) || [];
            
            categoryDetails.push({
              category,
              subcategories: subcategoryDetails
            });
          }
        }
        cardWithDetails.categorySelectionDetails = categoryDetails;
        console.log(`🔗 Card "${card.label}" has ${categoryDetails.length} category selections`);
      }
      
      return cardWithDetails;
    } catch (error) {
      console.error(`❌ Error getting card details for card ${card.id}:`, error);
      return card; // Return original card if there's an error
    }
  }

  /**
   * Fetch future events for a specific church from Firebase
   * @param churchId - The church ID to filter events
   * @returns Promise<EventInstance[]> - Array of future events
   */
  async getChurchEvents(churchId: string): Promise<EventInstance[]> {
    try {
      console.log(`🎪 Fetching events for church: ${churchId}`);
      
      // Get today's date in MM-DD-YYYY format (Firebase format)
      const today = new Date();
      const todayFormatted = String(today.getMonth() + 1).padStart(2, '0') + '-' + 
                            String(today.getDate()).padStart(2, '0') + '-' + 
                            today.getFullYear();
      
      console.log(`📅 Filtering events from date: ${todayFormatted}`);
      
      // Query eventInstances collection for future events of this church
      const eventsCollection = collection(this.firestore, 'eventInstances');
      const eventsQuery = query(
        eventsCollection,
        where('churchId', '==', churchId),
        where('startDate', '>=', todayFormatted),
        orderBy('startDate', 'asc'),
        orderBy('startHour', 'asc')
      );
      
      const querySnapshot = await getDocs(eventsQuery);
      const events: EventInstance[] = querySnapshot.docs
        .map(doc => ({
          id: doc.id,
          ...doc.data()
        } as EventInstance))
        .filter(event => !event.isDeleted && !event.removed); // Filter out deleted events
      
      console.log(`✅ Found ${events.length} future events for church ${churchId}`);
      
      // Log first few events for debugging
      if (events.length > 0) {
        events.slice(0, 3).forEach((event, index) => {
          console.log(`📋 Event ${index + 1}: "${event.title}" on ${event.startDate} at ${event.startHour}`);
        });
      }
      
      return events;
    } catch (error) {
      console.error(`❌ Error fetching events for church ${churchId}:`, error);
      
      // Fallback: try to get events from church subcollection
      try {
        console.log(`🔄 Trying fallback: church/${churchId}/events subcollection`);
        const churchEventsCollection = collection(this.firestore, `churches/${churchId}/events`);
        const fallbackQuery = query(churchEventsCollection, where('active', '==', true));
        const fallbackSnapshot = await getDocs(fallbackQuery);
        
        const fallbackEvents: EventInstance[] = fallbackSnapshot.docs.map(doc => {
          const data = doc.data();
          return {
            id: doc.id,
            parentEventId: doc.id,
            churchId: churchId,
            title: data['title'] || 'Event',
            startDate: data['date'] || '',
            endDate: data['date'] || '',
            startHour: data['time'] || '00:00',
            endHour: data['endTime'] || '23:59',
            description: data['description'] || '',
            location: data['location'] || '',
            imageUrl: data['image'] || '',
            instanceNumber: 1,
            order: 1
          } as EventInstance;
        });
        
        console.log(`✅ Fallback found ${fallbackEvents.length} events`);
        return fallbackEvents;
      } catch (fallbackError) {
        console.error(`❌ Fallback also failed:`, fallbackError);
        return [];
      }
    }
  }

  /**
   * Get event details by ID
   * @param eventId - The event instance ID
   * @returns Promise<EventInstance | null>
   */
  async getEventDetails(eventId: string): Promise<EventInstance | null> {
    try {
      console.log(`🎪 Fetching event details for: ${eventId}`);
      
      // Try eventInstances collection first
      const eventDoc = await getDoc(doc(this.firestore, 'eventInstances', eventId));
      
      if (eventDoc.exists()) {
        const eventData = { id: eventDoc.id, ...eventDoc.data() } as EventInstance;
        console.log(`✅ Found event: "${eventData.title}"`);
        return eventData;
      }
      
      console.log(`⚠️ Event ${eventId} not found in eventInstances`);
      return null;
    } catch (error) {
      console.error(`❌ Error fetching event details for ${eventId}:`, error);
      return null;
    }
  }

  /**
   * Get gallery images for a church or specific category/subcategory
   * @param churchId - The church ID
   * @param categoryId - Optional category ID to filter gallery items
   * @param subcategoryId - Optional subcategory ID to filter gallery items
   * @returns Promise<any[]> - Array of gallery items
   */
  async getChurchGallery(churchId: string, categoryId?: string, subcategoryId?: string): Promise<any[]> {
    try {
      console.log(`🖼️ Fetching gallery images for church: ${churchId}${categoryId ? `, category: ${categoryId}` : ''}${subcategoryId ? `, subcategory: ${subcategoryId}` : ''}`);
      
      // Try church-specific gallery subcollection first
      try {
        const churchGalleryCollection = collection(this.firestore, `churches/${churchId}/gallery`);
        console.log(`🔍 Trying collection path: churches/${churchId}/gallery`);
        
        let galleryQuery = query(
          churchGalleryCollection,
          orderBy('order', 'asc')
        );
        
        // Add filters if provided
        if (categoryId && subcategoryId) {
          console.log(`🔍 Filtering by categoryId: ${categoryId} AND subcategoryId: ${subcategoryId}`);
          galleryQuery = query(
            churchGalleryCollection,
            where('categoryId', '==', categoryId),
            where('subcategoryId', '==', subcategoryId),
            orderBy('order', 'asc')
          );
        } else if (categoryId) {
          console.log(`🔍 Filtering by categoryId: ${categoryId}`);
          galleryQuery = query(
            churchGalleryCollection,
            where('categoryId', '==', categoryId),
            orderBy('order', 'asc')
          );
        }
        
        const churchGallerySnapshot = await getDocs(galleryQuery);
        console.log(`📊 Query returned ${churchGallerySnapshot.docs.length} documents`);
        
        if (churchGallerySnapshot.docs.length > 0) {
          console.log(`📄 Sample document data:`, churchGallerySnapshot.docs[0].data());
        }
        
        const galleryItems = churchGallerySnapshot.docs.map(doc => {
          const data = doc.data();
          console.log(`📸 Processing gallery item:`, { id: doc.id, data });
          return {
            id: doc.id,
            churchId: churchId,
            categoryId: data['categoryId'],
            subcategoryId: data['subcategoryId'],
            imageUrl: this.getFullImageUrl(data['imageUrl'] || data['image']),
            title: data['title'],
            description: data['description'],
            order: data['order'] || 0,
            isActive: data['isActive'],
            createdAt: data['createdAt'],
            ...data
          };
        });
        
        console.log(`✅ Found ${galleryItems.length} gallery items`);
        return galleryItems;
      } catch (subCollectionError) {
        console.log('🔍 Church gallery subcollection not accessible:', subCollectionError);
        
        // Try alternative: check if gallery exists in the subcategory document itself
        if (categoryId && subcategoryId) {
          console.log('🔍 Trying to find gallery in subcategory document...');
          try {
            const categoryDoc = await this.getCategoryById(categoryId);
            if (categoryDoc && categoryDoc.subcategories) {
              const subcategory = categoryDoc.subcategories.find((sub: any) => sub.id === subcategoryId);
              console.log('📄 Found subcategory document:', subcategory);
              
              if (subcategory && subcategory.gallery && Array.isArray(subcategory.gallery)) {
                console.log('📸 Found gallery array in subcategory:', subcategory.gallery);
                const galleryItems = subcategory.gallery.map((item: any, index: number) => ({
                  id: `gallery_${index}`,
                  churchId: churchId,
                  categoryId: categoryId,
                  subcategoryId: subcategoryId,
                  imageUrl: this.getFullImageUrl(item.imageUrl || item.image || item.url),
                  title: item.title || item.name,
                  description: item.description,
                  order: item.order || index,
                  isActive: true,
                  createdAt: item.createdAt || new Date()
                }));
                
                console.log(`✅ Found ${galleryItems.length} gallery items in subcategory document`);
                return galleryItems;
              }
            }
          } catch (docError) {
            console.log('🔍 Could not check category document for gallery:', docError);
          }
        }
        
        console.log('ℹ️ No gallery items found - this may be normal if no gallery exists');
        return [];
      }
    } catch (error) {
      console.warn(`⚠️ Could not access gallery for church ${churchId}:`, error);
      return [];
    }
  }

  /**
   * Get files for a specific category/subcategory
   * @param churchId - The church ID
   * @param categoryId - Optional category ID to filter files
   * @param subcategoryId - Optional subcategory ID to filter files
   * @returns Promise<any[]> - Array of file items
   */
  async getSubcategoryFiles(churchId: string, categoryId?: string, subcategoryId?: string): Promise<any[]> {
    try {
      console.log(`📄 Fetching files for church: ${churchId}${categoryId ? `, category: ${categoryId}` : ''}${subcategoryId ? `, subcategory: ${subcategoryId}` : ''}`);
      
      // Try church-specific files subcollection first
      try {
        const churchFilesCollection = collection(this.firestore, `churches/${churchId}/files`);
        let filesQuery = query(
          churchFilesCollection,
          orderBy('order', 'asc')
        );
        
        // Add filters if provided
        if (categoryId && subcategoryId) {
          filesQuery = query(
            churchFilesCollection,
            where('categoryId', '==', categoryId),
            where('subcategoryId', '==', subcategoryId),
            orderBy('order', 'asc')
          );
        } else if (categoryId) {
          filesQuery = query(
            churchFilesCollection,
            where('categoryId', '==', categoryId),
            orderBy('order', 'asc')
          );
        }
        
        const querySnapshot = await getDocs(filesQuery);
        const files = querySnapshot.docs.map(doc => {
          const data = doc.data();
          return {
            id: doc.id,
            churchId: churchId,
            categoryId: data['categoryId'],
            subcategoryId: data['subcategoryId'],
            fileName: data['fileName'],
            fileUrl: this.getFullImageUrl(data['fileUrl'] || data['url']),
            fileType: data['fileType'],
            fileSize: data['fileSize'],
            title: data['title'],
            description: data['description'],
            order: data['order'] || 0,
            isActive: data['isActive'],
            createdAt: data['createdAt'],
            ...data
          };
        });
        
        console.log(`✅ Found ${files.length} files`);
        return files;
      } catch (subCollectionError) {
        console.log('🔍 Church files subcollection not accessible:', subCollectionError);
        
        // Try alternative: check if files exist in the subcategory document itself
        if (categoryId && subcategoryId) {
          console.log('🔍 Trying to find files in subcategory document...');
          try {
            const categoryDoc = await this.getCategoryById(categoryId);
            if (categoryDoc && categoryDoc.subcategories) {
              const subcategory = categoryDoc.subcategories.find((sub: any) => sub.id === subcategoryId);
              console.log('📄 Found subcategory document:', subcategory);
              
              if (subcategory && subcategory.files && Array.isArray(subcategory.files)) {
                console.log('📁 Found files array in subcategory:', subcategory.files);
                const files = subcategory.files.map((item: any, index: number) => ({
                  id: `file_${index}`,
                  churchId: churchId,
                  categoryId: categoryId,
                  subcategoryId: subcategoryId,
                  fileName: item.fileName || item.name,
                  fileUrl: this.getFullImageUrl(item.fileUrl || item.url),
                  fileType: item.fileType || item.type,
                  fileSize: item.fileSize || item.size,
                  title: item.title || item.name,
                  description: item.description,
                  order: item.order || index,
                  isActive: item.isActive !== false,
                  createdAt: item.createdAt || new Date()
                }));
                
                console.log(`✅ Found ${files.length} files in subcategory document`);
                return files;
              }
            }
          } catch (docError) {
            console.log('🔍 Could not check category document for files:', docError);
          }
        }
        
        console.log('ℹ️ No files found - this may be normal if no files exist');
        return [];
      }
    } catch (error) {
      console.warn(`⚠️ Could not access files for church ${churchId}:`, error);
      return [];
    }
  }

  /**
   * Get forms for a specific category/subcategory
   * @param churchId - The church ID
   * @param categoryId - Optional category ID to filter forms
   * @param subcategoryId - Optional subcategory ID to filter forms
   * @returns Promise<any[]> - Array of form items
   */
  async getSubcategoryForms(churchId: string, categoryId?: string, subcategoryId?: string): Promise<any[]> {
    try {
      console.log(`📋 Fetching forms for church: ${churchId}${categoryId ? `, category: ${categoryId}` : ''}${subcategoryId ? `, subcategory: ${subcategoryId}` : ''}`);
      
      // Try church-specific forms subcollection first
      try {
        const formsCollection = collection(this.firestore, `churches/${churchId}/forms`);
        
        // Build query based on parameters
        let formsQuery = query(
          formsCollection,
          where('isActive', '==', true),
          orderBy('order', 'asc')
        );
        
        // Add category filter if provided
        if (categoryId) {
          formsQuery = query(
            formsCollection,
            where('categoryId', '==', categoryId),
            where('isActive', '==', true),
            orderBy('order', 'asc')
          );
        }
        
        // Add subcategory filter if provided
        if (subcategoryId) {
          formsQuery = query(
            formsCollection,
            where('categoryId', '==', categoryId),
            where('subcategoryId', '==', subcategoryId),
            where('isActive', '==', true),
            orderBy('order', 'asc')
          );
        }
        
        const querySnapshot = await getDocs(formsQuery);
        const forms = querySnapshot.docs.map(doc => {
          const data = doc.data();
          return {
            id: doc.id,
            churchId: churchId,
            categoryId: data['categoryId'],
            subcategoryId: data['subcategoryId'],
            title: data['title'],
            description: data['description'],
            formUrl: data['formUrl'],
            formType: data['formType'] || 'form',
            isRequired: data['isRequired'] || false,
            order: data['order'] || 0,
            isActive: data['isActive'],
            createdAt: data['createdAt'],
            ...data
          };
        });
        
        console.log(`✅ Found ${forms.length} forms`);
        return forms;
      } catch (subCollectionError) {
        console.log('🔍 Church forms subcollection not accessible:', subCollectionError);
        
        // Try alternative: check if forms exist in the subcategory document itself
        if (categoryId && subcategoryId) {
          console.log('🔍 Trying to find forms in subcategory document...');
          try {
            const categoryDoc = await this.getCategoryById(categoryId);
            if (categoryDoc && categoryDoc.subcategories) {
              const subcategory = categoryDoc.subcategories.find((sub: any) => sub.id === subcategoryId);
              console.log('📄 Found subcategory document:', subcategory);
              
              if (subcategory && subcategory.forms && Array.isArray(subcategory.forms)) {
                console.log('📋 Found forms array in subcategory:', subcategory.forms);
                const forms = subcategory.forms.map((item: any, index: number) => ({
                  id: `form_${index}`,
                  churchId: churchId,
                  categoryId: categoryId,
                  subcategoryId: subcategoryId,
                  title: item.title || item.name,
                  description: item.description,
                  formUrl: item.formUrl || item.url,
                  formType: item.formType || item.type || 'form',
                  isRequired: item.isRequired || false,
                  order: item.order || index,
                  isActive: item.isActive !== false,
                  createdAt: item.createdAt || new Date()
                }));
                
                console.log(`✅ Found ${forms.length} forms in subcategory document`);
                return forms;
              }
            }
          } catch (docError) {
            console.log('🔍 Could not check category document for forms:', docError);
          }
        }
        
        console.log('ℹ️ No forms found - this may be normal if no forms exist');
        return [];
      }
    } catch (error) {
      console.error(`❌ Error fetching forms for church ${churchId}:`, error);
      return [];
    }
  }

  /**
   * Get a single form by formId
   * @param churchId - The church ID
   * @param formId - The form document ID
   * @returns Promise<any | null> - The form object or null if not found
   */
  async getFormById(churchId: string, formId: string): Promise<any | null> {
    try {
      console.log(`📋 Fetching form by ID: ${formId} for church: ${churchId}`);
      
      if (!formId) {
        console.warn('⚠️ No formId provided');
        return null;
      }
      
      // Try church-specific forms subcollection first
      try {
        const formDoc = await getDoc(doc(this.firestore, `churches/${churchId}/forms`, formId));
        if (formDoc.exists()) {
          const data = formDoc.data();
          const form = {
            id: formDoc.id,
            churchId: churchId,
            categoryId: data['categoryId'],
            subcategoryId: data['subcategoryId'],
            title: data['title'],
            description: data['description'],
            formUrl: data['formUrl'],
            formType: data['formType'] || 'form',
            isRequired: data['isRequired'] || false,
            order: data['order'] || 0,
            isActive: data['isActive'],
            createdAt: data['createdAt'],
            ...data
          };
          console.log(`✅ Found form by ID: ${formId}`);
          return form;
        }
      } catch (subCollectionError) {
        console.log(`🔍 Form subcollection not accessible for ID ${formId}:`, subCollectionError);
      }
      
      // Fallback: try global forms collection if church-specific fails
      try {
        const formDoc = await getDoc(doc(this.firestore, 'forms', formId));
        if (formDoc.exists()) {
          const data = formDoc.data();
          const form = {
            id: formDoc.id,
            churchId: churchId,
            categoryId: data['categoryId'],
            subcategoryId: data['subcategoryId'],
            title: data['title'],
            description: data['description'],
            formUrl: data['formUrl'],
            formType: data['formType'] || 'form',
            isRequired: data['isRequired'] || false,
            order: data['order'] || 0,
            isActive: data['isActive'],
            createdAt: data['createdAt'],
            ...data
          };
          console.log(`✅ Found form in global collection by ID: ${formId}`);
          return form;
        }
      } catch (globalError) {
        console.log(`🔍 Form not found in global collection for ID ${formId}:`, globalError);
      }
      
      console.log(`ℹ️ Form with ID ${formId} not found`);
      return null;
    } catch (error) {
      console.error(`❌ Error fetching form by ID ${formId}:`, error);
      return null;
    }
  }

  // Save form submission to Firebase
  async addFormSubmission(submission: any): Promise<string> {
    try {
      console.log('📤 Saving form submission to Firebase:', submission);
      const submissionsRef = collection(this.firestore, 'formSubmissions');
      const docRef = await addDoc(submissionsRef, submission);
      console.log(`✅ Form submission saved with ID: ${docRef.id}`);
      return docRef.id;
    } catch (error: any) {
      console.error('❌ Error saving form submission:', error);
      
      // Provide helpful error messages
      if (error?.code === 'permission-denied') {
        throw new Error('Permission denied. Check your Firestore Security Rules for the "formSubmissions" collection.');
      } else if (error?.code === 'failed-precondition') {
        throw new Error('Firestore is not initialized. Please check your configuration.');
      } else if (error?.message?.includes('Failed to get document') || error?.message?.includes('Load failed')) {
        throw new Error('Network error. Please check your connection and try again.');
      }
      
      throw error;
    }
  }

  /**
   * Get user data from Firestore users collection by Firebase Auth UID
   * @param uid - Firebase Auth User ID
   * @returns User document data or null if not found
   */
  async getUserFromFirestore(uid: string): Promise<any | null> {
    try {
      const userDocRef = doc(this.firestore, 'users', uid);
      const userSnapshot = await getDoc(userDocRef);
      
      if (userSnapshot.exists()) {
        return { id: userSnapshot.id, ...userSnapshot.data() };
      }
      
      return null;
    } catch (error) {
      console.error('Error fetching user from Firestore:', error);
      return null;
    }
  }

  /**
   * Update user profile in Firestore
   * @param uid - Firebase Auth User ID
   * @param profileData - Profile data to update
   * @returns Updated user data or throws error
   */
  async updateUserProfile(uid: string, profileData: any): Promise<any> {
    try {
      const userDocRef = doc(this.firestore, 'users', uid);
      
      // Merge the new data with existing data (partial update)
      const updateData: any = {
        profile: {
          ...profileData.profile || {}
        }
      };
      
      // Add other top-level fields if provided
      if (profileData.cellphone) {
        updateData.cellphone = profileData.cellphone;
      }
      if (profileData.displayName) {
        updateData.displayName = profileData.displayName;
      }
      if (profileData.photoURL) {
        updateData.photoURL = profileData.photoURL;
      }
      if (profileData.Nationality) {
        updateData.Nationality = profileData.Nationality;
      }
      if (profileData.Profession) {
        updateData.Profession = profileData.Profession;
      }
      if (profileData.language) {
        updateData.language = profileData.language;
      }
      if (profileData.skill) {
        updateData.skill = profileData.skill;
      }
      
      // Set updated timestamp
      updateData.updatedAt = new Date().toISOString();
      
      // Use setDoc with merge to update fields without overwriting entire document
      const { setDoc } = await import('@angular/fire/firestore');
      await setDoc(userDocRef, updateData, { merge: true });
      
      // Return updated user data
      const updatedUser = await this.getUserFromFirestore(uid);
      console.log('✅ Profile updated in Firebase:', updatedUser);
      return updatedUser;
    } catch (error) {
      console.error('Error updating profile in Firestore:', error);
      throw error;
    }
  }

  /**
   * Create a new user in Firebase Authentication
   * @param email - User email
   * @param password - User password
   * @returns UserCredential from Firebase Auth
   */
  async createUserWithEmailAndPassword(email: string, password: string): Promise<UserCredential> {
    console.log('🔐 Creating user in Firebase Auth:', email);
    return await createUserWithEmailAndPassword(this.auth, email, password);
  }

  /**
   * Create a new user document in Firestore users collection
   * @param uid - Firebase Auth User ID
   * @param userData - User data to store
   */
  async createUserDocument(uid: string, userData: any): Promise<void> {
    console.log('📝 Creating user document in Firestore:', uid);
    try {
      const userDocRef = doc(this.firestore, 'users', uid);
      const { setDoc } = await import('@angular/fire/firestore');
      await setDoc(userDocRef, userData);
      console.log('✅ User document created successfully');
    } catch (error) {
      console.error('❌ Error creating user document:', error);
      throw error;
    }
  }
}
