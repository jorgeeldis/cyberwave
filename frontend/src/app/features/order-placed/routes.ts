import { Routes } from '@angular/router';

export const order_placed_routes: Routes = [
  {
    path: '',
    loadComponent: () => import('./order-placed').then((m) => m.Order_placed),
  },
];