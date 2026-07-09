import { Routes } from '@angular/router';

export const postdine_routes: Routes = [
  {
    path: '',
    loadComponent: () => import('./post-dine').then((m) => m.PostDine),
  },
];