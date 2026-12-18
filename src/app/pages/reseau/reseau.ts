import { DatePipe } from '@angular/common';
import { Component, OnInit, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { firstValueFrom } from 'rxjs';
import { BabelApi } from '../../api/babel-api';
import { messageErreurApi } from '../../api/erreurs';
import type { BibliothequeReseau } from '../../api/types';
import { Alerte } from '../../ui/alerte';

@Component({
  selector: 'app-reseau',
  imports: [RouterLink, DatePipe, Alerte],
  template: `
    <p class="etiquette-archive">Fédération</p>
    <h1 class="mt-1 font-display text-3xl font-bold sm:text-4xl">Le réseau Babel</h1>
    <p class="mt-1.5 max-w-2xl text-sm text-zinc-600 dark:text-zinc-400">
      Consultez l'état de votre bibliothèque locale et explorez les collections publiques et pages
      populaires des bibliothèques paires.
    </p>

    @if (chargement()) {
      <div class="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        @for (i of [1, 2, 3]; track i) {
          <div class="h-44 animate-pulse rounded-2xl bg-sable/50 dark:bg-nuit-carte"></div>
        }
      </div>
    } @else if (erreur(); as err) {
      <app-alerte class="mt-6 block" type="erreur">{{ err }}</app-alerte>
    } @else {
      <div class="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        @for (bib of bibliotheques(); track bib.identifiant) {
          <article class="carte flex flex-col justify-between p-5 transition hover:-translate-y-0.5 hover:border-cuivre dark:hover:border-or">
            <div>
              <div class="flex flex-wrap items-center justify-between gap-2">
                <span class="font-mono text-xs text-zinc-500">{{ bib.identifiant }}</span>
                <div class="flex items-center gap-1.5">
                  @if (bib.est_locale) {
                    <span
                      class="rounded-full border border-cuivre/25 bg-cuivre/10 px-2 py-0.5 font-mono text-[11px] font-semibold text-cuivre dark:border-or/30 dark:bg-or/10 dark:text-or"
                    >
                      Locale
                    </span>
                  }
                  <span
                    class="inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 font-mono text-[11px] font-semibold"
                    [class]="
                      bib.etat === 'en_ligne'
                        ? 'bg-foret/15 text-foret dark:bg-emerald-950 dark:text-emerald-300'
                        : bib.etat === 'hors_ligne'
                          ? 'bg-red-100 text-red-800 dark:bg-red-950 dark:text-red-300'
                          : 'bg-parchemin text-zinc-700 dark:bg-nuit dark:text-zinc-300'
                    "
                  >
                    @if (bib.etat === 'en_ligne') {
                      <span class="size-1.5 rounded-full bg-emerald-500"></span>
                    }
                    {{ bib.etat }}
                  </span>
                </div>
              </div>

              <h2 class="mt-2.5 font-display text-xl font-bold">{{ bib.nom }}</h2>
              @if (bib.description) {
                <p class="mt-1 text-sm text-zinc-600 dark:text-zinc-400">{{ bib.description }}</p>
              }

              @if (bib.cle_changee_le) {
                <p class="mt-2 text-xs font-semibold text-amber-700 dark:text-amber-300">
                  Clé modifiée le {{ bib.cle_changee_le | date: 'short' }}
                </p>
              }
            </div>

            <div
              class="mt-4 flex items-center justify-between gap-2 border-t border-sable/70 pt-3 dark:border-nuit-bord"
            >
              <span class="truncate font-mono text-[11px] text-zinc-400">
                @if (bib.dernier_contact_le) {
                  Contact : {{ bib.dernier_contact_le | date: 'short' }}
                } @else {
                  Jamais contactée
                }
              </span>
              <a
                [routerLink]="['/reseau', bib.identifiant]"
                class="shrink-0 text-xs font-semibold text-cuivre hover:underline dark:text-or"
              >
                Explorer →
              </a>
            </div>
          </article>
        }
      </div>
    }
  `,
})
export class Reseau implements OnInit {
  private readonly api = inject(BabelApi);

  protected readonly chargement = signal(true);
  protected readonly erreur = signal<string | null>(null);
  protected readonly bibliotheques = signal<BibliothequeReseau[]>([]);

  async ngOnInit(): Promise<void> {
    try {
      const res = await firstValueFrom(this.api.bibliotheques());
      this.bibliotheques.set(res.elements);
    } catch (err) {
      this.erreur.set(messageErreurApi(err));
    } finally {
      this.chargement.set(false);
    }
  }
}
