import { ComponentFixture, TestBed } from '@angular/core/testing';
import { SubcategoryDetailPage } from './subcategory-detail.page';

describe('SubcategoryDetailPage', () => {
  let component: SubcategoryDetailPage;
  let fixture: ComponentFixture<SubcategoryDetailPage>;

  beforeEach(async(() => {
    fixture = TestBed.createComponent(SubcategoryDetailPage);
    component = fixture.componentInstance;
    fixture.detectChanges();
  }));

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
