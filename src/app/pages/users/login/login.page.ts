import { Component, OnInit } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { NavController } from '@ionic/angular';
import { AppSettingsService } from 'src/app/services/app-settings.service';

@Component({
  selector: 'app-login',
  templateUrl: './login.page.html',
  styleUrls: ['./login.page.scss'],
})
export class LoginPage implements OnInit {

  constructor(
    private nav_ctrl: NavController,
    private app_settings_service: AppSettingsService,
    private activated_route: ActivatedRoute,
  ) { }

  ngOnInit() {
  }

  onLogin(response?: any) {
    console.log(this.activated_route);
    const redirect_url = this.activated_route.snapshot.queryParamMap.get('redirect');
    if (redirect_url) {
      this.nav_ctrl.navigateRoot(redirect_url);
    } else {
      let url: string;
      const settings = this.app_settings_service.getSettings();
      if (settings.organization) {
        url = `/${settings.organization.idOrganization}/events`;
      } else {
        url = '/profile';
      }
      this.nav_ctrl.navigateRoot(url)
    }
  }

}
