import { Routes } from '@angular/router';
import { Servico } from './servico/servico';

export const routes: Routes = [
  {
    path: '',
    redirectTo: 'servico',
    pathMatch: 'full',
  },
  {
    path: 'servico',
    component: Servico,
  },
  {
    path: '**',
    redirectTo: 'servico',
  },
];
