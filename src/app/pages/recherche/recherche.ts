import { Component, OnDestroy, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { firstValueFrom } from 'rxjs';
import { BabelApi } from '../../api/babel-api';
import { messageErreurApi } from '../../api/erreurs';
import type { Mode, ResultatPair, ResultatRecherche } from '../../api/types';
import { WsService } from '../../realtime/ws.service';
import { Alerte } from '../../ui/alerte';

@Component({
  selector: 'app-recherche',
  imports: [FormsModule, RouterLink, Alerte],
  template: `
    <h1 class="font-display text-3xl font-bold">Recherche dans la Bibliothèque</h1>
    <p class="mt-1 text-sm text-zinc-600 dark:text-zinc-400">
      Recherchez un texte dans votre bibliothèque locale ou interrogez tout le réseau en temps réel
      via Laravel Reverb.
    </p>

    <form
      class="mt-6 rounded-2xl border border-zinc-200 bg-white p-6 shadow-xs dark:border-zinc-800 dark:bg-zinc-900"
      (ngSubmit)="lancer()"
    >
      <label class="block text-sm font-medium" for="champ-texte">Texte à chercher</label>
      <textarea
        id="champ-texte"
        name="texte"
        [(ngModel)]="texte"
        rows="4"
        class="mt-1.5 saisie font-mono"
        placeholder="Saisissez un mot, une phrase ou une page complète…"
        required
      ></textarea>

      <div class="mt-4 grid gap-4 sm:grid-cols-2">
        <div>
          <label class="block text-xs font-medium text-zinc-500" for="mode-recherche">Mode</label>
          <select id="mode-recherche" name="mode" [(ngModel)]="mode" class="mt-1 saisie">
            <option value="exact">exact (texte suivi d'espaces)</option>
            <option value="bruit">bruit (texte entouré de bruit)</option>
            <option value="page">page (3 200 caractères exacts)</option>
          </select>
        </div>

        <div>
          <label class="block text-xs font-medium text-zinc-500" for="portee-recherche"
            >Portée</label
          >
          <select id="portee-recherche" name="portee" [(ngModel)]="portee" class="mt-1 saisie">
            <option value="locale">Bibliothèque locale uniquement</option>
            <option value="reseau">Tout le réseau (temps réel Reverb)</option>
          </select>
        </div>
      </div>

      <div class="mt-5 flex items-center gap-3">
        <button
          type="submit"
          class="rounded-lg bg-cuivre px-5 py-2 text-sm font-semibold text-white hover:bg-cuivre/90 disabled:opacity-50"
          [disabled]="enCours()"
        >
          {{ enCours() ? 'Recherche en cours…' : 'Lancer la recherche' }}
        </button>

        @if (canalActif(); as c) {
          <span class="font-mono text-xs text-zinc-500">Canal : {{ c }}</span>
        }
      </div>
    </form>

    @if (erreur(); as err) {
      <app-alerte class="mt-6 block" type="erreur">{{ err }}</app-alerte>
    }

    @if (resultatLocal(); as res) {
      <section
        class="mt-6 rounded-2xl border border-emerald-300 bg-emerald-50/70 p-5 dark:border-emerald-900 dark:bg-emerald-950/30"
      >
        <div class="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p
              class="text-xs font-semibold tracking-wide text-emerald-800 uppercase dark:text-emerald-300"
            >
              Résultat local ({{ res.bibliotheque }}) · mode {{ res.mode }}
            </p>
            <p class="mt-1 font-mono text-xs break-all">{{ res.adresse }}</p>
            <p class="mt-1 text-xs text-zinc-600 dark:text-zinc-400">
              Normalisé : <code class="font-mono">{{ res.texte_normalise }}</code>
            </p>
          </div>
          <a
            [routerLink]="['/pages', res.adresse]"
            [queryParams]="{ bibliotheque: res.bibliotheque, passage: res.texte_normalise }"
            class="shrink-0 rounded-lg bg-emerald-700 px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-600"
          >
            Ouvrir & surligner →
          </a>
        </div>
      </section>
    }

    @if (rechercheReseauActive()) {
      <section class="mt-6">
        <div class="flex flex-wrap items-center justify-between gap-2">
          <h2 class="font-display text-xl font-bold">
            Résultats des bibliothèques paires ({{ resultatsPairs().length }} /
            {{ interroges().length }})
          </h2>
          <span
            class="rounded-full px-3 py-0.5 text-xs font-semibold"
            [class]="
              reseauTermine()
                ? 'bg-emerald-100 text-emerald-900 dark:bg-emerald-950 dark:text-emerald-300'
                : 'bg-amber-100 text-amber-900 dark:bg-amber-950 dark:text-amber-200'
            "
          >
            {{ reseauTermine() ? 'Terminée' : 'En cours…' }}
          </span>
        </div>

        @if (interroges().length === 0) {
          <p class="mt-3 text-sm text-zinc-500">Aucun pair en ligne à interroger.</p>
        } @else {
          <ul class="mt-3 space-y-2">
            @for (r of resultatsPairs(); track r.bibliotheque) {
              <li
                class="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-zinc-200 bg-white px-4 py-3 text-sm dark:border-zinc-800 dark:bg-zinc-900"
              >
                <div class="min-w-0">
                  <p class="font-semibold">{{ r.bibliotheque }}</p>
                  @if (r.adresse) {
                    <p class="truncate font-mono text-xs text-zinc-500">{{ r.adresse }}</p>
                  }
                </div>
                <div class="flex items-center gap-2">
                  @if (r.statut === 'trouve' && r.adresse) {
                    <a
                      [routerLink]="['/pages', r.adresse]"
                      [queryParams]="{
                        bibliotheque: r.bibliotheque,
                        passage: r.texte_normalise ?? resultatLocal()?.texte_normalise ?? null,
                      }"
                      class="rounded-lg bg-cuivre px-3 py-1 text-xs font-semibold text-white hover:bg-cuivre/90"
                    >
                      Lire chez ce pair →
                    </a>
                  } @else {
                    <span class="rounded-full bg-zinc-200 px-2.5 py-0.5 text-xs dark:bg-zinc-800">
                      {{ r.statut }}
                    </span>
                  }
                </div>
              </li>
            }
          </ul>
        }

        @if (absents().length > 0) {
          <p class="mt-3 text-xs text-zinc-500">
            Absentes / hors ligne : {{ absents().join(', ') }}
          </p>
        }
      </section>
    }
  `,
})
export class Recherche implements OnDestroy {
  private readonly api = inject(BabelApi);
  private readonly ws = inject(WsService);

  protected texte = '';
  protected mode: Mode = 'exact';
  protected portee: 'locale' | 'reseau' = 'locale';

  protected readonly enCours = signal(false);
  protected readonly erreur = signal<string | null>(null);
  protected readonly resultatLocal = signal<ResultatRecherche | null>(null);
  protected readonly rechercheReseauActive = signal(false);
  protected readonly reseauTermine = signal(false);
  protected readonly canalActif = signal<string | null>(null);
  protected readonly interroges = signal<string[]>([]);
  protected readonly absents = signal<string[]>([]);
  protected readonly resultatsPairs = signal<ResultatPair[]>([]);

  private arreterEcoute: (() => void) | null = null;
  private timerPolling: ReturnType<typeof setInterval> | null = null;

  ngOnDestroy(): void {
    this.nettoyerSuivi();
  }

  protected async lancer(): Promise<void> {
    this.nettoyerSuivi();
    this.erreur.set(null);
    this.resultatLocal.set(null);
    this.rechercheReseauActive.set(false);
    this.reseauTermine.set(false);
    this.resultatsPairs.set([]);
    this.interroges.set([]);
    this.absents.set([]);
    this.enCours.set(true);

    try {
      if (this.portee === 'locale') {
        const res = await firstValueFrom(
          this.api.rechercherLocale({ texte: this.texte, mode: this.mode }),
        );
        this.resultatLocal.set(res);
        return;
      }

      // Recherche réseau : on s'abonne au canal `recherche-reseau.{uuid}` AVANT le POST
      const identifiant = crypto.randomUUID();
      this.canalActif.set(`recherche-reseau.${identifiant}`);
      this.arreterEcoute = this.ws.ecouterRechercheReseau(
        identifiant,
        (ev) => this.integrerResultatPair(ev.resultat),
        (ev) => {
          this.absents.set(ev.absents);
          this.reseauTermine.set(true);
          this.nettoyerSuivi();
        },
      );

      const lancee = await firstValueFrom(
        this.api.lancerRechercheReseau({
          identifiant,
          texte: this.texte,
          mode: this.mode,
        }),
      );

      this.resultatLocal.set({
        bibliotheque: lancee.locale.bibliotheque,
        adresse: lancee.locale.adresse,
        texte_normalise: lancee.texte_normalise,
        mode: lancee.mode,
      });
      this.interroges.set(lancee.interroges);
      this.absents.set(lancee.absents);
      this.rechercheReseauActive.set(true);

      if (lancee.interroges.length === 0) {
        this.reseauTermine.set(true);
        this.nettoyerSuivi();
      } else {
        // Repli par interrogation toutes les 500 ms si Reverb n'est pas lancé
        this.timerPolling = setInterval(() => void this.sonderEtat(identifiant), 500);
      }
    } catch (err) {
      this.erreur.set(messageErreurApi(err));
      this.nettoyerSuivi();
    } finally {
      this.enCours.set(false);
    }
  }

  private async sonderEtat(identifiant: string): Promise<void> {
    try {
      const etat = await firstValueFrom(this.api.etatRechercheReseau(identifiant));
      for (const r of etat.resultats) {
        this.integrerResultatPair(r);
      }
      this.absents.set(etat.absents);
      if (etat.etat === 'terminee') {
        this.reseauTermine.set(true);
        this.nettoyerSuivi();
      }
    } catch {
      // Ignore les erreurs ponctuelles de polling
    }
  }

  private integrerResultatPair(resultat: ResultatPair): void {
    this.resultatsPairs.update((liste) => {
      if (liste.some((x) => x.bibliotheque === resultat.bibliotheque)) {
        return liste;
      }
      return [...liste, resultat];
    });
  }

  private nettoyerSuivi(): void {
    if (this.arreterEcoute) {
      this.arreterEcoute();
      this.arreterEcoute = null;
    }
    if (this.timerPolling) {
      clearInterval(this.timerPolling);
      this.timerPolling = null;
    }
  }
}
