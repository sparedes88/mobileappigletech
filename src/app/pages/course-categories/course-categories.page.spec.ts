import { ComponentFixture, TestBed } from '@angular/core/testing';
import { CourseCategoriesPage } from './course-categories.page';

describe('CourseCategoriesPage', () => {
  let component: CourseCategoriesPage;
  let fixture: ComponentFixture<CourseCategoriesPage>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      declarations: [CourseCategoriesPage]
    });
    fixture = TestBed.createComponent(CourseCategoriesPage);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
