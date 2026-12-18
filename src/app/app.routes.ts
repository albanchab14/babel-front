import { Routes } from '@angular/router';
import { Accueil } from './pages/accueil/accueil';

export const routes: Routes = [
  { path: '', component: Accueil, title: 'Accueil · La Bibliothèque de Babel' },
  {
    path: 'pages/:adresse',
    loadComponent: () => import('./pages/lecteur/lecteur').then((m) => m.Lecteur),
    title: 'Lecture · La Bibliothèque de Babel',
  },
  {
    path: 'recherche',
    loadComponent: () => import('./pages/recherche/recherche').then((m) => m.Recherche),
    title: 'Recherche · La Bibliothèque de Babel',
  },
  {
    path: 'reseau',
    loadComponent: () => import('./pages/reseau/reseau').then((m) => m.Reseau),
    title: 'Réseau · La Bibliothèque de Babel',
  },
  {
    path: 'reseau/:identifiant',
    loadComponent: () =>
      import('./pages/reseau/bibliotheque-detail').then((m) => m.BibliothequeDetail),
    title: 'Bibliothèque · La Bibliothèque de Babel',
  },
  {
    path: 'reseau/:identifiant/collections/:id',
    loadComponent: () =>
      import('./pages/reseau/collection-publique').then((m) => m.CollectionPublique),
    title: 'Collection publique · La Bibliothèque de Babel',
  },
  {
    path: 'l/:slug',
    loadComponent: () => import('./pages/lien-court/lien-court').then((m) => m.LienCourtPage),
    title: 'Lien court · La Bibliothèque de Babel',
  },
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