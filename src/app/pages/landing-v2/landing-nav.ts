import { Component } from '@angular/core';
import { LandingV2Page } from './landing-v2.page';

@Component({
  selector: 'app-landing-nav',
  template: `<ion-nav [root]="component"></ion-nav>`,
})
export class LandingNavComponent {
  component = LandingV2Page;
}