import { Component, inject } from '@angular/core';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { Auth } from '../../auth/auth';

@Component({
  selector: 'app-moi-layout',
  imports: [RouterLink, RouterLinkActive, RouterOutlet],
  template: `
    <div class="carte mb-5 p-4 sm:mb-6 sm:p-5">
      <p class="etiquette-archive">Cabinet personnel</p>
      <div class="mt-1 flex flex-wrap items-baseline justify-between gap-2">
        <h1 class="font-display text-2xl font-bold sm:text-3xl">
          {{ auth.utilisateur()?.pseudo }}
        </h1>
        <span
          class="rounded-full border border-cuivre/25 bg-cuivre/10 px-2.5 py-0.5 font-mono text-[11px] font-medium text-cuivre dark:border-or/30 dark:bg-or/10 dark:text-or"
        >
          {{ auth.utilisateur()?.role }}
        </span>
      </div>
      <p class="mt-1 truncate text-xs text-zinc-500 dark:text-zinc-400">
        {{ auth.utilisateur()?.email }}
      </p>
    </div>

    <nav
      class="-mx-4 mb-6 flex gap-1.5 overflow-x-auto border-b border-sable/80 px-4 pb-3 text-xs font-semibold sm:mx-0 sm:flex-wrap sm:px-0 dark:border-nuit-bord"
      aria-label="Rubriques de l'espace membre"
    >
      @for (lien of onglets; track lien.path) {
        <a
          [routerLink]="lien.path"
          routerLinkActive="bg-cuivre text-white shadow-2xs"
          class="inline-flex min-h-9 shrink-0 items-center rounded-xl px-3.5 py-1.5 text-zinc-700 transition hover:bg-velin dark:text-zinc-300 dark:hover:bg-nuit-carte"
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
