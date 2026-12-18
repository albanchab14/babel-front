import { DatePipe } from '@angular/common';
import { Component, effect, inject, input, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { firstValueFrom } from 'rxjs';
import { BabelApi } from '../../api/babel-api';
import { messageErreurApi } from '../../api/erreurs';
import type { PagePopulaire, ResumeCollection } from '../../api/types';
import { Alerte } from '../../ui/alerte';
import { Pagination } from '../../ui/pagination';

@Component({
  selector: 'app-bibliotheque-detail',
  imports: [RouterLink, DatePipe, Alerte, Pagination],
  template: `
    <a routerLink="/reseau" class="text-xs text-zinc-500 hover:underline">← Retour au réseau</a>
    <h1 class="mt-2 font-display text-3xl font-bold">{{ identifiant() }}</h1>

    @if (erreur(); as err) {
      <app-alerte class="mt-4 block" type="erreur">{{ err }}</app-alerte>
    }

    <div class="mt-6 grid gap-8 lg:grid-cols-2">
      <section>
        <h2 class="font-display text-xl font-bold">Pages populaires</h2>
        @if (chargement()) {
          <p class="mt-3 text-sm text-zinc-500">Chargement…</p>
        } @else {
          <ul class="mt-3 space-y-2">
            @for (p of populaires(); track p.bibliotheque + ':' + p.adresse) {
              <li>
                <a
                  [routerLink]="['/pages', p.adresse]"
                  [queryParams]="{ bibliotheque: p.bibliotheque }"
                  class="flex items-center justify-between gap-2 rounded-xl border border-zinc-200 bg-white px-4 py-3 text-sm hover:border-cuivre dark:border-zinc-800 dark:bg-zinc-900"
                >
                  <span class="truncate font-mono text-xs">{{ p.adresse }}</span>
                  <span class="shrink-0 text-xs font-semibold">Score {{ p.score }}</span>
                </a>
              </li>
            } @empty {
              <li class="text-sm text-zinc-500">Aucune page populaire.</li>
            }
          </ul>
        }
      </section>

      <section>
        <h2 class="font-display text-xl font-bold">Collections publiques</h2>
        @if (chargement()) {
          <p class="mt-3 text-sm text-zinc-500">Chargement…</p>
        } @else {
          <ul class="mt-3 space-y-3">
            @for (c of collections(); track c.id) {
              <li>
                <a
                  [routerLink]="['/reseau', identifiant(), 'collections', c.id]"
                  class="block rounded-xl border border-zinc-200 bg-white p-4 hover:border-cuivre dark:border-zinc-800 dark:bg-zinc-900"
                >
                  <div class="flex justify-between gap-2">
                    <h3 class="font-semibold">{{ c.nom }}</h3>
                    <span class="text-xs text-zinc-500">{{ c.nombre_pages }} page(s)</span>
                  </div>
                  @if (c.description) {
                    <p class="mt-1 text-sm text-zinc-600 dark:text-zinc-400">{{ c.description }}</p>
                  }
                  <p class="mt-2 text-xs text-zinc-400">
                    Maj : {{ c.maj_le | date: 'mediumDate' }}
                  </p>
                </a>
              </li>
            } @empty {
              <li class="text-sm text-zinc-500">Aucune collection publique.</li>
            }
          </ul>

          <app-pagination
            [lot]="lot()"
            [taille]="20"
            [total]="totalCollections()"
            (changerLot)="changerLot($event)"
          />
        }
      </section>
    </div>
  `,
})
export class BibliothequeDetail {
  private readonly api = inject(BabelApi);

  readonly identifiant = input.required<string>();
  protected readonly lot = signal(1);
  protected readonly totalCollections = signal(0);
  protected readonly chargement = signal(true);
  protected readonly erreur = signal<string | null>(null);
  protected readonly populaires = signal<PagePopulaire[]>([]);
  protected readonly collections = signal<ResumeCollection[]>([]);

  constructor() {
    effect(() => {
      const id = this.identifiant();
      const l = this.lot();
      void this.charger(id, l);
    });
  }

  protected changerLot(nouveauLot: number): void {
    this.lot.set(nouveauLot);
  }

  private async charger(identifiant: string, lot: number): Promise<void> {
    this.chargement.set(true);
    this.erreur.set(null);
    try {
      const [pop, cols] = await Promise.all([
        firstValueFrom(this.api.pagesPopulaires(identifiant, 20)),
        firstValueFrom(this.api.collectionsBibliotheque(identifiant, lot, 20)),
      ]);
      this.populaires.set(pop.elements);
      this.collections.set(cols.elements);
      this.totalCollections.set(cols.total);
    } catch (err) {
      this.erreur.set(messageErreurApi(err));
    } finally {
      this.chargement.set(false);
    }
  }
}
