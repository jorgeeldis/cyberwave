import { Routes } from '@angular/router';

export const order_summary_routes: Routes = [
  {
    path: '',
    loadComponent: () => import('./order-summary').then((m) => m.Order_summary),
  },
];