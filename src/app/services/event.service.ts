import { Injectable } from '@angular/core';
import { ApiService } from './api.service';
import { firstValueFrom } from 'rxjs';
import { AppSettingsService } from './app-settings.service';

@Injectable({
  providedIn: 'root'
})
export class EventService {

  constructor(
    private api: ApiService,
    private app_settings_service: AppSettingsService
  ) { }

  async getAvailableCountries(): Promise<{ organizations: any; events: any }> {
    // ?show_test=undefined
    return await firstValueFrom(this.api.get('iglesias/addresses/available_countries')) as any;
  }
  async getEventDetail(idEvent: number): Promise<{ organizations: any; events: any }> {
    // ?show_test=undefined
    return await firstValueFrom(this.api.get(`events_v2/${idEvent}`)) as any;
  }

  async getViewType(idOrganization: any, publish_status?: string) {
    let params: Partial<{
      publish_status: string;
      idOrganization: number;
      idUsuario: number;
    }> = {};
    if (publish_status) {
      params.publish_status = publish_status;
    }
    if (!idOrganization && this.app_settings_service.user) {
      idOrganization = this.app_settings_service.user.idOrganization;
    }
    params.idOrganization = idOrganization;
    if (this.app_settings_service.user) {
      params.idUsuario = this.app_settings_service.user.idUsuario;
    }
    return await firstValueFrom(this.api.post('groups/getCalendarView', params)) as any;
  }

  async getEventsByView(idOrganization: number, publish_status: string, page: number) {
    let params: Partial<{
      publish_status: string;
      idOrganization: number;
      page: number;
    }> = {};
    if (publish_status) {
      params.publish_status = publish_status;
    }
    if (!idOrganization && this.app_settings_service.user) {
      idOrganization = this.app_settings_service.user.idOrganization;
    }
    params.idOrganization = idOrganization;
    params.page = page;
    return await firstValueFrom(this.api.post('groups/getEventsByView', params));
  }

  async addEvents(payload: any) {
    return await firstValueFrom(this.api.post(`events_v2`, payload));
  }
  async calculateSize(payload: any): Promise<any> {
    return await firstValueFrom(this.api.post(`events_v2/calculate`, payload));
  }

  async getSummary(payload: { idOrganization: number; idEvent: number; invoice_id: string; }) {
    return await firstValueFrom(this.api.post(`events_v2/${payload.idEvent}/summary`, payload));
  }

  async sendEmail(payload: { idOrganization: number; idEvent: number; invoice_id: string; email: any; }) {
    return await firstValueFrom(this.api.post(`events_v2/${payload.idEvent}/send`, payload));
  }

  async sendSMS(payload: { idOrganization: number; idEvent: number; invoice_id: string; country_code?: any; phone?: any; }) {
    return await firstValueFrom(this.api.post(`events_v2/${payload.idEvent}/send_sms`, payload));
  }
}
