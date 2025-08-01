import { Injectable } from '@angular/core';
import { ApiService } from './api.service';
import { firstValueFrom } from 'rxjs';
import { AppSettingsService } from './app-settings.service';
import { FirebaseService, Church } from './firebase.service';

@Injectable({
  providedIn: 'root'
})
export class OrganizationService {

  constructor(
    private api: ApiService,
    private app_settings_service: AppSettingsService,
    private firebase_service: FirebaseService
  ) { }

  async getOrganization(idOrganization: number, params?: any) {
    if (!idOrganization) {
      if (this.app_settings_service.user) {
        idOrganization = this.app_settings_service.user.idOrganization;
      }
    }
    if (!params) {
      params = {
        idOrganization
      };
    }
    if (!params.idOrganization) {
      params.idOrganization = idOrganization;
    }
    const response = await firstValueFrom(this.api.get('iglesias/minimal', params)) as any;
    const organization = {
      idOrganization: response.organization.idIglesia,
      logo: response.organization.logo,
      topic: response.organization.topic,
      banner: response.organization.banner,
      name: response.organization.name,
      timezone: response.organization.timezone
    }
    this.app_settings_service.saveOrganization(organization);
    return response;
  }

  async getAvailableCountries(): Promise<{ organizations: any; events: any }> {
    // ?show_test=undefined
    return await firstValueFrom(this.api.get('iglesias/addresses/available_countries')) as any;
  }
  async getCategories(): Promise<any[]> {
    // ?show_test=undefined
    return await firstValueFrom(this.api.get('organization_categories')) as any;
  }
  async getDenominations(): Promise<any[]> {
    // ?show_test=undefined
    return await firstValueFrom(this.api.get('denominations')) as any;
  }
  async filterOrganizations(payload: any): Promise<any[]> {
    // Try Firebase first for church search
    if (payload.name && typeof payload.name === 'string') {
      try {
        console.log('🔍 Searching churches in Firebase with query:', payload.name);
        const firebaseChurches = await this.firebase_service.searchChurchesAdvanced({
          name: payload.name,
          city: payload.city?.[0], // Take first city if array
          state: payload.state?.[0], // Take first state if array
          denomination: payload.denomination?.[0], // Take first denomination if array
          category: payload.category?.[0] // Take first category if array
        });
        
        if (firebaseChurches.length > 0) {
          console.log(`✅ Found ${firebaseChurches.length} churches in Firebase`);
          // Convert Firebase format to match existing app format
          return firebaseChurches.map(church => ({
            idIglesia: church.idIglesia,
            name: church.nombre,
            logo: church.logo,
            address: church.address,
            city: church.city,
            state: church.state,
            denomination: church.denomination,
            category: church.category,
            description: church.description
          }));
        } else {
          console.log('⚠️ No churches found in Firebase, falling back to API');
        }
      } catch (error) {
        console.error('❌ Firebase search failed, falling back to API:', error);
      }
    }
    
    // Fallback to original API
    return await firstValueFrom(this.api.post('iglesias/filter', payload)) as any;
  }

  /**
   * Get all churches from Firebase
   */
  async getAllChurchesFromFirebase(): Promise<Church[]> {
    try {
      return await this.firebase_service.getAllChurches();
    } catch (error) {
      console.error('❌ Error fetching churches from Firebase:', error);
      return [];
    }
  }

  /**
   * Find a church by name using Firebase
   */
  async findChurchByName(churchName: string): Promise<Church | null> {
    try {
      return await this.firebase_service.findChurchByName(churchName);
    } catch (error) {
      console.error('❌ Error finding church by name:', error);
      return null;
    }
  }

  async getBanner() {
    return await firstValueFrom(this.api.get('theme/banner', {})) as any;
  }

  async getCountryCode(idOrganization: number) {
    return await firstValueFrom(this.api.get(`iglesias/contact_info/getCountryCode`, { idIglesia: idOrganization })) as any;
  }

  getDonationCategories(query_params: { 
    /**
     * @deprecated Use idOrganization instead
     */
    idIglesia?: number; 
    idOrganization: number; 
    extended?: boolean }) {
    return firstValueFrom(this.api.get(`donations/categories`, query_params));
  }
}
