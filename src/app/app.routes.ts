import { Routes } from '@angular/router';

export const routes: Routes = [
  {
    path: 'connexion',
    loadComponent: () => import('./pages/auth/connexion').then((m) => m.Connexion),
    title: 'Connexion · La Bibliothèque de Babel',
  },
  {
    path: 'inscription',
    loadComponent: () => import('./pages/auth/inscription').then((m) => m.Inscription),
    title: 'Inscription · La Bibliothèque de Babel',
  },
  {
    path: '**',
    loadComponent: () => import('./layout/not-found').then((m) => m.NotFound),
    title: 'Page introuvable · La Bibliothèque de Babel',
  },
];