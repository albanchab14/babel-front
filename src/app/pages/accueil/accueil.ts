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
    <section
      class="rounded-2xl border border-zinc-200 bg-white p-6 shadow-xs sm:p-10 dark:border-zinc-800 dark:bg-zinc-900"
    >
      <p class="font-mono text-xs tracking-widest text-cuivre uppercase dark:text-or">
        {{ infosStore.infos()?.identifiant ?? 'alban-babel' }} · Contrat v{{
          infosStore.infos()?.contrat ?? '1.1.0'
        }}
      </p>
      <h1 class="mt-2 font-display text-3xl font-bold sm:text-5xl">
        {{ infosStore.infos()?.nom ?? 'La Bibliothèque de Babel' }}
      </h1>
      <p class="mt-3 max-w-2xl text-zinc-600 dark:text-zinc-400">
        {{
          infosStore.infos()?.description ||
            'Explorez toutes les pages possibles de 3 200 caractères, recherchez un passage localement ou à travers tout le réseau, et collectionnez vos trouvailles.'
        }}
      </p>

      @if (infosStore.erreur(); as err) {
        <app-alerte class="mt-4 block" type="erreur">{{ err }}</app-alerte>
      }

      <div class="mt-6 flex flex-wrap items-center gap-3">
        <button
          type="button"
          class="rounded-lg bg-cuivre px-4 py-2.5 text-sm font-semibold text-white hover:bg-cuivre/90 disabled:opacity-50"
          [disabled]="chargementHasard()"
          (click)="ouvrirHasard()"
        >
          {{ chargementHasard() ? 'Tirage…' : '🎲 Ouvrir une page au hasard' }}
        </button>

        <a
          routerLink="/recherche"
          class="rounded-lg border border-zinc-300 px-4 py-2.5 text-sm font-semibold hover:bg-zinc-100 dark:border-zinc-700 dark:hover:bg-zinc-800"
        >
          🔎 Rechercher un texte
        </a>

        <a
          routerLink="/reseau"
          class="rounded-lg border border-zinc-300 px-4 py-2.5 text-sm font-semibold hover:bg-zinc-100 dark:border-zinc-700 dark:hover:bg-zinc-800"
        >
          🌐 Explorer le réseau
        </a>
      </div>

      <form class="mt-6 flex flex-wrap gap-2" (ngSubmit)="allerAdresse()">
        <input
          type="text"
          name="adresseDirecte"
          [(ngModel)]="adresseDirecte"
          class="saisie max-w-md font-mono text-xs"
          placeholder="Aller directement à une adresse (ex : 0-w1-s1-v1:1)"
          aria-label="Adresse Babel directe"
        />
        <button
          type="submit"
          class="rounded-lg bg-zinc-900 px-4 py-2 text-sm font-semibold text-white hover:bg-zinc-800 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-zinc-200"
        >
          Ouvrir
        </button>
      </form>
    </section>

    <div class="mt-10 grid gap-8 lg:grid-cols-2">
      <section>
        <div class="flex items-baseline justify-between">
          <h2 class="font-display text-2xl font-bold">Pages populaires</h2>
          <a
            [routerLink]="['/reseau', infosStore.identifiantLocal()]"
            class="text-xs font-medium text-cuivre hover:underline dark:text-or"
          >
            Tout voir →
          </a>
        </div>

        @if (chargement()) {
          <p class="mt-4 text-sm text-zinc-500">Chargement…</p>
        } @else if (populaires().length === 0) {
          <p
            class="mt-4 rounded-xl border border-dashed border-zinc-300 p-6 text-sm text-zinc-500 dark:border-zinc-700"
          >
            Aucune page notée pour l'instant. Soyez le premier à voter ou poser un marque-page !
          </p>
        } @else {
          <ul class="mt-4 space-y-2">
            @for (p of populaires(); track p.bibliotheque + ':' + p.adresse) {
              <li>
                <a
                  [routerLink]="['/pages', p.adresse]"
                  [queryParams]="{ bibliotheque: p.bibliotheque }"
                  class="flex items-center justify-between gap-3 rounded-xl border border-zinc-200 bg-white px-4 py-3 text-sm hover:border-cuivre dark:border-zinc-800 dark:bg-zinc-900 dark:hover:border-or"
                >
                  <span class="truncate font-mono text-xs">{{ p.adresse }}</span>
                  <span
                    class="shrink-0 rounded-full bg-amber-100 px-2.5 py-0.5 text-xs font-semibold text-amber-900 dark:bg-amber-950 dark:text-amber-200"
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
        <div class="flex items-baseline justify-between">
          <h2 class="font-display text-2xl font-bold">Collections publiques</h2>
          <a
            [routerLink]="['/reseau', infosStore.identifiantLocal()]"
            class="text-xs font-medium text-cuivre hover:underline dark:text-or"
          >
            Toutes les collections →
          </a>
        </div>

        @if (chargement()) {
          <p class="mt-4 text-sm text-zinc-500">Chargement…</p>
        } @else if (collections().length === 0) {
          <p
            class="mt-4 rounded-xl border border-dashed border-zinc-300 p-6 text-sm text-zinc-500 dark:border-zinc-700"
          >
            Aucune collection publique pour le moment.
          </p>
        } @else {
          <ul class="mt-4 space-y-3">
            @for (col of collections(); track col.id) {
              <li>
                <a
                  [routerLink]="['/reseau', infosStore.identifiantLocal(), 'collections', col.id]"
                  class="block rounded-xl border border-zinc-200 bg-white p-4 hover:border-cuivre dark:border-zinc-800 dark:bg-zinc-900 dark:hover:border-or"
                >
                  <div class="flex items-center justify-between gap-2">
                    <h3 class="font-semibold">{{ col.nom }}</h3>
                    <span class="text-xs text-zinc-500">{{ col.nombre_pages }} page(s)</span>
                  </div>
                  @if (col.description) {
                    <p class="mt-1 line-clamp-2 text-sm text-zinc-600 dark:text-zinc-400">
                      {{ col.description }}
                    </p>
                  }
                  <p class="mt-2 text-xs text-zinc-400">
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
