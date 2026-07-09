import { Routes } from '@angular/router';

export const menu_routes: Routes = [
  {
    path: '',
    loadComponent: () => import('./menu').then((m) => m.Menu),
  },
];