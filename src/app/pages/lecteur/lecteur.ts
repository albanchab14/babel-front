import { DatePipe } from '@angular/common';
import { Component, computed, effect, inject, input, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Title } from '@angular/platform-browser';
import { Router, RouterLink } from '@angular/router';
import { firstValueFrom } from 'rxjs';
import { BabelApi } from '../../api/babel-api';
import { messageErreurApi } from '../../api/erreurs';
import { InfosStore } from '../../api/infos';
import type { Annotation, PageLue, ResumeMaCollection } from '../../api/types';
import { Auth } from '../../auth/auth';
import { localiser } from '../../moteur/localiser';
import {
  copierTexte,
  estDejaSignaleLocalement,
  marquerSignaleLocalement,
} from '../../moteur/presse-papiers';
import { decomposerAdresse, voisine } from '../../moteur/voisine';
import { Alerte } from '../../ui/alerte';
import { Notifications } from '../../ui/notifications';

@Component({
  selector: 'app-lecteur',
  imports: [RouterLink, FormsModule, DatePipe, Alerte],
  template: `
    <div class="mb-4 flex flex-wrap items-center justify-between gap-3">
      <div class="min-w-0">
        <p class="font-mono text-xs text-zinc-500 dark:text-zinc-400">
          Bibliothèque : <strong>{{ page()?.bibliotheque ?? bibliothequeEffective() }}</strong>
          @if (coord(); as c) {
            · Mur {{ c.mur }} · Étagère {{ c.etagere }} · Volume {{ c.volume }} · Page
            {{ c.page }}/410
          }
        </p>
        <h1 class="mt-1 truncate font-mono text-sm font-bold sm:text-base" [title]="adresse()">
          {{ adresse() }}
        </h1>
      </div>

      <div class="flex flex-wrap items-center gap-2">
        <button
          type="button"
          class="rounded-lg border border-zinc-300 px-3 py-1.5 text-xs font-semibold hover:bg-zinc-100 disabled:opacity-40 dark:border-zinc-700 dark:hover:bg-zinc-800"
          [disabled]="!adressePrecedente()"
          [title]="
            adressePrecedente()
              ? 'Page précédente (F6)'
              : 'Début de la bibliothèque (ERR_LIBRARY_LIMIT)'
          "
          (click)="allerVoisine(-1)"
        >
          ← Précédente
        </button>

        <button
          type="button"
          class="rounded-lg border border-zinc-300 px-3 py-1.5 text-xs font-semibold hover:bg-zinc-100 disabled:opacity-40 dark:border-zinc-700 dark:hover:bg-zinc-800"
          [disabled]="!adresseSuivante()"
          [title]="
            adresseSuivante() ? 'Page suivante (F6)' : 'Fin de la bibliothèque (ERR_LIBRARY_LIMIT)'
          "
          (click)="allerVoisine(1)"
        >
          Suivante →
        </button>

        <button
          type="button"
          class="rounded-lg border border-zinc-300 px-3 py-1.5 text-xs font-semibold hover:bg-zinc-100 dark:border-zinc-700 dark:hover:bg-zinc-800"
          (click)="copierAdresse()"
        >
          📋 Copier
        </button>

        <button
          type="button"
          class="rounded-lg bg-cuivre px-3 py-1.5 text-xs font-semibold text-white hover:bg-cuivre/90"
          (click)="ouvrirHasard()"
        >
          🎲 Hasard
        </button>
      </div>
    </div>

    @if (chargement()) {
      <div class="h-96 animate-pulse rounded-2xl bg-zinc-200 dark:bg-zinc-800"></div>
    } @else if (erreur(); as err) {
      <app-alerte type="erreur">{{ err }}</app-alerte>
    } @else if (page(); as p) {
      <!-- Barre d'actions : Votes, Marque-page, Collection, Lien court -->
      <div
        class="mb-4 flex flex-wrap items-center gap-2 rounded-xl border border-zinc-200 bg-white px-4 py-3 text-sm dark:border-zinc-800 dark:bg-zinc-900"
      >
        <div class="flex items-center gap-1.5">
          <button
            type="button"
            class="rounded-lg border px-2.5 py-1 text-xs font-semibold transition"
            [class]="
              p.mon_vote === 1
                ? 'border-emerald-600 bg-emerald-600 text-white'
                : 'border-zinc-300 hover:bg-zinc-100 dark:border-zinc-700 dark:hover:bg-zinc-800'
            "
            (click)="basculerVote(1)"
          >
            ▲ +1
          </button>
          <span class="px-1 font-mono text-sm font-bold">{{ p.score }}</span>
          <button
            type="button"
            class="rounded-lg border px-2.5 py-1 text-xs font-semibold transition"
            [class]="
              p.mon_vote === -1
                ? 'border-red-600 bg-red-600 text-white'
                : 'border-zinc-300 hover:bg-zinc-100 dark:border-zinc-700 dark:hover:bg-zinc-800'
            "
            (click)="basculerVote(-1)"
          >
            ▼ -1
          </button>
        </div>

        <button
          type="button"
          class="rounded-lg border px-3 py-1 text-xs font-semibold transition"
          [class]="
            p.marque_page
              ? 'border-amber-500 bg-amber-100 text-amber-950 dark:bg-amber-950 dark:text-amber-200'
              : 'border-zinc-300 hover:bg-zinc-100 dark:border-zinc-700 dark:hover:bg-zinc-800'
          "
          (click)="basculerMarquePage()"
        >
          {{ p.marque_page ? '★ En marque-page' : '☆ Marque-page' }}
        </button>

        @if (auth.connecte() && mesCollections().length > 0) {
          <div class="flex items-center gap-1.5">
            <select
              [(ngModel)]="collectionSelectionnee"
              name="collectionSelectionnee"
              class="rounded-lg border border-zinc-300 bg-white px-2 py-1 text-xs dark:border-zinc-700 dark:bg-zinc-950"
              aria-label="Choisir une collection"
            >
              <option value="">+ Ajouter à une collection…</option>
              @for (c of mesCollections(); track c.id) {
                <option [value]="c.id">{{ c.nom }}</option>
              }
            </select>
            @if (collectionSelectionnee) {
              <button
                type="button"
                class="rounded-lg bg-cuivre px-2.5 py-1 text-xs font-semibold text-white"
                (click)="ajouterACollection()"
              >
                Ajouter
              </button>
            }
          </div>
        }

        <button
          type="button"
          class="ml-auto rounded-lg border border-zinc-300 px-3 py-1 text-xs font-semibold hover:bg-zinc-100 dark:border-zinc-700 dark:hover:bg-zinc-800"
          (click)="panneauPartage.set(!panneauPartage())"
        >
          🔗 Partager / Lien court
        </button>
      </div>

      @if (panneauPartage()) {
        <form
          class="mb-4 rounded-xl border border-zinc-200 bg-white p-4 dark:border-zinc-800 dark:bg-zinc-900"
          (ngSubmit)="creerLienCourt()"
        >
          <h2 class="text-sm font-semibold">Créer un lien court partageable</h2>
          <div class="mt-3 grid gap-3 sm:grid-cols-2">
            <div>
              <label class="mb-1 block text-xs text-zinc-500" for="passage-lien">
                Passage à surligner (optionnel, doit exister sur la page)
              </label>
              <input
                id="passage-lien"
                type="text"
                name="passageLien"
                [(ngModel)]="passageLien"
                class="saisie font-mono text-xs"
                placeholder="ex : bonjour"
              />
            </div>
            <div>
              <label class="mb-1 block text-xs text-zinc-500" for="cible-niveau">
                Cible du lien
              </label>
              <select
                id="cible-niveau"
                name="cibleLivre"
                [(ngModel)]="cibleLivre"
                class="saisie text-xs"
              >
                <option [ngValue]="false">Cette page uniquement</option>
                <option [ngValue]="true">Le livre entier ({{ p.adresse_livre }})</option>
              </select>
            </div>
          </div>
          <div class="mt-3 flex flex-wrap items-center gap-3">
            <button
              type="submit"
              class="rounded-lg bg-cuivre px-4 py-1.5 text-xs font-semibold text-white hover:bg-cuivre/90"
            >
              Générer le lien court
            </button>
            @if (lienCreeUrl(); as url) {
              <code class="rounded bg-zinc-100 px-2 py-1 text-xs dark:bg-zinc-800">{{ url }}</code>
              <button
                type="button"
                class="text-xs font-semibold text-cuivre hover:underline dark:text-or"
                (click)="copierLienCree()"
              >
                Copier le lien
              </button>
            }
          </div>
        </form>
      }

      <!-- Surlignage F4 (localiser) -->
      @if (passage(); as term) {
        <div
          class="mb-3 flex items-center justify-between text-xs text-zinc-600 dark:text-zinc-400"
        >
          <span>
            Surlignage F4 pour « <code class="font-mono">{{ term }}</code> » :
            {{
              localisation().trouve
                ? 'trouvé (position ' + localisation().index + ')'
                : 'absent de cette page'
            }}
          </span>
        </div>
      }

      <!-- Corps de la page : 3 200 caractères (40 lignes × 80 colonnes) -->
      <article
        class="overflow-x-auto rounded-2xl border border-zinc-200 bg-white p-5 shadow-xs dark:border-zinc-800 dark:bg-zinc-900"
      >
        <pre
          class="mx-auto w-[80ch] font-mono text-[13px] leading-relaxed tracking-normal break-all whitespace-pre-wrap text-zinc-900 dark:text-zinc-100"
        >@for (seg of localisation().segments; track $index) {@if (seg.surligne) {<mark class="rounded bg-amber-300 px-0.5 text-zinc-950 dark:bg-amber-400">{{ seg.texte }}</mark>} @else {{{ seg.texte }}}}
</pre>
      </article>

      <!-- Saut rapide dans le volume (1..410) -->
      @if (coord(); as c) {
        <form
          class="mt-4 flex flex-wrap items-center gap-2 text-xs text-zinc-600 dark:text-zinc-400"
          (ngSubmit)="allerPageDuLivre()"
        >
          <label for="saut-page">Aller à une page de ce volume (1–410) :</label>
          <input
            id="saut-page"
            type="number"
            min="1"
            max="410"
            name="pageSaut"
            [(ngModel)]="pageSaut"
            class="w-20 rounded-lg border border-zinc-300 bg-white px-2 py-1 text-xs dark:border-zinc-700 dark:bg-zinc-900"
          />
          <button
            type="submit"
            class="rounded-lg border border-zinc-300 px-2.5 py-1 font-semibold hover:bg-zinc-100 dark:border-zinc-700 dark:hover:bg-zinc-800"
          >
            Aller
          </button>
        </form>
      }

      <!-- Section Annotations & Signalements -->
      <section class="mt-10 max-w-3xl">
        <h2 class="font-display text-2xl font-bold">Annotations ({{ p.annotations.length }})</h2>

        @if (auth.connecte()) {
          <form
            class="mt-4 rounded-xl border border-zinc-200 bg-white p-4 dark:border-zinc-800 dark:bg-zinc-900"
            (ngSubmit)="publierAnnotation()"
          >
            <textarea
              name="nouvelleAnnotation"
              [(ngModel)]="nouvelleAnnotation"
              rows="3"
              class="saisie"
              placeholder="Ajouter une note personnelle ou publique sur cette page…"
              required
            ></textarea>
            <div class="mt-3 flex flex-wrap items-center justify-between gap-3">
              <label class="flex items-center gap-2 text-xs">
                <input type="checkbox" name="annotationPublique" [(ngModel)]="annotationPublique" />
                Rendre cette annotation publique
              </label>
              <button
                type="submit"
                class="rounded-lg bg-cuivre px-4 py-1.5 text-xs font-semibold text-white hover:bg-cuivre/90"
              >
                Enregistrer l'annotation
              </button>
            </div>
          </form>
        } @else {
          <app-alerte class="mt-4 block">
            <a
              routerLink="/connexion"
              [queryParams]="{ retour: urlCourante() }"
              class="font-semibold underline"
            >
              Connectez-vous
            </a>
            pour voter, enregistrer un marque-page ou annoter cette page.
          </app-alerte>
        }

        <ul class="mt-4 space-y-3">
          @for (a of p.annotations; track a.id) {
            <li
              class="rounded-xl border border-zinc-200 bg-white p-4 dark:border-zinc-800 dark:bg-zinc-900"
            >
              <div class="flex flex-wrap items-center justify-between gap-2 text-xs text-zinc-500">
                <div>
                  <strong class="text-zinc-900 dark:text-zinc-100">{{ a.auteur.pseudo }}</strong>
                  · {{ a.cree_le | date: 'short' }}
                  @if (!a.est_publique) {
                    <span
                      class="ml-1 rounded bg-zinc-200 px-1.5 py-0.5 text-[11px] dark:bg-zinc-800"
                    >
                      Privée
                    </span>
                  }
                  @if (a.masquee) {
                    <span
                      class="ml-1 rounded bg-red-100 px-1.5 py-0.5 text-[11px] text-red-800 dark:bg-red-950 dark:text-red-200"
                    >
                      Masquée
                    </span>
                  }
                </div>
                <div class="flex items-center gap-2">
                  @if (a.est_a_moi) {
                    <button
                      type="button"
                      class="text-red-600 hover:underline dark:text-red-400"
                      (click)="supprimerAnnotation(a)"
                    >
                      Supprimer
                    </button>
                  } @else if (a.est_publique && !a.masquee) {
                    <button
                      type="button"
                      class="text-zinc-500 hover:text-red-600 hover:underline"
                      [disabled]="dejaSignale('annotation', a.id)"
                      (click)="signalerAnnotation(a)"
                    >
                      {{ dejaSignale('annotation', a.id) ? 'Signalée' : 'Signaler' }}
                    </button>
                  }
                </div>
              </div>
              <p class="mt-2 text-sm whitespace-pre-wrap">{{ a.contenu }}</p>
            </li>
          } @empty {
            <li class="text-sm text-zinc-500">Aucune annotation visible sur cette page.</li>
          }
        </ul>
      </section>
    }
  `,
})
export class Lecteur {
  private readonly api = inject(BabelApi);
  private readonly router = inject(Router);
  private readonly title = inject(Title);
  private readonly notifications = inject(Notifications);
  protected readonly auth = inject(Auth);
  protected readonly infosStore = inject(InfosStore);

  // Paramètres route & query liés via withComponentInputBinding()
  readonly adresse = input.required<string>();
  readonly bibliotheque = input<string | undefined>(undefined);
  readonly passage = input<string | undefined>(undefined);

  protected readonly chargement = signal(true);
  protected readonly erreur = signal<string | null>(null);
  protected readonly page = signal<PageLue | null>(null);
  protected readonly mesCollections = signal<ResumeMaCollection[]>([]);
  protected readonly panneauPartage = signal(false);
  protected readonly lienCreeUrl = signal<string | null>(null);

  protected collectionSelectionnee = '';
  protected passageLien = '';
  protected cibleLivre = false;
  protected pageSaut = 1;
  protected nouvelleAnnotation = '';
  protected annotationPublique = false;

  protected readonly bibliothequeEffective = computed(
    () => this.bibliotheque() || this.infosStore.identifiantLocal(),
  );

  protected readonly coord = computed(() => decomposerAdresse(this.adresse()));

  protected readonly localisation = computed(() =>
    localiser(this.page()?.texte ?? '', this.passage()),
  );

  protected readonly adressePrecedente = computed(() => {
    const c = this.infosStore.infos()?.constantes;
    if (!c) return null;
    const res = voisine(this.adresse(), -1, c);
    return res.ok ? res.adresse : null;
  });

  protected readonly adresseSuivante = computed(() => {
    const c = this.infosStore.infos()?.constantes;
    if (!c) return null;
    const res = voisine(this.adresse(), 1, c);
    return res.ok ? res.adresse : null;
  });

  constructor() {
    effect(() => {
      const adr = this.adresse();
      const bib = this.bibliotheque();
      const p = this.passage();
      this.passageLien = p ?? '';
      this.lienCreeUrl.set(null);
      const c = decomposerAdresse(adr);
      if (c) {
        this.pageSaut = c.page;
      }
      this.title.setTitle(`Page ${adr.slice(0, 24)} · Babel`);
      void this.chargerPage(adr, bib);
    });

    effect(() => {
      if (this.auth.connecte()) {
        void this.chargerMesCollections();
      } else {
        this.mesCollections.set([]);
      }
    });
  }

  protected urlCourante(): string {
    return this.router.url;
  }

  protected async chargerPage(adresse: string, bibliotheque?: string): Promise<void> {
    this.chargement.set(true);
    this.erreur.set(null);
    try {
      const data = await firstValueFrom(this.api.lirePage(adresse, bibliotheque));
      this.page.set(data);
    } catch (err) {
      this.page.set(null);
      this.erreur.set(messageErreurApi(err));
    } finally {
      this.chargement.set(false);
    }
  }

  protected allerVoisine(direction: -1 | 1): void {
    const cible = direction === -1 ? this.adressePrecedente() : this.adresseSuivante();
    if (!cible) {
      this.notifications.ajouter('Limite de la bibliothèque atteinte (ERR_LIBRARY_LIMIT).', 'info');
      return;
    }
    void this.router.navigate(['/pages', cible], {
      queryParams: { bibliotheque: this.bibliotheque() || null },
    });
  }

  protected allerPageDuLivre(): void {
    const c = this.coord();
    if (!c) return;
    const p = Math.min(410, Math.max(1, Math.trunc(this.pageSaut)));
    const cible = `${c.hexagone}-w${c.mur}-s${c.etagere}-v${c.volume}:${p}`;
    void this.router.navigate(['/pages', cible], {
      queryParams: { bibliotheque: this.bibliotheque() || null },
    });
  }

  protected async copierAdresse(): Promise<void> {
    const ok = await copierTexte(this.adresse());
    this.notifications.ajouter(ok ? 'Adresse copiée dans le presse-papiers.' : 'Copie impossible.');
  }

  protected async ouvrirHasard(): Promise<void> {
    try {
      const res = await firstValueFrom(this.api.hasard());
      await this.router.navigate(['/pages', res.adresse], {
        queryParams: { bibliotheque: res.bibliotheque },
      });
    } catch (err) {
      this.notifications.ajouter(messageErreurApi(err), 'erreur');
    }
  }

  protected async basculerVote(valeur: 1 | -1): Promise<void> {
    if (!this.auth.connecte()) {
      this.notifications.ajouter('Connectez-vous pour voter.', 'info');
      return;
    }
    const p = this.page();
    if (!p) return;

    try {
      const res =
        p.mon_vote === valeur
          ? await firstValueFrom(this.api.retirerVote(p.adresse, p.bibliotheque))
          : await firstValueFrom(this.api.voter(p.adresse, { valeur }, p.bibliotheque));

      this.page.set({ ...p, mon_vote: res.mon_vote, score: res.score });
    } catch (err) {
      this.notifications.ajouter(messageErreurApi(err), 'erreur');
    }
  }

  protected async basculerMarquePage(): Promise<void> {
    if (!this.auth.connecte()) {
      this.notifications.ajouter('Connectez-vous pour poser un marque-page.', 'info');
      return;
    }
    const p = this.page();
    if (!p) return;

    try {
      if (p.marque_page) {
        await firstValueFrom(this.api.supprimerMarquePage(p.marque_page.id));
        this.page.set({ ...p, marque_page: null, score: Math.max(0, p.score - 1) });
        this.notifications.ajouter('Marque-page retiré.');
      } else {
        const mp = await firstValueFrom(
          this.api.ajouterMarquePage({
            bibliotheque: p.bibliotheque,
            adresse: p.adresse,
            titre: null,
          }),
        );
        this.page.set({
          ...p,
          marque_page: { id: mp.id, titre: mp.titre },
          score: p.score + 1,
        });
        this.notifications.ajouter('Page ajoutée aux marque-pages.');
      }
    } catch (err) {
      this.notifications.ajouter(messageErreurApi(err), 'erreur');
    }
  }

  protected async ajouterACollection(): Promise<void> {
    const p = this.page();
    if (!p || !this.collectionSelectionnee) return;
    try {
      await firstValueFrom(
        this.api.ajouterPageCollection(this.collectionSelectionnee, {
          bibliotheque: p.bibliotheque,
          adresse: p.adresse,
        }),
      );
      this.notifications.ajouter('Page ajoutée à la collection.');
      this.collectionSelectionnee = '';
    } catch (err) {
      this.notifications.ajouter(messageErreurApi(err), 'erreur');
    }
  }

  protected async creerLienCourt(): Promise<void> {
    const p = this.page();
    if (!p) return;
    try {
      const lien = await firstValueFrom(
        this.api.creerLienCourt({
          cible: {
            type: 'adresse',
            bibliotheque: p.bibliotheque,
            adresse: this.cibleLivre ? p.adresse_livre : p.adresse,
          },
          passage: !this.cibleLivre && this.passageLien ? this.passageLien : null,
        }),
      );
      const url = `${window.location.origin}/l/${lien.slug}`;
      this.lienCreeUrl.set(url);
      this.notifications.ajouter(`Lien court /l/${lien.slug} créé !`);
    } catch (err) {
      this.notifications.ajouter(messageErreurApi(err), 'erreur');
    }
  }

  protected async copierLienCree(): Promise<void> {
    const url = this.lienCreeUrl();
    if (!url) return;
    await copierTexte(url);
    this.notifications.ajouter('Lien court copié !');
  }

  protected async publierAnnotation(): Promise<void> {
    const p = this.page();
    if (!p || !this.nouvelleAnnotation.trim()) return;
    try {
      const creee = await firstValueFrom(
        this.api.creerAnnotation({
          bibliotheque: p.bibliotheque,
          adresse: p.adresse,
          contenu: this.nouvelleAnnotation.trim(),
          est_publique: this.annotationPublique,
        }),
      );
      this.page.set({ ...p, annotations: [creee, ...p.annotations] });
      this.nouvelleAnnotation = '';
      this.annotationPublique = false;
      this.notifications.ajouter('Annotation enregistrée.');
    } catch (err) {
      this.notifications.ajouter(messageErreurApi(err), 'erreur');
    }
  }

  protected async supprimerAnnotation(a: Annotation): Promise<void> {
    const p = this.page();
    if (!p) return;
    try {
      await firstValueFrom(this.api.supprimerAnnotation(a.id));
      this.page.set({ ...p, annotations: p.annotations.filter((x) => x.id !== a.id) });
      this.notifications.ajouter('Annotation supprimée.');
    } catch (err) {
      this.notifications.ajouter(messageErreurApi(err), 'erreur');
    }
  }

  protected dejaSignale(type: string, id: string): boolean {
    return estDejaSignaleLocalement(type, id);
  }

  protected async signalerAnnotation(a: Annotation): Promise<void> {
    const motif = window.prompt('Motif du signalement :');
    if (!motif || !motif.trim()) return;
    try {
      await firstValueFrom(
        this.api.signaler({
          cible: { type: 'annotation', id: a.id },
          motif: motif.trim(),
        }),
      );
      marquerSignaleLocalement('annotation', a.id);
      this.notifications.ajouter('Signalement envoyé à la modération.');
    } catch (err) {
      this.notifications.ajouter(messageErreurApi(err), 'erreur');
    }
  }

  private async chargerMesCollections(): Promise<void> {
    try {
      const res = await firstValueFrom(this.api.mesCollections(1, 50));
      this.mesCollections.set(res.elements);
    } catch {
      // Silencieux
    }
  }
}
