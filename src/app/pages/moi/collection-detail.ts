import { Component, effect, inject, input, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { firstValueFrom } from 'rxjs';
import { BabelApi } from '../../api/babel-api';
import { messageErreurApi } from '../../api/erreurs';
import { InfosStore } from '../../api/infos';
import type { MaCollection } from '../../api/types';
import { copierTexte } from '../../moteur/presse-papiers';
import { Alerte } from '../../ui/alerte';
import { Notifications } from '../../ui/notifications';

@Component({
  selector: 'app-ma-collection-detail',
  imports: [RouterLink, FormsModule, Alerte],
  template: `
    <a routerLink="/moi/collections" class="text-xs text-zinc-500 hover:underline">
      ← Retour à mes collections
    </a>

    @if (erreur(); as err) {
      <app-alerte class="mt-4 block" type="erreur">{{ err }}</app-alerte>
    } @else if (collection(); as col) {
      <form
        class="mt-4 rounded-2xl border border-zinc-200 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-900"
        (ngSubmit)="sauverMeta()"
      >
        <div class="grid gap-3 sm:grid-cols-2">
          <div>
            <label class="mb-1 block text-xs font-medium" for="col-nom">Nom</label>
            <input id="col-nom" type="text" name="nom" [(ngModel)]="nom" class="saisie" required />
          </div>
          <div>
            <label class="mb-1 block text-xs font-medium" for="col-desc">Description</label>
            <input
              id="col-desc"
              type="text"
              name="description"
              [(ngModel)]="description"
              class="saisie"
            />
          </div>
        </div>
        <div class="mt-3 flex flex-wrap items-center justify-between gap-3">
          <label class="flex items-center gap-2 text-xs">
            <input type="checkbox" name="estPublique" [(ngModel)]="estPublique" />
            Collection publique
          </label>
          <div class="flex gap-2">
            <button
              type="button"
              class="rounded-lg border border-zinc-300 px-3 py-1.5 text-xs font-semibold hover:bg-zinc-100 dark:border-zinc-700"
              (click)="partagerCollection()"
            >
              🔗 Créer un lien court
            </button>
            <button
              type="submit"
              class="rounded-lg bg-cuivre px-4 py-1.5 text-xs font-semibold text-white"
            >
              Enregistrer
            </button>
          </div>
        </div>
      </form>

      <form
        class="mt-4 flex flex-wrap gap-2 rounded-xl border border-zinc-200 bg-white p-4 dark:border-zinc-800 dark:bg-zinc-900"
        (ngSubmit)="ajouterPage()"
      >
        <input
          type="text"
          name="nouvelleAdresse"
          [(ngModel)]="nouvelleAdresse"
          class="saisie max-w-sm font-mono text-xs"
          placeholder="Ajouter une adresse (ex : 0-w1-s1-v1:1)"
          required
        />
        <input
          type="text"
          name="nouvelleBib"
          [(ngModel)]="nouvelleBib"
          class="saisie max-w-44 text-xs"
          placeholder="Bibliothèque (locale si vide)"
        />
        <button
          type="submit"
          class="rounded-lg bg-zinc-900 px-4 py-1.5 text-xs font-semibold text-white dark:bg-zinc-100 dark:text-zinc-900"
        >
          + Ajouter
        </button>
      </form>

      <ol class="mt-4 space-y-2">
        @for (p of col.pages; track p.position; let i = $index) {
          <li
            class="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-zinc-200 bg-white px-4 py-3 text-sm dark:border-zinc-800 dark:bg-zinc-900"
          >
            <span class="font-mono text-xs text-zinc-400">#{{ p.position }}</span>
            <a
              [routerLink]="['/pages', p.adresse]"
              [queryParams]="{ bibliotheque: p.bibliotheque }"
              class="min-w-0 flex-1 truncate font-mono text-xs hover:underline"
            >
              {{ p.adresse }}
            </a>
            <span class="text-xs text-zinc-500">{{ p.bibliotheque }}</span>
            <div class="flex items-center gap-1.5 text-xs">
              <button
                type="button"
                class="rounded border border-zinc-300 px-2 py-0.5 disabled:opacity-30 dark:border-zinc-700"
                [disabled]="i === 0"
                (click)="deplacer(i, -1)"
              >
                ↑
              </button>
              <button
                type="button"
                class="rounded border border-zinc-300 px-2 py-0.5 disabled:opacity-30 dark:border-zinc-700"
                [disabled]="i === col.pages.length - 1"
                (click)="deplacer(i, 1)"
              >
                ↓
              </button>
              <button
                type="button"
                class="ml-2 text-red-600 hover:underline dark:text-red-400"
                (click)="retirer(p.position)"
              >
                Retirer
              </button>
            </div>
          </li>
        } @empty {
          <li class="text-sm text-zinc-500">Aucune page dans cette collection.</li>
        }
      </ol>
    }
  `,
})
export class MaCollectionDetail {
  private readonly api = inject(BabelApi);
  private readonly infosStore = inject(InfosStore);
  private readonly notifications = inject(Notifications);

  readonly id = input.required<string>();
  protected readonly collection = signal<MaCollection | null>(null);
  protected readonly erreur = signal<string | null>(null);

  protected nom = '';
  protected description = '';
  protected estPublique = false;
  protected nouvelleAdresse = '';
  protected nouvelleBib = '';

  constructor() {
    effect(() => {
      void this.charger(this.id());
    });
  }

  protected async sauverMeta(): Promise<void> {
    try {
      const maj = await firstValueFrom(
        this.api.modifierCollection(this.id(), {
          nom: this.nom.trim(),
          description: this.description.trim(),
          est_publique: this.estPublique,
        }),
      );
      this.collection.set(maj);
      this.notifications.ajouter('Collection mise à jour.');
    } catch (err) {
      this.notifications.ajouter(messageErreurApi(err), 'erreur');
    }
  }

  protected async ajouterPage(): Promise<void> {
    if (!this.nouvelleAdresse) return;
    try {
      const maj = await firstValueFrom(
        this.api.ajouterPageCollection(this.id(), {
          bibliotheque: this.nouvelleBib.trim() || this.infosStore.identifiantLocal(),
          adresse: this.nouvelleAdresse,
        }),
      );
      this.collection.set(maj);
      this.nouvelleAdresse = '';
      this.notifications.ajouter('Page ajoutée.');
    } catch (err) {
      this.notifications.ajouter(messageErreurApi(err), 'erreur');
    }
  }

  protected async deplacer(index: number, delta: -1 | 1): Promise<void> {
    const col = this.collection();
    if (!col) return;
    const copies = [...col.pages];
    const cible = index + delta;
    if (cible < 0 || cible >= copies.length) return;
    [copies[index], copies[cible]] = [copies[cible], copies[index]];

    try {
      const maj = await firstValueFrom(
        this.api.reordonnerPagesCollection(col.id, {
          pages: copies.map((p) => ({ bibliotheque: p.bibliotheque, adresse: p.adresse })),
        }),
      );
      this.collection.set(maj);
    } catch (err) {
      this.notifications.ajouter(messageErreurApi(err), 'erreur');
    }
  }

  protected async retirer(position: number): Promise<void> {
    try {
      const maj = await firstValueFrom(this.api.retirerPageCollection(this.id(), position));
      this.collection.set(maj);
      this.notifications.ajouter('Page retirée.');
    } catch (err) {
      this.notifications.ajouter(messageErreurApi(err), 'erreur');
    }
  }

  protected async partagerCollection(): Promise<void> {
    try {
      const lien = await firstValueFrom(
        this.api.creerLienCourt({ cible: { type: 'collection', id: this.id() } }),
      );
      const url = `${window.location.origin}/l/${lien.slug}`;
      await copierTexte(url);
      this.notifications.ajouter(`Lien court copié : ${url}`);
    } catch (err) {
      this.notifications.ajouter(messageErreurApi(err), 'erreur');
    }
  }

  private async charger(id: string): Promise<void> {
    this.erreur.set(null);
    try {
      const col = await firstValueFrom(this.api.maCollection(id));
      this.collection.set(col);
      this.nom = col.nom;
      this.description = col.description;
      this.estPublique = col.est_publique;
    } catch (err) {
      this.erreur.set(messageErreurApi(err));
    }
  }
}
