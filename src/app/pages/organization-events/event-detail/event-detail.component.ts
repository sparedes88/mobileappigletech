import { Component, Input, OnInit } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { EventService } from 'src/app/services/event.service';
import { OrganizationService } from 'src/app/services/organization.service';
import { Browser } from '@capacitor/browser';
import { DecimalPipe } from '@angular/common';
import { NavController, Platform } from '@ionic/angular';
import { SafePipe } from 'src/app/pipes/safe.pipe';
import { AppSettingsService } from 'src/app/services/app-settings.service';
@Component({
  selector: 'app-event-detail',
  templateUrl: './event-detail.component.html',
  styleUrls: ['./event-detail.component.scss'],
})
export class EventDetailComponent implements OnInit {

  @Input() idOrganization: number;
  @Input() idEvent: number;
  @Input() is_preview: boolean = false;
  @Input() event: any;

  is_local_path: boolean = false;

  organization: any;
  width: number = 0;

  constructor(
    private organization_service: OrganizationService,
    private event_service: EventService,
    private activated_route: ActivatedRoute,
    private decimal_pipe: DecimalPipe,
    private platform: Platform,
    private nav_ctrl: NavController,
    private safe_pipe: SafePipe,
    private app_settings_service: AppSettingsService
  ) {
    this.idOrganization = this.activated_route.snapshot.params['idOrganization'];
    this.idEvent = this.activated_route.snapshot.params['idEvent'];
  }

  get ticket_cost(): string {
    if (this.event) {
      if (this.event.localities.length > 0) {
        if (this.event.localities.length === 1) {
          return `${this.decimal_pipe.transform(this.event.localities[0].cost, '1.2-2')}`;
        } else {
          const min = this.event.localities.reduce((prev: any, current: any) => {
            return (prev.cost < current.cost) ? prev : current;
          })?.cost || 0;
          const max = this.event.localities.reduce((prev: any, current: any) => {
            return (prev.cost > current.cost) ? prev : current;
          })?.cost || 0;

          if (min === 0 && max === 0) {
            return `Free`;
          }
          return `${this.decimal_pipe.transform(min, '1.2-2')} - $${this.decimal_pipe.transform(max, '1.2-2')}`
        }
      }
      if (this.event.ticket_cost === 0) {
        return 'Free';
      } else {
        return `${this.decimal_pipe.transform(this.event.ticket_cost, '1.2-2')}`;
      }
    }
    return '';
  }

  get picture_banner() {
    if (this.event) {
      if (this.event.file_info) {
        if (this.event.file_info.src_path) {
          if (
            this.event.file_info.src_path.startsWith('blob') ||
            this.event.file_info.src_path.startsWith('capacitor') ||
            this.event.file_info.src_path.startsWith('http')
          ) {
            this.is_local_path = true;
          }
          return this.event.file_info.src_path;
        }
      }
    }
    if (this.organization) {
      if (this.organization.banner) {
        this.is_local_path = false;
        return this.organization.banner;
      }
    }
  }

  ngOnInit() {
    this.init();
  }

  async init() {
    await this.getOrganization();
    this.app_settings_service.getOrganization();
    setTimeout(async () => {
      await this.getDetail();
    }, 500);
    const width = this.platform.width();
    this.width = width;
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

  async getDetail() {
    if (!this.is_preview) {
      const response: any = await this.event_service.getEventDetail(this.idEvent);
      if (response) {
        this.event = response;
      }
    } else {
      console.log(this.event);

    }
  }

  async goToRegister() {
    if (this.event) {
      let register_link = `https://iglesiatech.app/group/events/detail/${this.idEvent}?action=register`

      if (this.event.register) {
        console.log(this.event.register);
        if (this.event.register.want_register) {
          register_link = this.event.register.link;
          await Browser.open({ url: register_link, windowName: '_system' });
        } else {
          await this.nav_ctrl.navigateForward(`/${this.idOrganization}/events/detail/${this.idEvent}/checkout`, {});
        }
      } else {
        await this.nav_ctrl.navigateForward(`/${this.idOrganization}/events/detail/${this.idEvent}/checkout`, {});
      }
    }
  }

  getPaddingRatio(span_element: HTMLElement): { [key: string]: string } {
    const frame: any = span_element.firstElementChild;
    if (frame) {
      if (frame.width && frame.height) {
        const aspect_ratio = frame.height / frame.width * 100;
        const style =
          { 'padding-bottom': `${aspect_ratio}%` }
        return style;
      }
    }
    return {};
  }

  sanitizeFrame(item: any) {
    if (!item.sanitized) {
      item.clean_value = this.safe_pipe.transform(item.video_frame, 'html');
      item.sanitized = true;
    }
    return item.clean_value;
  }

}
