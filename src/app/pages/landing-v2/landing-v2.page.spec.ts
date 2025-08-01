import { ComponentFixture, TestBed } from '@angular/core/testing';
import { LandingV2Page } from './landing-v2.page';

describe('LandingV2Page', () => {
  let component: LandingV2Page;
  let fixture: ComponentFixture<LandingV2Page>;

  beforeEach(async(() => {
    fixture = TestBed.createComponent(LandingV2Page);
    component = fixture.componentInstance;
    fixture.detectChanges();
  }));

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
