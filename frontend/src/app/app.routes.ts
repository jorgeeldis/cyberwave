import { Routes } from '@angular/router';

export const routes: Routes = [
    {
    path: '',
    pathMatch: 'full',
    redirectTo: 'boot'
  },
  {
    path: 'boot',
    loadChildren: () => import('./features/boot/routes').then((m) => m.boot_routes),
  },
  {
    path: 'idle',
    loadChildren: () => import('./features/idle/routes').then((m) => m.idle_routes),
  },
  {
    path: 'greeting',
    loadChildren: () => import('./features/greeting/routes').then((m) => m.greeting_routes),
  },
  {
    path: 'menu',
    loadChildren: () => import('./features/menu/routes').then((m) => m.menu_routes),
  },
  {
    path: 'cart',
    loadChildren: () => import('./features/cart/routes').then((m) => m.cart_routes),
  },
  {
    path: 'order_summary',
    loadChildren: () => import('./features/order-summary/routes').then((m) => m.order_summary_routes),
  },
  {
    path: 'order_placed',
    loadChildren: () => import('./features/order-placed/routes').then((m) => m.order_placed_routes),
  },
  {
    path: 'thanks',
    loadChildren: () => import('./features/thanks/routes').then((m) => m.thanks_routes),
  },
  {
    path: 'staff',
    loadChildren: () => import('./features/staff/routes').then((m) => m.staff_routes),
  },
  {
    path: 'post_dine',
    loadChildren: () => import('./features/post-dine/routes').then((m) => m.postdine_routes),
  }
];
