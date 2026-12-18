import { DatePipe } from '@angular/common';
import { Component, effect, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { firstValueFrom } from 'rxjs';
import { BabelApi } from '../../api/babel-api';
import { messageErreurApi } from '../../api/erreurs';
import type { LienCourt, RechercheEnregistree, Signalement, Vote } from '../../api/types';
import { copierTexte } from '../../moteur/presse-papiers';
import { Notifications } from '../../ui/notifications';
import { Pagination } from '../../ui/pagination';

@Component({
  selector: 'app-mes-votes',
  imports: [RouterLink, DatePipe, Pagination],
  template: `
    <ul class="space-y-2">
      @for (v of elements(); track v.bibliotheque + ':' + v.adresse) {
        <li
          class="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-zinc-200 bg-white px-4 py-3 text-sm dark:border-zinc-800 dark:bg-zinc-900"
        >
          <a
            [routerLink]="['/pages', v.adresse]"
            [queryParams]="{ bibliotheque: v.bibliotheque }"
            class="min-w-0 flex-1 truncate font-mono text-xs hover:underline"
          >
            {{ v.bibliotheque }} · {{ v.adresse }}
          </a>
          <span
            class="rounded-full px-2.5 py-0.5 text-xs font-bold"
            [class]="v.valeur === 1 ? 'bg-emerald-100 text-emerald-800' : 'bg-red-100 text-red-800'"
          >
            {{ v.valeur === 1 ? '+1' : '-1' }}
          </span>
          <span class="text-xs text-zinc-400">{{ v.cree_le | date: 'short' }}</span>
          <button type="button" class="text-xs text-red-600 hover:underline" (click)="retirer(v)">
            Retirer
          </button>
        </li>
      } @empty {
        <li class="text-sm text-zinc-500">Aucun vote enregistré.</li>
      }
    </ul>
    <app-pagination [lot]="lot()" [taille]="20" [total]="total()" (changerLot)="lot.set($event)" />
  `,
})
export class MesVotes {
  private readonly api = inject(BabelApi);
  private readonly notifications = inject(Notifications);
  protected readonly lot = signal(1);
  protected readonly total = signal(0);
  protected readonly elements = signal<Vote[]>([]);

  constructor() {
    effect(() => void this.charger(this.lot()));
  }

  protected async retirer(v: Vote): Promise<void> {
    try {
      await firstValueFrom(this.api.retirerVote(v.adresse, v.bibliotheque));
      this.elements.update((l) =>
        l.filter((x) => x.adresse !== v.adresse || x.bibliotheque !== v.bibliotheque),
      );
      this.total.update((t) => Math.max(0, t - 1));
      this.notifications.ajouter('Vote retiré.');
    } catch (err) {
      this.notifications.ajouter(messageErreurApi(err), 'erreur');
    }
  }

  private async charger(lot: number): Promise<void> {
    const res = await firstValueFrom(this.api.mesVotes(lot, 20));
    this.elements.set(res.elements);
    this.total.set(res.total);
  }
}

@Component({
  selector: 'app-mes-liens-courts',
  imports: [RouterLink, DatePipe, Pagination],
  template: `
    <ul class="space-y-2">
      @for (l of elements(); track l.slug) {
        <li
          class="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-zinc-200 bg-white px-4 py-3 text-sm dark:border-zinc-800 dark:bg-zinc-900"
        >
          <div class="min-w-0">
            <a
              [routerLink]="['/l', l.slug]"
              class="font-mono font-bold text-cuivre hover:underline dark:text-or"
            >
              /l/{{ l.slug }}
            </a>
            <p class="text-xs text-zinc-500">
              {{ l.visites }} visite(s) · Créé {{ l.cree_le | date: 'short' }}
              @if (l.expire_le) {
                · Expire {{ l.expire_le | date: 'short' }}
              }
            </p>
          </div>
          <div class="flex items-center gap-3 text-xs">
            <button
              type="button"
              class="text-cuivre hover:underline dark:text-or"
              (click)="copier(l.slug)"
            >
              Copier
            </button>
            <button
              type="button"
              class="text-red-600 hover:underline dark:text-red-400"
              (click)="supprimer(l.slug)"
            >
              Supprimer
            </button>
          </div>
        </li>
      } @empty {
        <li class="text-sm text-zinc-500">Aucun lien court.</li>
      }
    </ul>
    <app-pagination [lot]="lot()" [taille]="20" [total]="total()" (changerLot)="lot.set($event)" />
  `,
})
export class MesLiensCourts {
  private readonly api = inject(BabelApi);
  private readonly notifications = inject(Notifications);
  protected readonly lot = signal(1);
  protected readonly total = signal(0);
  protected readonly elements = signal<LienCourt[]>([]);

  constructor() {
    effect(() => void this.charger(this.lot()));
  }

  protected async copier(slug: string): Promise<void> {
    await copierTexte(`${window.location.origin}/l/${slug}`);
    this.notifications.ajouter('Lien copié !');
  }

  protected async supprimer(slug: string): Promise<void> {
    try {
      await firstValueFrom(this.api.supprimerLienCourt(slug));
      this.elements.update((l) => l.filter((x) => x.slug !== slug));
      this.total.update((t) => Math.max(0, t - 1));
      this.notifications.ajouter('Lien court supprimé.');
    } catch (err) {
      this.notifications.ajouter(messageErreurApi(err), 'erreur');
    }
  }

  private async charger(lot: number): Promise<void> {
    const res = await firstValueFrom(this.api.mesLiensCourts(lot, 20));
    this.elements.set(res.elements);
    this.total.set(res.total);
  }
}

@Component({
  selector: 'app-mes-recherches',
  imports: [DatePipe, Pagination],
  template: `
    @if (elements().length > 0) {
      <div class="mb-4 flex justify-end">
        <button
          type="button"
          class="rounded-lg border border-red-300 px-3 py-1.5 text-xs font-semibold text-red-700 hover:bg-red-50 dark:border-red-900 dark:text-red-400"
          (click)="toutVider()"
        >
          Effacer tout l'historique
        </button>
      </div>
    }
    <ul class="space-y-2">
      @for (r of elements(); track r.id) {
        <li
          class="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-zinc-200 bg-white px-4 py-3 text-sm dark:border-zinc-800 dark:bg-zinc-900"
        >
          <div>
            <p class="font-mono text-xs font-semibold">{{ r.texte }}</p>
            <p class="text-xs text-zinc-500">
              Mode {{ r.mode }} · Portée {{ r.portee }} · {{ r.cree_le | date: 'short' }}
            </p>
          </div>
          <button
            type="button"
            class="text-xs text-red-600 hover:underline"
            (click)="supprimer(r.id)"
          >
            Supprimer
          </button>
        </li>
      } @empty {
        <li class="text-sm text-zinc-500">Aucune recherche enregistrée.</li>
      }
    </ul>
    <app-pagination [lot]="lot()" [taille]="20" [total]="total()" (changerLot)="lot.set($event)" />
  `,
})
export class MesRecherches {
  private readonly api = inject(BabelApi);
  private readonly notifications = inject(Notifications);
  protected readonly lot = signal(1);
  protected readonly total = signal(0);
  protected readonly elements = signal<RechercheEnregistree[]>([]);

  constructor() {
    effect(() => void this.charger(this.lot()));
  }

  protected async supprimer(id: string): Promise<void> {
    await firstValueFrom(this.api.supprimerRecherche(id));
    this.elements.update((l) => l.filter((x) => x.id !== id));
    this.total.update((t) => Math.max(0, t - 1));
  }

  protected async toutVider(): Promise<void> {
    if (!window.confirm("Effacer tout l'historique de recherches ?")) return;
    await firstValueFrom(this.api.viderRecherches());
    this.elements.set([]);
    this.total.set(0);
    this.notifications.ajouter('Historique vidé.');
  }

  private async charger(lot: number): Promise<void> {
    const res = await firstValueFrom(this.api.mesRecherches(lot, 20));
    this.elements.set(res.elements);
    this.total.set(res.total);
  }
}

@Component({
  selector: 'app-mes-signalements',
  imports: [DatePipe, Pagination],
  template: `
    <ul class="space-y-2">
      @for (s of elements(); track s.id) {
        <li
          class="rounded-xl border border-zinc-200 bg-white p-4 text-sm dark:border-zinc-800 dark:bg-zinc-900"
        >
          <div class="flex items-center justify-between gap-2 text-xs">
            <span class="font-semibold">{{ s.cible.type }} #{{ s.cible.id }}</span>
            <span class="rounded-full bg-zinc-200 px-2.5 py-0.5 font-semibold dark:bg-zinc-800">
              {{ s.statut }}
            </span>
          </div>
          <p class="mt-2 text-xs text-zinc-600 dark:text-zinc-400">{{ s.motif }}</p>
          <p class="mt-1 text-[11px] text-zinc-400">{{ s.cree_le | date: 'short' }}</p>
        </li>
      } @empty {
        <li class="text-sm text-zinc-500">Aucun signalement soumis.</li>
      }
    </ul>
    <app-pagination [lot]="lot()" [taille]="20" [total]="total()" (changerLot)="lot.set($event)" />
  `,
})
export class MesSignalements {
  private readonly api = inject(BabelApi);
  protected readonly lot = signal(1);
  protected readonly total = signal(0);
  protected readonly elements = signal<Signalement[]>([]);

  constructor() {
    effect(() => void this.charger(this.lot()));
  }

  private async charger(lot: number): Promise<void> {
    const res = await firstValueFrom(this.api.mesSignalements(lot, 20));
    this.elements.set(res.elements);
    this.total.set(res.total);
  }
}
