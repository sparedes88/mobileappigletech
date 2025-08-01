import { ComponentFixture, TestBed } from '@angular/core/testing';
import { OrganizationEventsPage } from './organization-events.page';

describe('OrganizationEventsPage', () => {
  let component: OrganizationEventsPage;
  let fixture: ComponentFixture<OrganizationEventsPage>;

  beforeEach(async(() => {
    fixture = TestBed.createComponent(OrganizationEventsPage);
    component = fixture.componentInstance;
    fixture.detectChanges();
  }));

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
