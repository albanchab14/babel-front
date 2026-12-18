import { DatePipe } from '@angular/common';
import { Component, effect, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { firstValueFrom } from 'rxjs';
import { BabelApi } from '../../api/babel-api';
import { messageErreurApi } from '../../api/erreurs';
import type { MarquePage } from '../../api/types';
import { Notifications } from '../../ui/notifications';
import { Pagination } from '../../ui/pagination';

@Component({
  selector: 'app-marque-pages',
  imports: [RouterLink, FormsModule, DatePipe, Pagination],
  template: `
    <div class="mb-4 flex flex-wrap items-end gap-3">
      <div>
        <label class="mb-1 block text-xs text-zinc-500" for="mp-bib"
          >Filtrer par bibliothèque</label
        >
        <input
          id="mp-bib"
          type="text"
          name="filtreBib"
          [(ngModel)]="filtreBib"
          class="saisie w-48"
          placeholder="ex : alban-babel"
        />
      </div>
      <div>
        <label class="mb-1 block text-xs text-zinc-500" for="mp-livre">Filtrer par livre</label>
        <input
          id="mp-livre"
          type="text"
          name="filtreLivre"
          [(ngModel)]="filtreLivre"
          class="saisie w-48 font-mono text-xs"
          placeholder="ex : 0-w1-s1-v1"
        />
      </div>
      <button
        type="button"
        class="rounded-lg bg-cuivre px-4 py-2 text-xs font-semibold text-white"
        (click)="appliquerFiltres()"
      >
        Filtrer
      </button>
    </div>

    <ul class="space-y-2">
      @for (mp of elements(); track mp.id) {
        <li
          class="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-zinc-200 bg-white px-4 py-3 text-sm dark:border-zinc-800 dark:bg-zinc-900"
        >
          <div class="min-w-0">
            <a
              [routerLink]="['/pages', mp.adresse]"
              [queryParams]="{ bibliotheque: mp.bibliotheque }"
              class="font-semibold hover:text-cuivre hover:underline dark:hover:text-or"
            >
              {{ mp.titre || mp.adresse }}
            </a>
            <p class="truncate font-mono text-xs text-zinc-500">
              {{ mp.bibliotheque }} · {{ mp.adresse }} · {{ mp.cree_le | date: 'short' }}
            </p>
          </div>
          <div class="flex items-center gap-3 text-xs">
            <button
              type="button"
              class="text-cuivre hover:underline dark:text-or"
              (click)="renommer(mp)"
            >
              Renommer
            </button>
            <button
              type="button"
              class="text-red-600 hover:underline dark:text-red-400"
              (click)="supprimer(mp)"
            >
              Supprimer
            </button>
          </div>
        </li>
      } @empty {
        <li class="text-sm text-zinc-500">Aucun marque-page.</li>
      }
    </ul>

    <app-pagination [lot]="lot()" [taille]="20" [total]="total()" (changerLot)="lot.set($event)" />
  `,
})
export class MarquePages {
  private readonly api = inject(BabelApi);
  private readonly notifications = inject(Notifications);

  protected filtreBib = '';
  protected filtreLivre = '';
  protected readonly lot = signal(1);
  protected readonly total = signal(0);
  protected readonly elements = signal<MarquePage[]>([]);
  private readonly declencheur = signal(0);

  constructor() {
    effect(() => {
      const l = this.lot();
      this.declencheur();
      void this.charger(l);
    });
  }

  protected appliquerFiltres(): void {
    this.lot.set(1);
    this.declencheur.update((n) => n + 1);
  }

  protected async renommer(mp: MarquePage): Promise<void> {
    const titre = window.prompt('Nouveau titre (laisser vide pour retirer) :', mp.titre ?? '');
    if (titre === null) return;
    try {
      const maj = await firstValueFrom(
        this.api.modifierMarquePage(mp.id, { titre: titre.trim() || null }),
      );
      this.elements.update((list) => list.map((x) => (x.id === mp.id ? maj : x)));
      this.notifications.ajouter('Marque-page renommé.');
    } catch (err) {
      this.notifications.ajouter(messageErreurApi(err), 'erreur');
    }
  }

  protected async supprimer(mp: MarquePage): Promise<void> {
    try {
      await firstValueFrom(this.api.supprimerMarquePage(mp.id));
      this.elements.update((list) => list.filter((x) => x.id !== mp.id));
      this.total.update((t) => Math.max(0, t - 1));
      this.notifications.ajouter('Marque-page supprimé.');
    } catch (err) {
      this.notifications.ajouter(messageErreurApi(err), 'erreur');
    }
  }

  private async charger(lot: number): Promise<void> {
    try {
      const res = await firstValueFrom(
        this.api.mesMarquePages(lot, 20, {
          bibliotheque: this.filtreBib.trim() || undefined,
          livre: this.filtreLivre.trim() || undefined,
        }),
      );
      this.elements.set(res.elements);
      this.total.set(res.total);
    } catch (err) {
      this.notifications.ajouter(messageErreurApi(err), 'erreur');
    }
  }
}
