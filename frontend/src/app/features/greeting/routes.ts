import { Routes } from '@angular/router';

export const greeting_routes: Routes = [
  {
    path: '',
    loadComponent: () => import('./greeting').then((m) => m.Greeting),
  },
];