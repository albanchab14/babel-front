import { Component, inject } from '@angular/core';
import { Router, RouterLink, RouterLinkActive } from '@angular/router';
import { InfosStore } from '../api/infos';
import { Auth } from '../auth/auth';
import { WsService } from '../realtime/ws.service';
import { Theme } from '../ui/theme';

@Component({
  selector: 'app-navbar',
  imports: [RouterLink, RouterLinkActive],
  template: `
    <header
      class="border-b border-zinc-200 bg-white/90 backdrop-blur dark:border-zinc-800 dark:bg-zinc-900/90"
    >
      <nav
        class="mx-auto flex max-w-6xl flex-wrap items-center gap-x-5 gap-y-2 px-4 py-3 sm:px-6"
        aria-label="Navigation principale"
      >
        <a routerLink="/" class="font-display text-xl font-bold tracking-tight">
          Bibliothèque de <span class="text-cuivre dark:text-or">Babel</span>
        </a>

        <a
          routerLink="/"
          routerLinkActive="text-cuivre dark:text-or"
          [routerLinkActiveOptions]="{ exact: true }"
          class="text-sm font-medium hover:text-cuivre dark:hover:text-or"
        >
          Accueil
        </a>

        <a
          routerLink="/pages/0-w1-s1-v1:1"
          routerLinkActive="text-cuivre dark:text-or"
          class="text-sm font-medium hover:text-cuivre dark:hover:text-or"
        >
          Lire
        </a>

        <a
          routerLink="/recherche"
          routerLinkActive="text-cuivre dark:text-or"
          class="text-sm font-medium hover:text-cuivre dark:hover:text-or"
        >
          Recherche
        </a>

        <a
          routerLink="/reseau"
          routerLinkActive="text-cuivre dark:text-or"
          class="text-sm font-medium hover:text-cuivre dark:hover:text-or"
        >
          Réseau
        </a>

        @if (auth.connecte()) {
          <a
            routerLink="/moi"
            routerLinkActive="text-cuivre dark:text-or"
            class="text-sm font-medium hover:text-cuivre dark:hover:text-or"
          >
            Mon espace
          </a>
        }

        <div class="ml-auto flex items-center gap-3">
          @if (auth.connecte() && ws.etat() === 'connecte') {
            <span
              class="hidden items-center gap-1.5 rounded-full bg-emerald-100 px-2.5 py-0.5 text-xs font-medium text-emerald-800 sm:inline-flex dark:bg-emerald-950 dark:text-emerald-300"
              title="Connecté au canal WebSocket privé Reverb"
            >
              <span class="size-1.5 rounded-full bg-emerald-500"></span>
              WS
            </span>
          }

          <button
            type="button"
            class="size-9 rounded-full text-base hover:bg-zinc-100 dark:hover:bg-zinc-800"
            [attr.aria-label]="theme.sombre() ? 'Passer au thème clair' : 'Passer au thème sombre'"
            (click)="theme.basculer()"
          >
            {{ theme.sombre() ? '☀' : '☾' }}
          </button>

          @if (auth.utilisateur(); as user) {
            <a
              routerLink="/moi/profil"
              class="text-sm font-semibold hover:underline"
              [title]="infosStore.infos()?.nom ?? ''"
            >
              {{ user.pseudo }}
            </a>
            <button
              type="button"
              class="rounded-lg border border-zinc-300 px-3 py-1.5 text-xs font-semibold hover:bg-zinc-100 dark:border-zinc-700 dark:hover:bg-zinc-800"
              (click)="deconnecter()"
            >
              Déconnexion
            </button>
          } @else {
            <a
              routerLink="/connexion"
              class="rounded-lg border border-zinc-300 px-3 py-1.5 text-sm font-medium hover:bg-zinc-100 dark:border-zinc-700 dark:hover:bg-zinc-800"
            >
              Connexion
            </a>
            <a
              routerLink="/inscription"
              class="rounded-lg bg-cuivre px-3 py-1.5 text-sm font-semibold text-white hover:bg-cuivre/90"
            >
              Inscription
            </a>
          }
        </div>
      </nav>
    </header>
  `,
})
export class Navbar {
  private readonly router = inject(Router);
  protected readonly auth = inject(Auth);
  protected readonly theme = inject(Theme);
  protected readonly infosStore = inject(InfosStore);
  protected readonly ws = inject(WsService);

  protected async deconnecter(): Promise<void> {
    await this.auth.deconnecter();
    await this.router.navigateByUrl('/');
  }
}
