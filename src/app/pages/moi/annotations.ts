import { DatePipe } from '@angular/common';
import { Component, effect, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { firstValueFrom } from 'rxjs';
import { BabelApi } from '../../api/babel-api';
import { messageErreurApi } from '../../api/erreurs';
import type { Annotation } from '../../api/types';
import { Notifications } from '../../ui/notifications';
import { Pagination } from '../../ui/pagination';

@Component({
  selector: 'app-mes-annotations',
  imports: [RouterLink, DatePipe, Pagination],
  template: `
    <ul class="space-y-3">
      @for (a of elements(); track a.id) {
        <li
          class="rounded-xl border border-zinc-200 bg-white p-4 dark:border-zinc-800 dark:bg-zinc-900"
        >
          <div class="flex flex-wrap items-center justify-between gap-2 text-xs text-zinc-500">
            <a
              [routerLink]="['/pages', a.adresse]"
              [queryParams]="{ bibliotheque: a.bibliotheque }"
              class="font-mono hover:text-cuivre hover:underline dark:hover:text-or"
            >
              {{ a.bibliotheque }} · {{ a.adresse }}
            </a>
            <div class="flex items-center gap-3">
              <span>{{ a.est_publique ? 'Publique' : 'Privée' }}</span>
              <button
                type="button"
                class="text-cuivre hover:underline dark:text-or"
                (click)="basculerVisibilite(a)"
              >
                Passer {{ a.est_publique ? 'privée' : 'publique' }}
              </button>
              <button
                type="button"
                class="text-zinc-600 hover:underline dark:text-zinc-300"
                (click)="modifier(a)"
              >
                Modifier
              </button>
              <button
                type="button"
                class="text-red-600 hover:underline dark:text-red-400"
                (click)="supprimer(a)"
              >
                Supprimer
              </button>
            </div>
          </div>
          <p class="mt-2 text-sm whitespace-pre-wrap">{{ a.contenu }}</p>
          <p class="mt-1 text-xs text-zinc-400">Maj : {{ a.maj_le | date: 'short' }}</p>
        </li>
      } @empty {
        <li class="text-sm text-zinc-500">Aucune annotation.</li>
      }
    </ul>

    <app-pagination [lot]="lot()" [taille]="20" [total]="total()" (changerLot)="lot.set($event)" />
  `,
})
export class MesAnnotations {
  private readonly api = inject(BabelApi);
  private readonly notifications = inject(Notifications);

  protected readonly lot = signal(1);
  protected readonly total = signal(0);
  protected readonly elements = signal<Annotation[]>([]);

  constructor() {
    effect(() => {
      void this.charger(this.lot());
    });
  }

  protected async basculerVisibilite(a: Annotation): Promise<void> {
    try {
      const maj = await firstValueFrom(
        this.api.modifierAnnotation(a.id, { est_publique: !a.est_publique }),
      );
      this.elements.update((list) => list.map((x) => (x.id === a.id ? maj : x)));
      this.notifications.ajouter('Visibilité mise à jour.');
    } catch (err) {
      this.notifications.ajouter(messageErreurApi(err), 'erreur');
    }
  }

  protected async modifier(a: Annotation): Promise<void> {
    const contenu = window.prompt('Modifier le contenu :', a.contenu);
    if (contenu === null || !contenu.trim()) return;
    try {
      const maj = await firstValueFrom(
        this.api.modifierAnnotation(a.id, { contenu: contenu.trim() }),
      );
      this.elements.update((list) => list.map((x) => (x.id === a.id ? maj : x)));
      this.notifications.ajouter('Annotation modifiée.');
    } catch (err) {
      this.notifications.ajouter(messageErreurApi(err), 'erreur');
    }
  }

  protected async supprimer(a: Annotation): Promise<void> {
    try {
      await firstValueFrom(this.api.supprimerAnnotation(a.id));
      this.elements.update((list) => list.filter((x) => x.id !== a.id));
      this.total.update((t) => Math.max(0, t - 1));
      this.notifications.ajouter('Annotation supprimée.');
    } catch (err) {
      this.notifications.ajouter(messageErreurApi(err), 'erreur');
    }
  }

  private async charger(lot: number): Promise<void> {
    try {
      const res = await firstValueFrom(this.api.mesAnnotations(lot, 20));
      this.elements.set(res.elements);
      this.total.set(res.total);
    } catch (err) {
      this.notifications.ajouter(messageErreurApi(err), 'erreur');
    }
  }
}
