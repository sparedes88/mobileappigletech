import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { SettingsEvent } from 'src/app/models/event.model';
import { EventService } from 'src/app/services/event.service';
import { OrganizationService } from 'src/app/services/organization.service';
import { UtilityService } from 'src/app/services/utility.service';
import { EventMainFormComponent } from './event-main-form/event-main-form.component';
import { AppSettingsService } from 'src/app/services/app-settings.service';
import { User } from 'src/app/models/user.model';
import { UserService } from 'src/app/services/user.service';

@Component({
  selector: 'app-organization-events',
  templateUrl: './organization-events.page.html',
  styleUrls: ['./organization-events.page.scss'],
})
export class OrganizationEventsPage implements OnInit {

  idOrganization!: number;
  is_nav: boolean = false;
  component = EventMainFormComponent;

  organization: any;

  events = []
  load_items: any[] = [{}, {}, {}, {}];

  settings!: SettingsEvent;
  page: number = 1;
  click_counter = 0;
  loaded: boolean = true;

  user: User | undefined;

  constructor(
    public utility_service: UtilityService,
    private event_service: EventService,
    private activated_route: ActivatedRoute,
    private organization_service: OrganizationService,
    private app_settings_service: AppSettingsService,
    private router: Router,
    private user_service: UserService
  ) {
    this.idOrganization = this.activated_route.snapshot.params['idOrganization'];
    this.user = this.app_settings_service.getUser();
  }

  get first_event(): any {
    return this.events.length > 0 ? this.events[0] : null;
  }

  get other_events(): any[] {
    return this.events.slice(1);
  }

  get link_to() {
    const user = this.app_settings_service.getUser();
    if (user) {
      return `/profile`;
    }
    return `/login`
  }

  get params() {
    const user = this.app_settings_service.getUser();
    if (user) {
      return {};
    }
    return { redirect: this.router.url }
  }

  get has_permission(): boolean {
    return this.utility_service.testing || this.click_counter > 3 || (this.user?.user_type_id === 1 || this.user?.is_superuser == true); 
  }

  ngOnInit() {
    this.getOrganization();
    if (this.user) {
      this.checkUserType();
    }
    this.defineViewType();
  }

  async checkUserType() {
    if (this.user) {

      const params = {
        idUser: this.user?.idUser,
        idOrganization: this.idOrganization
      }
      const response: any = await this.user_service.checkUserType(params)
        .catch((error: any) => {
          console.error(error);
          return;
        });
      const settings = this.app_settings_service.getSettings();
      if (response) {
        this.user.is_superuser = response.is_superuser;
        this.user.user_type_id = response.user_type_id;
        this.user.user_type = response.user_type;
      } else {
        delete this.user.user_type_id;
        delete this.user.user_type;
      }
      settings.user = this.user;
      this.app_settings_service.saveSettings(settings);
    }
  }

  async getOrganization() {
    const response = await this.organization_service.getOrganization(this.idOrganization)
      .catch(error => {
        console.error(error);
        return;
      });
    if (response) {
      this.organization = response.organization;
    }
  }
  async defineViewType() {
    this.loaded = true;
    const response: any = await this.event_service.getViewType(this.idOrganization, 'publish')
      .catch(error => {
        console.error(error);
        return;
      })
    if (response) {
      this.settings = response.settings;
    }
    this.getEventsByView();
  }

  async getEventsByView() {
    const response: any = await this.event_service.getEventsByView(this.idOrganization, 'publish', this.page)
      .catch(error => {
        console.error(error);
        return;
      });
    if (response) {
      this.events = response.events.periodic.concat(response.events.standalone);
    }
    this.loaded = false;
  }

  displayCreateButton() {
    this.click_counter++;
  }

  async ionViewWillEnter() {
    this.getOrganization();
    this.defineViewType();
    this.checkUserType();
  }
}
