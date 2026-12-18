import { Component, effect, inject, input, signal } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { firstValueFrom } from 'rxjs';
import { BabelApi } from '../../api/babel-api';
import { messageErreurApi } from '../../api/erreurs';
import type { Collection } from '../../api/types';
import { estDejaSignaleLocalement, marquerSignaleLocalement } from '../../moteur/presse-papiers';
import { Alerte } from '../../ui/alerte';
import { Notifications } from '../../ui/notifications';

@Component({
  selector: 'app-lien-court',
  imports: [RouterLink, Alerte],
  template: `
    @if (chargement()) {
      <p class="py-12 text-center text-sm text-zinc-500">
        Ouverture du lien court /l/{{ slug() }}…
      </p>
    } @else if (erreur(); as err) {
      <div class="mx-auto max-w-lg py-10">
        <app-alerte type="erreur">{{ err }}</app-alerte>
        <a
          routerLink="/"
          class="mt-4 inline-block text-sm font-semibold text-cuivre hover:underline dark:text-or"
        >
          ← Retour à l'accueil
        </a>
      </div>
    } @else if (collectionOuverte(); as col) {
      <div class="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p class="font-mono text-xs text-zinc-500">Lien court /l/{{ slug() }}</p>
          <h1 class="mt-1 font-display text-3xl font-bold">{{ col.nom }}</h1>
          @if (col.description) {
            <p class="mt-2 text-zinc-600 dark:text-zinc-400">{{ col.description }}</p>
          }
        </div>
        <button
          type="button"
          class="rounded-lg border border-zinc-300 px-3 py-1.5 text-xs font-semibold hover:bg-zinc-100 disabled:opacity-40 dark:border-zinc-700"
          [disabled]="dejaSignale()"
          (click)="signalerLien()"
        >
          {{ dejaSignale() ? 'Lien signalé' : 'Signaler ce lien' }}
        </button>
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
        }
      </ol>
    }
  `,
})
export class LienCourtPage {
  private readonly api = inject(BabelApi);
  private readonly router = inject(Router);
  private readonly notifications = inject(Notifications);

  readonly slug = input.required<string>();
  protected readonly chargement = signal(true);
  protected readonly erreur = signal<string | null>(null);
  protected readonly collectionOuverte = signal<Collection | null>(null);

  constructor() {
    effect(() => {
      void this.ouvrir(this.slug());
    });
  }

  protected dejaSignale(): boolean {
    return estDejaSignaleLocalement('lien_court', this.slug());
  }

  protected async signalerLien(): Promise<void> {
    const motif = window.prompt('Motif du signalement :');
    if (!motif || !motif.trim()) return;
    try {
      await firstValueFrom(
        this.api.signaler({ cible: { type: 'lien_court', id: this.slug() }, motif: motif.trim() }),
      );
      marquerSignaleLocalement('lien_court', this.slug());
      this.notifications.ajouter('Lien court signalé.');
    } catch (err) {
      this.notifications.ajouter(messageErreurApi(err), 'erreur');
    }
  }

  private async ouvrir(slug: string): Promise<void> {
    this.chargement.set(true);
    this.erreur.set(null);
    this.collectionOuverte.set(null);
    try {
      const res = await firstValueFrom(this.api.ouvrirLienCourt(slug));
      if (res.cible.type === 'adresse') {
        await this.router.navigate(['/pages', res.cible.adresse_a_ouvrir], {
          queryParams: {
            bibliotheque: res.cible.bibliotheque,
            passage: res.passage || null,
          },
          replaceUrl: true,
        });
      } else {
        this.collectionOuverte.set(res.cible.collection);
      }
    } catch (err) {
      this.erreur.set(messageErreurApi(err));
    } finally {
      this.chargement.set(false);
    }
  }
}
