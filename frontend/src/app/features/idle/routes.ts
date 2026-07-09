import { Routes } from '@angular/router';

export const idle_routes: Routes = [
  {
    path: '',
    loadComponent: () => import('./idle').then((m) => m.Idle),
  },
];