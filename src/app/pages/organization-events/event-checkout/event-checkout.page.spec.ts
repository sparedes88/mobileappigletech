import { ComponentFixture, TestBed } from '@angular/core/testing';
import { EventCheckoutPage } from './event-checkout.page';

describe('EventCheckoutPage', () => {
  let component: EventCheckoutPage;
  let fixture: ComponentFixture<EventCheckoutPage>;

  beforeEach(async(() => {
    fixture = TestBed.createComponent(EventCheckoutPage);
    component = fixture.componentInstance;
    fixture.detectChanges();
  }));

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
