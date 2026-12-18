import { Routes } from '@angular/router';
import { authGuard } from './auth/auth-guard';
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
    path: 'moi',
    canActivate: [authGuard],
    loadComponent: () => import('./pages/moi/moi-layout').then((m) => m.MoiLayout),
    children: [
      { path: '', pathMatch: 'full', redirectTo: 'profil' },
      {
        path: 'profil',
        loadComponent: () => import('./pages/moi/profil').then((m) => m.Profil),
        title: 'Mon profil · Babel',
      },
      {
        path: 'marque-pages',
        loadComponent: () => import('./pages/moi/marque-pages').then((m) => m.MarquePages),
        title: 'Mes marque-pages · Babel',
      },
      {
        path: 'collections',
        loadComponent: () => import('./pages/moi/collections').then((m) => m.MesCollections),
        title: 'Mes collections · Babel',
      },
      {
        path: 'collections/:id',
        loadComponent: () =>
          import('./pages/moi/collection-detail').then((m) => m.MaCollectionDetail),
        title: 'Ma collection · Babel',
      },
      {
        path: 'annotations',
        loadComponent: () => import('./pages/moi/annotations').then((m) => m.MesAnnotations),
        title: 'Mes annotations · Babel',
      },
      {
        path: 'votes',
        loadComponent: () => import('./pages/moi/votes-liens-recherches').then((m) => m.MesVotes),
        title: 'Mes votes · Babel',
      },
      {
        path: 'liens-courts',
        loadComponent: () =>
          import('./pages/moi/votes-liens-recherches').then((m) => m.MesLiensCourts),
        title: 'Mes liens courts · Babel',
      },
      {
        path: 'recherches',
        loadComponent: () =>
          import('./pages/moi/votes-liens-recherches').then((m) => m.MesRecherches),
        title: 'Mon historique · Babel',
      },
      {
        path: 'signalements',
        loadComponent: () =>
          import('./pages/moi/votes-liens-recherches').then((m) => m.MesSignalements),
        title: 'Mes signalements · Babel',
      },
      {
        path: 'export-import',
        loadComponent: () => import('./pages/moi/export-import').then((m) => m.ExportImport),
        title: 'Export / Import · Babel',
      },
    ],
  },
  {
    path: '**',
    loadComponent: () => import('./layout/not-found').then((m) => m.NotFound),
    title: 'Page introuvable · La Bibliothèque de Babel',
  },
];
