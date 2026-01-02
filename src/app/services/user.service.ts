import { Injectable } from '@angular/core';
import { ApiService } from './api.service';
import { firstValueFrom } from 'rxjs';
import { AppSettingsService } from './app-settings.service';
import { User } from '../models/user.model';

@Injectable({
  providedIn: 'root'
})
export class UserService {

  user: User | undefined;

  constructor(
    private api: ApiService,
    private app_settings_service: AppSettingsService,
  ) { }

  getUser(idUsuario: number, idIglesia?: number) {
    let params: any = {
      is_v2: true
    }
    if (idIglesia) {
      params.idIglesia = idIglesia;
    }
    return firstValueFrom(this.api.get(`users/getUser/${idUsuario}`, params));
  }

  checkUserType(params: { idUser: number | undefined; idOrganization: number; }): any {
    let payload: any = {
      is_v2: true,
      idUser: params.idUser,
      idOrganization: params.idOrganization
    }
    return firstValueFrom(this.api.post(`users/v2/check_user_type/`, payload));
  }

  setUser(user: any) {
    this.user = user;
    const settings = this.app_settings_service.getSettings();
    settings.user = user;
    this.app_settings_service.saveSettings(settings);
  }

  async updateProfile(payload: any) {
    // users/updateUsuario is and deprecated endpoint, please use (patch) /users/v2/:idUser
    return firstValueFrom(this.api.patch(`users/v2/${payload.idUser}`, payload))
  }

  login(payload: any) {
    return firstValueFrom(this.api.post(`users/login_v3`, payload))
  }

  loginWithToken(login_token: string, type: 'token' | 'sso' | 'standalone' | undefined) {
    return firstValueFrom(this.api.post(`users/token_login`, { login_token, type, v2: true }))
  }

  getLoginOptions(payload: { type: any; value: any; }) {
    return firstValueFrom(this.api.post(`users/reset/login_options`, payload));
  }

  logout() {
    this.user = undefined;
    const settings = this.app_settings_service.getSettings();
    settings.user = undefined;
    settings.organization = undefined;
    this.app_settings_service.saveSettings(settings);
  }

  checkUserAvailable(value_to_verify: any, idOrganization: number, login_type: any) {
    return firstValueFrom(this.api.post(`users/checkUser`,
      {
        usuario: value_to_verify,
        idIglesia: idOrganization,
        login_type
      }));
  }

  requestPasswordReset(payload: { type: string; value: string; language: string; idIglesia: any; }) {
    return firstValueFrom(this.api.post(`users/reset/request`, payload));
  }

  resetPassword(payload: { token: any; password: any; language: string; idIglesia: number; }) {
    return firstValueFrom(this.api.post(`users/reset`, payload));
  }

  verifyCode(payload: { code: any; value: string; }) {
    return firstValueFrom(this.api.post(`users/reset/verify`, payload));
  }

  register(payload: any) {
    payload.v2 = true;
    return firstValueFrom(this.api.post(`users/register`, payload));
  }

  linkPhoneToUser(payload: any): any {
    return firstValueFrom(this.api.post(`users/set_phone`, payload));
  }

  getCategories(query_params: {
    /**
     * @deprecated Use idUser instead
     */
    idUsuario?: number;
    idUser?: number;
    /**
     * @deprecated Use idOrganization instead
     */
    idIglesia?: number;
    idOrganization: number;
  }) {
    return firstValueFrom(this.api.get(`getCategoriasAndNivelesByIdUsuario`, query_params));
  }

  getGroups(query_params: {
    idUser: number;
    /**
     * @deprecated Use idOrganization instead
     */
    idIglesia?: number;
    idOrganization: number;
  }) {
    return firstValueFrom(this.api.get(`groups/getGroupsByIdUsuario`, query_params));
  }

  getTickets(payload:
    {
      view_type?: string;
      idUser: number;
      idOrganization: number
    }
  ) {
    return firstValueFrom(this.api.post(`events_v2/tickets`, payload));
  }

  getDonations(payload: Partial<{ from: string; to: string; category: number; search: string; idUser: number; idOrganization: number; }>): any {
    return firstValueFrom(this.api.get(`donations_v2/search`, payload));
  }

  getDiscipleInfo(params: { idUser: number; idOrganization: number; }) {
    return firstValueFrom(this.api.get(`disciples/disciplers/user/${params.idUser}`, params));
  }

  getDisciples(params: {
    /**
     * @deprecated
     */
    idIglesia?: number;
    idOrganization: number;
    /**
     * @deprecated
     */
    idUsuario?: number;
    idUser: number;
    idDiscipler?: number | undefined;
  }) {
    return firstValueFrom(this.api.get(`disciples`, params));
  }

  getCommitments(payload: { idOrganization: number; idUser: number; }) {
    return firstValueFrom(this.api.get(`users/getCommitments/${payload.idUser}`, payload));
  }

  deleteInfoUser(payload: { idUser: number; }) {
    return firstValueFrom(this.api.post(`users/remove_account`, payload));
  }

}
