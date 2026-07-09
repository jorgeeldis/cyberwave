import { Routes } from '@angular/router';

export const thanks_routes: Routes = [
  {
    path: '',
    loadComponent: () => import('./thanks').then((m) => m.Thanks),
  },
];