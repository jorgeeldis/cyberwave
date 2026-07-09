import { Routes } from '@angular/router';

export const cart_routes: Routes = [
  {
    path: '',
    loadComponent: () => import('./cart').then((m) => m.Cart),
  },
];