import { DatePipe } from '@angular/common';
import { Component, effect, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { firstValueFrom } from 'rxjs';
import { BabelApi } from '../../api/babel-api';
import { messageErreurApi } from '../../api/erreurs';
import type { ResumeMaCollection } from '../../api/types';
import { Notifications } from '../../ui/notifications';
import { Pagination } from '../../ui/pagination';

@Component({
  selector: 'app-mes-collections',
  imports: [RouterLink, FormsModule, DatePipe, Pagination],
  template: `
    <form
      class="mb-6 rounded-2xl border border-zinc-200 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-900"
      (ngSubmit)="creer()"
    >
      <h2 class="font-display text-lg font-bold">Nouvelle collection</h2>
      <div class="mt-3 grid gap-3 sm:grid-cols-2">
        <input
          type="text"
          name="nom"
          [(ngModel)]="nom"
          class="saisie"
          placeholder="Nom de la collection"
          required
        />
        <input
          type="text"
          name="description"
          [(ngModel)]="description"
          class="saisie"
          placeholder="Description (optionnelle)"
        />
      </div>
      <div class="mt-3 flex flex-wrap items-center justify-between gap-3">
        <label class="flex items-center gap-2 text-xs">
          <input type="checkbox" name="estPublique" [(ngModel)]="estPublique" />
          Publique (visible sur la porte réseau)
        </label>
        <button
          type="submit"
          class="rounded-lg bg-cuivre px-4 py-1.5 text-xs font-semibold text-white hover:bg-cuivre/90"
        >
          Créer
        </button>
      </div>
    </form>

    <ul class="space-y-3">
      @for (col of elements(); track col.id) {
        <li
          class="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-zinc-200 bg-white p-4 dark:border-zinc-800 dark:bg-zinc-900"
        >
          <div>
            <div class="flex items-center gap-2">
              <a
                [routerLink]="['/moi/collections', col.id]"
                class="font-semibold hover:text-cuivre hover:underline dark:hover:text-or"
              >
                {{ col.nom }}
              </a>
              <span
                class="rounded-full px-2 py-0.5 text-[11px] font-semibold"
                [class]="
                  col.est_publique
                    ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300'
                    : 'bg-zinc-200 text-zinc-700 dark:bg-zinc-800 dark:text-zinc-300'
                "
              >
                {{ col.est_publique ? 'Publique' : 'Privée' }}
              </span>
              @if (col.masquee) {
                <span class="rounded-full bg-red-100 px-2 py-0.5 text-[11px] text-red-800"
                  >Masquée</span
                >
              }
            </div>
            @if (col.description) {
              <p class="mt-1 text-xs text-zinc-600 dark:text-zinc-400">{{ col.description }}</p>
            }
            <p class="mt-1 text-xs text-zinc-400">
              {{ col.nombre_pages }} page(s) · Maj {{ col.maj_le | date: 'short' }}
            </p>
          </div>
          <div class="flex items-center gap-3 text-xs">
            <a
              [routerLink]="['/moi/collections', col.id]"
              class="font-semibold text-cuivre hover:underline dark:text-or"
            >
              Gérer les pages →
            </a>
            <button
              type="button"
              class="text-red-600 hover:underline dark:text-red-400"
              (click)="supprimer(col)"
            >
              Supprimer
            </button>
          </div>
        </li>
      } @empty {
        <li class="text-sm text-zinc-500">Aucune collection créée pour l'instant.</li>
      }
    </ul>

    <app-pagination [lot]="lot()" [taille]="20" [total]="total()" (changerLot)="lot.set($event)" />
  `,
})
export class MesCollections {
  private readonly api = inject(BabelApi);
  private readonly notifications = inject(Notifications);

  protected nom = '';
  protected description = '';
  protected estPublique = false;

  protected readonly lot = signal(1);
  protected readonly total = signal(0);
  protected readonly elements = signal<ResumeMaCollection[]>([]);

  constructor() {
    effect(() => {
      void this.charger(this.lot());
    });
  }

  protected async creer(): Promise<void> {
    if (!this.nom.trim()) return;
    try {
      await firstValueFrom(
        this.api.creerCollection({
          nom: this.nom.trim(),
          description: this.description.trim(),
          est_publique: this.estPublique,
        }),
      );
      this.nom = '';
      this.description = '';
      this.estPublique = false;
      this.notifications.ajouter('Collection créée.');
      await this.charger(1);
    } catch (err) {
      this.notifications.ajouter(messageErreurApi(err), 'erreur');
    }
  }

  protected async supprimer(col: ResumeMaCollection): Promise<void> {
    if (!window.confirm(`Supprimer la collection « ${col.nom} » ?`)) return;
    try {
      await firstValueFrom(this.api.supprimerCollection(col.id));
      this.elements.update((list) => list.filter((x) => x.id !== col.id));
      this.total.update((t) => Math.max(0, t - 1));
      this.notifications.ajouter('Collection supprimée.');
    } catch (err) {
      this.notifications.ajouter(messageErreurApi(err), 'erreur');
    }
  }

  private async charger(lot: number): Promise<void> {
    try {
      const res = await firstValueFrom(this.api.mesCollections(lot, 20));
      this.elements.set(res.elements);
      this.total.set(res.total);
    } catch (err) {
      this.notifications.ajouter(messageErreurApi(err), 'erreur');
    }
  }
}
