import { Injectable } from '@angular/core';
import { Firestore, collection, getDocs, query, where, orderBy, CollectionReference, DocumentData, doc, getDoc } from '@angular/fire/firestore';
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

@Injectable({
  providedIn: 'root'
})
export class FirebaseService {
  private churchesCollection: CollectionReference<DocumentData>;
  private readonly FIREBASE_STORAGE_BASE_URL = 'https://firebasestorage.googleapis.com/v0/b/igletechv1.firebasestorage.app/o';

  constructor(private firestore: Firestore) {
    this.churchesCollection = collection(this.firestore, 'churches');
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
          console.log(`📖 Category: ${category.name || 'Unnamed'} (${category.id}) - ${category.subcategories?.length || 0} subcategories`);
          if (category.subcategories?.length > 0) {
            category.subcategories.forEach((sub: any) => {
              console.log(`  ↳ Subcategory: ${sub.name || 'Unnamed'} (${sub.id})`);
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
          console.log(`🏷️ Topic: ${topic.name || 'Unnamed'} (${topic.id}) - ${topic.categories?.length || 0} category IDs`);
          if (topic.categories?.length > 0) {
            console.log(`  ↳ Category IDs: ${topic.categories.join(', ')}`);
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
}
