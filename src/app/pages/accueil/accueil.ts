import { DatePipe } from '@angular/common';
import { Component, OnInit, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { firstValueFrom } from 'rxjs';
import { BabelApi } from '../../api/babel-api';
import { messageErreurApi } from '../../api/erreurs';
import { InfosStore } from '../../api/infos';
import type { PagePopulaire, ResumeCollection } from '../../api/types';
import { Alerte } from '../../ui/alerte';
import { Notifications } from '../../ui/notifications';

@Component({
  selector: 'app-accueil',
  imports: [RouterLink, FormsModule, DatePipe, Alerte],
  template: `
    <section class="carte relative overflow-hidden p-5 sm:p-9">
      <!-- Filigrane hexagonal discret en coin supérieur droit -->
      <svg
        class="pointer-events-none absolute -top-10 -right-10 hidden size-56 text-cuivre/[0.07] sm:block dark:text-or/[0.07]"
        viewBox="0 0 120 120"
        fill="none"
        stroke="currentColor"
        stroke-width="1.5"
        aria-hidden="true"
      >
        <polygon points="60,6 108,33 108,87 60,114 12,87 12,33" />
        <polygon points="60,22 94,41 94,79 60,98 26,79 26,41" />
        <circle cx="60" cy="60" r="7" />
      </svg>

      <div class="relative">
        <div class="flex flex-wrap items-center gap-2">
          <span
            class="inline-flex items-center gap-1.5 rounded-full border border-cuivre/25 bg-cuivre/10 px-2.5 py-0.5 font-mono text-[11px] font-medium text-cuivre dark:border-or/30 dark:bg-or/10 dark:text-or"
          >
            {{ infosStore.infos()?.identifiant ?? 'alban-babel' }}
          </span>
          <span class="font-mono text-[11px] text-zinc-500 dark:text-zinc-400">
            Contrat v{{ infosStore.infos()?.contrat ?? '1.1.0' }} · 3 200 car. / page
          </span>
        </div>

        <h1 class="mt-3 font-display text-3xl leading-tight font-bold tracking-tight sm:text-5xl">
          {{ infosStore.infos()?.nom ?? 'La Bibliothèque de Babel' }}
        </h1>
        <p class="mt-3 max-w-2xl text-sm leading-relaxed text-zinc-600 sm:text-base dark:text-zinc-300">
          {{
            infosStore.infos()?.description ||
              'Explorez toutes les pages possibles de 3 200 caractères, recherchez un passage localement ou à travers tout le réseau, et collectionnez vos trouvailles.'
          }}
        </p>

        @if (infosStore.erreur(); as err) {
          <app-alerte class="mt-4 block" type="erreur">{{ err }}</app-alerte>
        }

        <div class="mt-6 grid gap-2.5 sm:flex sm:flex-wrap sm:items-center sm:gap-3">
          <button
            type="button"
            class="btn-primaire w-full sm:w-auto"
            [disabled]="chargementHasard()"
            (click)="ouvrirHasard()"
          >
            <svg class="size-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
              <rect x="3" y="3" width="18" height="18" rx="3" />
              <circle cx="8.5" cy="8.5" r="1.2" fill="currentColor" />
              <circle cx="15.5" cy="15.5" r="1.2" fill="currentColor" />
              <circle cx="15.5" cy="8.5" r="1.2" fill="currentColor" />
              <circle cx="8.5" cy="15.5" r="1.2" fill="currentColor" />
            </svg>
            {{ chargementHasard() ? 'Tirage en cours…' : 'Ouvrir une page au hasard' }}
          </button>

          <a routerLink="/recherche" class="btn-secondaire w-full sm:w-auto">
            <svg class="size-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
              <circle cx="11" cy="11" r="7" />
              <path d="m20 20-3.5-3.5" />
            </svg>
            Rechercher un texte
          </a>

          <a routerLink="/reseau" class="btn-secondaire w-full sm:w-auto">
            <svg class="size-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
              <circle cx="12" cy="12" r="9" />
              <path d="M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18" />
            </svg>
            Explorer le réseau
          </a>
        </div>

        <form
          class="mt-6 flex flex-col gap-2 border-t border-sable/70 pt-5 sm:flex-row sm:items-center dark:border-nuit-bord"
          (ngSubmit)="allerAdresse()"
        >
          <input
            type="text"
            name="adresseDirecte"
            [(ngModel)]="adresseDirecte"
            class="saisie font-mono sm:max-w-md sm:text-xs"
            placeholder="Aller à une adresse (ex : 0-w1-s1-v1:1)"
            aria-label="Adresse Babel directe"
          />
          <button
            type="submit"
            class="inline-flex min-h-11 w-full items-center justify-center rounded-xl bg-encre px-5 py-2.5 text-sm font-semibold text-velin transition hover:bg-encre/90 sm:min-h-10 sm:w-auto dark:bg-or dark:text-nuit dark:hover:bg-or/90"
          >
            Ouvrir la page
          </button>
        </form>
      </div>
    </section>

    <div class="mt-8 grid gap-6 sm:mt-10 lg:grid-cols-2 lg:gap-8">
      <section>
        <div class="flex items-baseline justify-between gap-2">
          <div>
            <p class="etiquette-archive">Classement</p>
            <h2 class="font-display text-2xl font-bold">Pages populaires</h2>
          </div>
          <a
            [routerLink]="['/reseau', infosStore.identifiantLocal()]"
            class="shrink-0 text-xs font-semibold text-cuivre hover:underline dark:text-or"
          >
            Tout voir →
          </a>
        </div>

        @if (chargement()) {
          <div class="mt-4 space-y-2">
            @for (i of [1, 2, 3]; track i) {
              <div class="h-12 animate-pulse rounded-xl bg-sable/50 dark:bg-nuit-carte"></div>
            }
          </div>
        } @else if (populaires().length === 0) {
          <p
            class="mt-4 rounded-2xl border border-dashed border-sable p-6 text-sm text-zinc-500 dark:border-nuit-bord dark:text-zinc-400"
          >
            Aucune page notée pour l'instant. Soyez le premier à voter ou poser un marque-page !
          </p>
        } @else {
          <ul class="mt-4 space-y-2.5">
            @for (p of populaires(); track p.bibliotheque + ':' + p.adresse) {
              <li>
                <a
                  [routerLink]="['/pages', p.adresse]"
                  [queryParams]="{ bibliotheque: p.bibliotheque }"
                  class="carte flex min-h-12 items-center justify-between gap-3 px-4 py-3 text-sm transition hover:-translate-y-0.5 hover:border-cuivre dark:hover:border-or"
                >
                  <span class="truncate font-mono text-xs">{{ p.adresse }}</span>
                  <span
                    class="shrink-0 rounded-full bg-cuivre/12 px-2.5 py-0.5 font-mono text-xs font-semibold text-cuivre dark:bg-or/15 dark:text-or"
                  >
                    Score {{ p.score }}
                  </span>
                </a>
              </li>
            }
          </ul>
        }
      </section>

      <section>
        <div class="flex items-baseline justify-between gap-2">
          <div>
            <p class="etiquette-archive">Sélections</p>
            <h2 class="font-display text-2xl font-bold">Collections publiques</h2>
          </div>
          <a
            [routerLink]="['/reseau', infosStore.identifiantLocal()]"
            class="shrink-0 text-xs font-semibold text-cuivre hover:underline dark:text-or"
          >
            Tout voir →
          </a>
        </div>

        @if (chargement()) {
          <div class="mt-4 space-y-3">
            @for (i of [1, 2]; track i) {
              <div class="h-24 animate-pulse rounded-2xl bg-sable/50 dark:bg-nuit-carte"></div>
            }
          </div>
        } @else if (collections().length === 0) {
          <p
            class="mt-4 rounded-2xl border border-dashed border-sable p-6 text-sm text-zinc-500 dark:border-nuit-bord dark:text-zinc-400"
          >
            Aucune collection publique pour le moment.
          </p>
        } @else {
          <ul class="mt-4 space-y-3">
            @for (col of collections(); track col.id) {
              <li>
                <a
                  [routerLink]="['/reseau', infosStore.identifiantLocal(), 'collections', col.id]"
                  class="carte block p-4 transition hover:-translate-y-0.5 hover:border-cuivre dark:hover:border-or"
                >
                  <div class="flex items-center justify-between gap-2">
                    <h3 class="font-display text-lg font-semibold">{{ col.nom }}</h3>
                    <span
                      class="shrink-0 rounded-full bg-parchemin px-2.5 py-0.5 font-mono text-[11px] text-zinc-600 dark:bg-nuit dark:text-zinc-300"
                    >
                      {{ col.nombre_pages }} page(s)
                    </span>
                  </div>
                  @if (col.description) {
                    <p class="mt-1.5 line-clamp-2 text-sm text-zinc-600 dark:text-zinc-400">
                      {{ col.description }}
                    </p>
                  }
                  <p class="mt-2.5 font-mono text-[11px] text-zinc-400">
                    Mise à jour le {{ col.maj_le | date: 'mediumDate' }}
                  </p>
                </a>
              </li>
            }
          </ul>
        }
      </section>
    </div>
  `,
})
export class Accueil implements OnInit {
  private readonly api = inject(BabelApi);
  private readonly router = inject(Router);
  private readonly notifications = inject(Notifications);
  protected readonly infosStore = inject(InfosStore);

  protected adresseDirecte = '0-w1-s1-v1:1';
  protected readonly chargement = signal(true);
  protected readonly chargementHasard = signal(false);
  protected readonly populaires = signal<PagePopulaire[]>([]);
  protected readonly collections = signal<ResumeCollection[]>([]);

  async ngOnInit(): Promise<void> {
    const id = this.infosStore.identifiantLocal();
    try {
      const [pop, cols] = await Promise.all([
        firstValueFrom(this.api.pagesPopulaires(id, 8)),
        firstValueFrom(this.api.collectionsBibliotheque(id, 1, 6)),
      ]);
      this.populaires.set(pop.elements);
      this.collections.set(cols.elements);
    } catch {
      // L'alerte globale d'InfosStore signale déjà si l'API est éteinte
    } finally {
      this.chargement.set(false);
    }
  }

  protected async ouvrirHasard(): Promise<void> {
    this.chargementHasard.set(true);
    try {
      const res = await firstValueFrom(this.api.hasard());
      await this.router.navigate(['/pages', res.adresse], {
        queryParams: { bibliotheque: res.bibliotheque },
      });
    } catch (erreur) {
      this.notifications.ajouter(messageErreurApi(erreur), 'erreur');
    } finally {
      this.chargementHasard.set(false);
    }
  }

  protected allerAdresse(): void {
    const adr = this.adresseDirecte;
    if (!adr) return;
    void this.router.navigate(['/pages', adr]);
  }
}
