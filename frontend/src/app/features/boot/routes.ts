import { Routes } from '@angular/router';

export const boot_routes: Routes = [
  {
    path: '',
    loadComponent: () => import('./boot').then((m) => m.Boot),
  },
];