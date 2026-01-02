import { NgModule } from '@angular/core';
import { ActivatedRouteSnapshot, PreloadAllModules, RouterModule, RouterStateSnapshot, Routes } from '@angular/router';
import { AuthGuard, UserIsLoggedInGuard } from './guards/user-is-logged-in.guard';
import { environment } from '../environments/environment';

const routes: Routes = [
  {
    path: '',
    redirectTo: environment.production && environment.singleChurchMode ? `church/${environment.churchId}` : 'search',
    pathMatch: 'full'
  },
  {
    path: 'search',
    loadChildren: () => import('./pages/landing-v2/landing-v2.module').then(m => m.LandingV2PageModule)

  },
  {
    path: 'church/:churchId',
    loadChildren: () => import('./pages/course-categories/course-categories.module').then(m => m.CourseCategoriesPageModule)
  },
  {
    path: 'church/:churchId/church-detail',
    loadChildren: () => import('./pages/church-detail/church-detail.module').then(m => m.ChurchDetailPageModule)
  },
  {
    path: 'church/:churchId/card/:cardType/:categoryIds',
    loadChildren: () => import('./pages/course-categories/course-categories.module').then(m => m.CourseCategoriesPageModule)
  },
  {
    path: 'church/:churchId/course-categories/:categoryIds',
    loadChildren: () => import('./pages/course-categories/course-categories.module').then(m => m.CourseCategoriesPageModule)
  },
  {
    path: 'church/:churchId/course-subcategories/:categoryId',
    loadChildren: () => import('./pages/course-subcategories/course-subcategories.module').then(m => m.CourseSubcategoriesPageModule)
  },
  {
    path: 'church/:churchId/subcategory-detail/:categoryId/:subcategoryId',
    loadChildren: () => import('./pages/subcategory-detail/subcategory-detail.module').then(m => m.SubcategoryDetailPageModule)
  },
  {
    path: ':idOrganization/events',
    loadChildren: () => import('./pages/organization-events/organization-events.module').then(m => m.OrganizationEventsPageModule)
  },
  {
    path: 'profile',
    canActivate: [/*IsLoggedGuard*/],
    loadChildren: () => import('./pages/users/profile/profile.module').then(m => m.ProfilePageModule)
  },
  {
    path: 'login',
    canActivate: [AuthGuard],
    loadChildren: () => import('./pages/users/login/login.module').then(m => m.LoginPageModule)
  },
  {
    path: 'register',
    canActivate: [AuthGuard],
    loadChildren: () => import('./pages/users/register/register.module').then(m => m.RegisterPageModule)
  },
];

@NgModule({
  imports: [
    RouterModule.forRoot(routes, { preloadingStrategy: PreloadAllModules })
  ],
  exports: [RouterModule]
})
export class AppRoutingModule { }
