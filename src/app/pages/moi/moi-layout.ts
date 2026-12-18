import { Component, inject } from '@angular/core';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { Auth } from '../../auth/auth';

@Component({
  selector: 'app-moi-layout',
  imports: [RouterLink, RouterLinkActive, RouterOutlet],
  template: `
    <div class="mb-6">
      <h1 class="font-display text-3xl font-bold">
        Espace membre · {{ auth.utilisateur()?.pseudo }}
      </h1>
      <p class="mt-1 text-xs text-zinc-500">
        {{ auth.utilisateur()?.email }} · Rôle {{ auth.utilisateur()?.role }}
      </p>
    </div>

    <nav
      class="mb-6 flex flex-wrap gap-2 border-b border-zinc-200 pb-3 text-xs font-semibold dark:border-zinc-800"
    >
      @for (lien of onglets; track lien.path) {
        <a
          [routerLink]="lien.path"
          routerLinkActive="bg-cuivre text-white"
          class="rounded-lg px-3 py-1.5 text-zinc-700 hover:bg-zinc-200/70 dark:text-zinc-300 dark:hover:bg-zinc-800"
        >
          {{ lien.label }}
        </a>
      }
    </nav>

    <router-outlet />
  `,
})
export class MoiLayout {
  protected readonly auth = inject(Auth);

  protected readonly onglets = [
    { path: '/moi/profil', label: 'Profil & WebSocket' },
    { path: '/moi/marque-pages', label: 'Marque-pages' },
    { path: '/moi/collections', label: 'Collections' },
    { path: '/moi/annotations', label: 'Annotations' },
    { path: '/moi/votes', label: 'Votes' },
    { path: '/moi/liens-courts', label: 'Liens courts' },
    { path: '/moi/recherches', label: 'Recherches' },
    { path: '/moi/signalements', label: 'Signalements' },
    { path: '/moi/export-import', label: 'Export / Import' },
  ];
}
