import { DatePipe } from '@angular/common';
import { Component, effect, inject, input, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { firstValueFrom } from 'rxjs';
import { BabelApi } from '../../api/babel-api';
import { messageErreurApi } from '../../api/erreurs';
import { InfosStore } from '../../api/infos';
import type { Collection } from '../../api/types';
import { estDejaSignaleLocalement, marquerSignaleLocalement } from '../../moteur/presse-papiers';
import { Alerte } from '../../ui/alerte';
import { Notifications } from '../../ui/notifications';

@Component({
  selector: 'app-collection-publique',
  imports: [RouterLink, DatePipe, Alerte],
  template: `
    <a [routerLink]="['/reseau', identifiant()]" class="text-xs text-zinc-500 hover:underline">
      ← Retour à {{ identifiant() }}
    </a>

    @if (chargement()) {
      <p class="mt-4 text-sm text-zinc-500">Chargement…</p>
    } @else if (erreur(); as err) {
      <app-alerte class="mt-4 block" type="erreur">{{ err }}</app-alerte>
    } @else if (collection(); as col) {
      <div class="mt-3 flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 class="font-display text-3xl font-bold">{{ col.nom }}</h1>
          @if (col.description) {
            <p class="mt-2 max-w-prose text-zinc-600 dark:text-zinc-400">{{ col.description }}</p>
          }
          <p class="mt-2 text-xs text-zinc-400">
            {{ col.nombre_pages }} page(s) · Mise à jour le {{ col.maj_le | date: 'short' }}
          </p>
        </div>

        @if (identifiant() === infosStore.identifiantLocal()) {
          <button
            type="button"
            class="rounded-lg border border-zinc-300 px-3 py-1.5 text-xs font-semibold hover:bg-zinc-100 disabled:opacity-40 dark:border-zinc-700 dark:hover:bg-zinc-800"
            [disabled]="dejaSignale(col.id)"
            (click)="signaler(col.id)"
          >
            {{ dejaSignale(col.id) ? 'Collection signalée' : 'Signaler cette collection' }}
          </button>
        }
      </div>

      <ol class="mt-6 space-y-2">
        @for (p of col.pages; track p.position) {
          <li>
            <a
              [routerLink]="['/pages', p.adresse]"
              [queryParams]="{ bibliotheque: p.bibliotheque }"
              class="flex items-center justify-between gap-3 rounded-xl border border-zinc-200 bg-white px-4 py-3 text-sm hover:border-cuivre dark:border-zinc-800 dark:bg-zinc-900"
            >
              <span class="font-mono text-xs text-zinc-400">#{{ p.position }}</span>
              <span class="min-w-0 flex-1 truncate font-mono text-xs">{{ p.adresse }}</span>
              <span class="shrink-0 text-xs text-zinc-500">{{ p.bibliotheque }}</span>
            </a>
          </li>
        } @empty {
          <li class="text-sm text-zinc-500">Cette collection ne contient aucune page visible.</li>
        }
      </ol>
    }
  `,
})
export class CollectionPublique {
  private readonly api = inject(BabelApi);
  private readonly notifications = inject(Notifications);
  protected readonly infosStore = inject(InfosStore);

  readonly identifiant = input.required<string>();
  readonly id = input.required<string>();

  protected readonly chargement = signal(true);
  protected readonly erreur = signal<string | null>(null);
  protected readonly collection = signal<Collection | null>(null);

  constructor() {
    effect(() => {
      void this.charger(this.identifiant(), this.id());
    });
  }

  protected dejaSignale(id: string): boolean {
    return estDejaSignaleLocalement('collection', id);
  }

  protected async signaler(id: string): Promise<void> {
    const motif = window.prompt('Motif du signalement :');
    if (!motif || !motif.trim()) return;
    try {
      await firstValueFrom(
        this.api.signaler({ cible: { type: 'collection', id }, motif: motif.trim() }),
      );
      marquerSignaleLocalement('collection', id);
      this.notifications.ajouter('Collection signalée.');
    } catch (err) {
      this.notifications.ajouter(messageErreurApi(err), 'erreur');
    }
  }

  private async charger(identifiant: string, id: string): Promise<void> {
    this.chargement.set(true);
    this.erreur.set(null);
    try {
      this.collection.set(await firstValueFrom(this.api.collectionBibliotheque(identifiant, id)));
    } catch (err) {
      this.erreur.set(messageErreurApi(err));
    } finally {
      this.chargement.set(false);
    }
  }
}
