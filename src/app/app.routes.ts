import { Routes } from '@angular/router';
import { adminGuard } from './core/guards/auth-guard';
import { guestGuard } from './core/guards/guest-guard';

export const routes: Routes = [
  // ===== Admin (no public navbar) =====
  {
    path: 'admin/login',
    canActivate: [guestGuard],
    title: 'Admin login',
    loadComponent: () => import('./auth/login/login').then((m) => m.Login),
  },
  {
    path: 'admin',
    canActivate: [adminGuard],
    canActivateChild: [adminGuard],
    loadComponent: () => import('./admin/admin-layout/admin-layout').then((m) => m.AdminLayout),
    children: [
      { path: '', pathMatch: 'full', redirectTo: 'dashboard' },
      { path: 'dashboard', title: 'Dashboard', loadComponent: () => import('./admin/dashboard/dashboard').then((m) => m.Dashboard) },
      { path: 'courses', title: 'Manage courses', loadComponent: () => import('./admin/manage-courses/manage-courses').then((m) => m.ManageCourses) },
      { path: 'courses/new', title: 'Add course', loadComponent: () => import('./admin/course-form/course-form').then((m) => m.CourseForm) },
      { path: 'courses/edit/:id', title: 'Edit course', loadComponent: () => import('./admin/course-form/course-form').then((m) => m.CourseForm) },
      { path: 'departments', title: 'Manage departments', loadComponent: () => import('./admin/manage-departments/manage-departments').then((m) => m.ManageDepartments) },
      { path: 'instructors', title: 'Manage instructors', loadComponent: () => import('./admin/manage-instructors/manage-instructors').then((m) => m.ManageInstructors) },
      { path: 'sections', title: 'Manage sections', loadComponent: () => import('./admin/manage-sections/manage-sections').then((m) => m.ManageSections) },
      { path: 'students', title: 'Manage students', loadComponent: () => import('./admin/manage-students/manage-students').then((m) => m.ManageStudents) },
      { path: 'registrations', title: 'Manage registrations', loadComponent: () => import('./admin/manage-registrations/manage-registrations').then((m) => m.ManageRegistrations) },
      { path: '**', redirectTo: 'dashboard' },
    ],
  },

  // ===== Public site (navbar + footer) =====
  {
    path: '',
    loadComponent: () => import('./layout/public-layout/public-layout').then((m) => m.PublicLayout),
    children: [
      { path: '', pathMatch: 'full', title: 'Home', loadComponent: () => import('./pages/home/home').then((m) => m.Home) },
      { path: 'courses', title: 'Courses', loadComponent: () => import('./pages/courses/courses').then((m) => m.Courses) },
      { path: 'courses/:id', title: 'Course details', loadComponent: () => import('./pages/course-details/course-details').then((m) => m.CourseDetails) },
      { path: 'departments', title: 'Departments', loadComponent: () => import('./pages/departments/departments').then((m) => m.Departments) },
      { path: 'about', title: 'About', loadComponent: () => import('./pages/about/about').then((m) => m.About) },
      { path: 'contact', title: 'Contact', loadComponent: () => import('./pages/contact/contact').then((m) => m.Contact) },
      { path: 'register-student', title: 'Student registration', loadComponent: () => import('./pages/student-registration/student-registration').then((m) => m.StudentRegistration) },
      { path: 'register-course/:courseId/:sectionId', title: 'Course registration', loadComponent: () => import('./pages/course-registration/course-registration').then((m) => m.CourseRegistration) },
      { path: 'my-courses', title: 'My courses', loadComponent: () => import('./pages/my-courses/my-courses').then((m) => m.MyCourses) },
      { path: '**', title: 'Page not found', loadComponent: () => import('./pages/not-found/not-found').then((m) => m.NotFound) },
    ],
  },
];
