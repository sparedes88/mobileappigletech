import { Injectable, inject } from '@angular/core';
import { ActivatedRouteSnapshot, CanActivate, CanActivateFn, Router, RouterStateSnapshot, UrlTree } from '@angular/router';
import { Observable } from 'rxjs';
import { AppSettingsService } from '../services/app-settings.service';
import * as moment from 'moment-timezone';
import { NavController } from '@ionic/angular';

@Injectable({
  providedIn: 'root'
})
export class UserIsLoggedInGuard {

  constructor(
    private app_settings_service: AppSettingsService,
    private nav_ctrl: NavController
  ) {

  }

  canActivate(
    route: ActivatedRouteSnapshot, state: RouterStateSnapshot
  ) {
    if (state.url.startsWith('/login')) {
      const user = this.app_settings_service.getUser();
      if (user) {
        console.log(user);
        
        this.nav_ctrl.navigateRoot('/profile');
        return false;
      }
    }
    return true;
  }
}

export const AuthGuard: CanActivateFn = (next: ActivatedRouteSnapshot, state: RouterStateSnapshot): boolean => {
  return inject(UserIsLoggedInGuard).canActivate(next, state);
}
