import { Injectable } from '@angular/core';
import { User } from '../models/user.model';
import { Settings } from '../models/settings.model';
import * as moment from 'moment-timezone';
import { ActivatedRoute, ActivatedRouteSnapshot } from '@angular/router';

@Injectable({
  providedIn: 'root'
})
export class AppSettingsService {

  user: User | undefined;
  settings!: Settings;

  constructor(
    private activated_route: ActivatedRoute
  ) {
    if (!this.settings) {
      this.initSettings();
    }
  }

  initSettings() {
    let info = localStorage.getItem('e2outlook-events-app-settings');
    if (!info) {
      info = '{}'
    }
    this.settings = JSON.parse(info);
    if (info === '{}') {
      const init_settings: Settings = {
      };
      localStorage.setItem('e2outlook-events-app-settings', JSON.stringify(init_settings));
      this.settings = init_settings;
    }
  }

  getSettings(): Settings {
    this.initSettings();
    this.settings = JSON.parse(localStorage.getItem('e2outlook-events-app-settings') || '{}');
    return this.settings;
  }

  saveSettings(settings: Settings) {
    this.initSettings();
    this.settings = settings;
    localStorage.setItem('e2outlook-events-app-settings', JSON.stringify(settings));
  }

  getUser(): User | undefined {
    const settings = this.getSettings();
    if (!settings.user) {
      return;
    }

    const expirationRaw = settings.user.expiration_sso_login;

    // If there is no expiration set, keep the user and avoid clearing the session
    if (!expirationRaw) {
      return settings.user;
    }

    const expiration = moment(expirationRaw).utc();
    const now = moment().utc();

    // Only clear the user if a valid expiration exists and is in the past
    if (expiration.isValid() && now.isBefore(expiration)) {
      return settings.user;
    }

    this.user = undefined;
    settings.user = undefined;
    this.saveSettings(settings);
    return;
  }

  getOrganization() {
    const settings = this.getSettings();
    let idOrganization: number = 0;
    if (this.activated_route.children.length > 0) {
      const snapshot: ActivatedRouteSnapshot = this.activated_route.snapshot.children[0];
      idOrganization = Number(snapshot.paramMap.get('idOrganization'));
    }
    if (settings) {
      if (settings.organization && idOrganization) {
        if (settings.organization.idOrganization !== idOrganization) {
          settings.organization = undefined;
          this.saveSettings(settings);
          return;
        }
      }
      return settings.organization;
    }
    return;
  }

  saveOrganization(organization: any) {
    const settings = this.getSettings();
    settings.organization = organization;
    this.saveSettings(settings);
  }
}
