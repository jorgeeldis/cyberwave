import { Routes } from '@angular/router';

export const staff_routes: Routes = [
  {
    path: '',
    loadComponent: () => import('./staff').then((m) => m.Staff),
  },
];