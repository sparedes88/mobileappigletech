import { ComponentFixture, TestBed } from '@angular/core/testing';
import { CourseSubcategoriesPage } from './course-subcategories.page';

describe('CourseSubcategoriesPage', () => {
  let component: CourseSubcategoriesPage;
  let fixture: ComponentFixture<CourseSubcategoriesPage>;

  beforeEach(async(() => {
    fixture = TestBed.createComponent(CourseSubcategoriesPage);
    component = fixture.componentInstance;
    fixture.detectChanges();
  }));

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
