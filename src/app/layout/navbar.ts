import { Component, inject, signal } from '@angular/core';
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
      class="sticky top-0 z-40 border-b border-sable/85 bg-velin/90 backdrop-blur-md dark:border-nuit-bord dark:bg-nuit-carte/90"
    >
      <div class="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-2.5 sm:px-6">
        <!-- Emblème hexagonal + titre -->
        <a
          routerLink="/"
          (click)="fermerMenu()"
          class="group flex min-h-10 items-center gap-2.5 font-display text-lg font-bold tracking-tight sm:text-xl"
        >
          <span
            class="flex size-8 shrink-0 items-center justify-center rounded-lg border border-cuivre/30 bg-cuivre/10 text-cuivre transition group-hover:scale-105 dark:border-or/30 dark:bg-or/10 dark:text-or"
            aria-hidden="true"
          >
            <svg class="size-4.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8">
              <polygon points="12 2 21 7 21 17 12 22 3 17 3 7 12 2" />
              <circle cx="12" cy="12" r="2.2" fill="currentColor" />
            </svg>
          </span>
          <span>
            <span class="hidden sm:inline">Bibliothèque de </span>
            <span class="text-cuivre dark:text-or">Babel</span>
          </span>
        </a>

        <!-- Navigation desktop (md+) -->
        <nav class="hidden items-center gap-1 md:flex" aria-label="Navigation principale">
          <a
            routerLink="/"
            routerLinkActive="bg-cuivre/10 text-cuivre dark:bg-or/15 dark:text-or"
            [routerLinkActiveOptions]="{ exact: true }"
            class="rounded-lg px-3 py-1.5 text-sm font-medium transition hover:bg-parchemin dark:hover:bg-nuit"
          >
            Accueil
          </a>
          <a
            routerLink="/pages/0-w1-s1-v1:1"
            routerLinkActive="bg-cuivre/10 text-cuivre dark:bg-or/15 dark:text-or"
            class="rounded-lg px-3 py-1.5 text-sm font-medium transition hover:bg-parchemin dark:hover:bg-nuit"
          >
            Lire
          </a>
          <a
            routerLink="/recherche"
            routerLinkActive="bg-cuivre/10 text-cuivre dark:bg-or/15 dark:text-or"
            class="rounded-lg px-3 py-1.5 text-sm font-medium transition hover:bg-parchemin dark:hover:bg-nuit"
          >
            Recherche
          </a>
          <a
            routerLink="/reseau"
            routerLinkActive="bg-cuivre/10 text-cuivre dark:bg-or/15 dark:text-or"
            class="rounded-lg px-3 py-1.5 text-sm font-medium transition hover:bg-parchemin dark:hover:bg-nuit"
          >
            Réseau
          </a>
          @if (auth.connecte()) {
            <a
              routerLink="/moi"
              routerLinkActive="bg-cuivre/10 text-cuivre dark:bg-or/15 dark:text-or"
              class="rounded-lg px-3 py-1.5 text-sm font-medium transition hover:bg-parchemin dark:hover:bg-nuit"
            >
              Mon espace
            </a>
          }
        </nav>

        <!-- Actions droites (desktop + mobile) -->
        <div class="flex items-center gap-1.5 sm:gap-2">
          @if (auth.connecte() && ws.etat() === 'connecte') {
            <span
              class="inline-flex items-center gap-1.5 rounded-full border border-foret/25 bg-foret/10 px-2.5 py-0.5 font-mono text-[11px] font-medium text-foret dark:border-emerald-500/30 dark:bg-emerald-950/70 dark:text-emerald-300"
              title="Connecté au canal WebSocket privé Reverb"
            >
              <span class="size-1.5 animate-pulse rounded-full bg-emerald-500"></span>
              WS
            </span>
          }

          <button
            type="button"
            class="inline-flex size-10 items-center justify-center rounded-xl border border-transparent text-zinc-700 transition hover:border-sable hover:bg-parchemin dark:text-sable-clair dark:hover:border-nuit-bord dark:hover:bg-nuit"
            [attr.aria-label]="theme.sombre() ? 'Passer au thème clair' : 'Passer au thème sombre'"
            (click)="theme.basculer()"
          >
            @if (theme.sombre()) {
              <svg class="size-4.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8">
                <circle cx="12" cy="12" r="4" />
                <path d="M12 2v2m0 16v2M4.93 4.93l1.41 1.41m11.32 11.32 1.41 1.41M2 12h2m16 0h2M4.93 19.07l1.41-1.41m11.32-11.32 1.41-1.41" />
              </svg>
            } @else {
              <svg class="size-4.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8">
                <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79Z" />
              </svg>
            }
          </button>

          <!-- Compte desktop -->
          <div class="hidden items-center gap-2 md:flex">
            @if (auth.utilisateur(); as user) {
              <a
                routerLink="/moi/profil"
                class="rounded-lg px-2.5 py-1.5 text-sm font-semibold text-encre hover:text-cuivre dark:text-sable-clair dark:hover:text-or"
                [title]="infosStore.infos()?.nom ?? ''"
              >
                {{ user.pseudo }}
              </a>
              <button
                type="button"
                class="rounded-xl border border-sable px-3 py-1.5 text-xs font-semibold transition hover:border-cuivre/60 hover:bg-parchemin dark:border-nuit-bord dark:hover:border-or/60 dark:hover:bg-nuit"
                (click)="deconnecter()"
              >
                Déconnexion
              </button>
            } @else {
              <a
                routerLink="/connexion"
                class="rounded-xl border border-sable px-3 py-1.5 text-sm font-medium transition hover:border-cuivre/60 hover:bg-parchemin dark:border-nuit-bord dark:hover:border-or/60 dark:hover:bg-nuit"
              >
                Connexion
              </a>
              <a
                routerLink="/inscription"
                class="rounded-xl bg-cuivre px-3.5 py-1.5 text-sm font-semibold text-white shadow-2xs transition hover:bg-cuivre/90"
              >
                Inscription
              </a>
            }
          </div>

          <!-- Bouton burger mobile (< md) -->
          <button
            type="button"
            class="inline-flex size-10 items-center justify-center rounded-xl border border-sable text-encre transition hover:bg-parchemin md:hidden dark:border-nuit-bord dark:text-sable-clair dark:hover:bg-nuit"
            aria-controls="menu-mobile"
            [attr.aria-expanded]="menuOuvert()"
            [attr.aria-label]="menuOuvert() ? 'Fermer le menu' : 'Ouvrir le menu'"
            (click)="menuOuvert.set(!menuOuvert())"
          >
            @if (menuOuvert()) {
              <svg class="size-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <path d="M18 6 6 18M6 6l12 12" />
              </svg>
            } @else {
              <svg class="size-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <path d="M4 7h16M4 12h16M4 17h16" />
              </svg>
            }
          </button>
        </div>
      </div>

      <!-- Tiroir mobile (< md) -->
      @if (menuOuvert()) {
        <nav
          id="menu-mobile"
          class="border-t border-sable/80 bg-velin px-4 pt-2 pb-4 md:hidden dark:border-nuit-bord dark:bg-nuit-carte"
          aria-label="Navigation mobile"
        >
          <div class="flex flex-col gap-1">
            <a
              routerLink="/"
              routerLinkActive="bg-cuivre/10 text-cuivre dark:bg-or/15 dark:text-or"
              [routerLinkActiveOptions]="{ exact: true }"
              (click)="fermerMenu()"
              class="flex min-h-11 items-center rounded-xl px-3.5 text-sm font-medium"
            >
              Accueil
            </a>
            <a
              routerLink="/pages/0-w1-s1-v1:1"
              routerLinkActive="bg-cuivre/10 text-cuivre dark:bg-or/15 dark:text-or"
              (click)="fermerMenu()"
              class="flex min-h-11 items-center rounded-xl px-3.5 text-sm font-medium"
            >
              Lire une page
            </a>
            <a
              routerLink="/recherche"
              routerLinkActive="bg-cuivre/10 text-cuivre dark:bg-or/15 dark:text-or"
              (click)="fermerMenu()"
              class="flex min-h-11 items-center rounded-xl px-3.5 text-sm font-medium"
            >
              Recherche locale & réseau
            </a>
            <a
              routerLink="/reseau"
              routerLinkActive="bg-cuivre/10 text-cuivre dark:bg-or/15 dark:text-or"
              (click)="fermerMenu()"
              class="flex min-h-11 items-center rounded-xl px-3.5 text-sm font-medium"
            >
              Réseau Babel
            </a>
            @if (auth.connecte()) {
              <a
                routerLink="/moi"
                routerLinkActive="bg-cuivre/10 text-cuivre dark:bg-or/15 dark:text-or"
                (click)="fermerMenu()"
                class="flex min-h-11 items-center rounded-xl px-3.5 text-sm font-medium"
              >
                Mon espace ({{ auth.utilisateur()?.pseudo }})
              </a>
            }
          </div>

          <div class="mt-3 grid grid-cols-2 gap-2 border-t border-sable/70 pt-3 dark:border-nuit-bord">
            @if (auth.utilisateur(); as user) {
              <a
                routerLink="/moi/profil"
                (click)="fermerMenu()"
                class="btn-secondaire text-xs"
              >
                Profil · {{ user.pseudo }}
              </a>
              <button type="button" class="btn-primaire text-xs" (click)="deconnecter()">
                Déconnexion
              </button>
            } @else {
              <a routerLink="/connexion" (click)="fermerMenu()" class="btn-secondaire text-sm">
                Connexion
              </a>
              <a routerLink="/inscription" (click)="fermerMenu()" class="btn-primaire text-sm">
                Inscription
              </a>
            }
          </div>
        </nav>
      }
    </header>
  `,
})
export class Navbar {
  private readonly router = inject(Router);
  protected readonly auth = inject(Auth);
  protected readonly theme = inject(Theme);
  protected readonly infosStore = inject(InfosStore);
  protected readonly ws = inject(WsService);
  protected readonly menuOuvert = signal(false);

  protected fermerMenu(): void {
    this.menuOuvert.set(false);
  }

  protected async deconnecter(): Promise<void> {
    this.fermerMenu();
    await this.auth.deconnecter();
    await this.router.navigateByUrl('/');
  }
}
