import { Injectable, inject } from '@angular/core';
import { ActivatedRouteSnapshot, CanActivate, CanActivateFn, Router, RouterStateSnapshot, UrlTree } from '@angular/router';
import { Observable } from 'rxjs';
import { AppSettingsService } from '../services/app-settings.service';
import * as moment from 'moment-timezone';
import { NavController } from '@ionic/angular';
import { Auth } from '@angular/fire/auth';

@Injectable({
  providedIn: 'root'
})
export class UserIsLoggedInGuard {

  constructor(
    private app_settings_service: AppSettingsService,
    private nav_ctrl: NavController,
    private auth: Auth
  ) {

  }

  canActivate(
    route: ActivatedRouteSnapshot, state: RouterStateSnapshot
  ) {
    if (state.url.startsWith('/login')) {
      const user = this.app_settings_service.getUser();
      const firebaseUser = this.auth.currentUser;

      if (user || firebaseUser) {
        console.log('🔒 Login guard: user already authenticated, redirecting to profile');
        this.nav_ctrl.navigateRoot('/profile', { animated: false, replaceUrl: true });
        return false;
      }
    }
    return true;
  }
}

export const AuthGuard: CanActivateFn = (next: ActivatedRouteSnapshot, state: RouterStateSnapshot): boolean => {
  return inject(UserIsLoggedInGuard).canActivate(next, state);
}
