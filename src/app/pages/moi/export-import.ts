import { DatePipe } from '@angular/common';
import { Component, OnInit, inject, signal } from '@angular/core';
import { firstValueFrom } from 'rxjs';
import { BabelApi } from '../../api/babel-api';
import { messageErreurApi } from '../../api/erreurs';
import type { EtatImport, ExportCompte, ResultatImport } from '../../api/types';
import { Alerte } from '../../ui/alerte';
import { Notifications } from '../../ui/notifications';

@Component({
  selector: 'app-export-import',
  imports: [DatePipe, Alerte],
  template: `
    <div class="grid gap-8 lg:grid-cols-2">
      <section
        class="rounded-2xl border border-zinc-200 bg-white p-6 dark:border-zinc-800 dark:bg-zinc-900"
      >
        <h2 class="font-display text-xl font-bold">Exporter mon compte</h2>
        <p class="mt-2 text-sm text-zinc-600 dark:text-zinc-400">
          Télécharge un fichier JSON portable (<code>babel-export/v1</code>) contenant vos
          marque-pages, collections, annotations, votes, recherches et liens courts.
        </p>
        <button
          type="button"
          class="mt-4 rounded-lg bg-cuivre px-4 py-2 text-xs font-semibold text-white hover:bg-cuivre/90"
          (click)="exporter()"
        >
          ⬇ Télécharger l'export JSON
        </button>
      </section>

      <section
        class="rounded-2xl border border-zinc-200 bg-white p-6 dark:border-zinc-800 dark:bg-zinc-900"
      >
        <h2 class="font-display text-xl font-bold">Importer un compte</h2>
        <p class="mt-2 text-sm text-zinc-600 dark:text-zinc-400">
          Importez un export JSON issu de cette bibliothèque ou d'une bibliothèque paire (max 10
          Mo).
        </p>

        <input
          type="file"
          accept="application/json,.json"
          class="mt-4 block w-full text-xs"
          (change)="surFichier($event)"
        />

        @if (erreur(); as err) {
          <app-alerte class="mt-4 block" type="erreur">{{ err }}</app-alerte>
        }

        @if (resultat(); as r) {
          <app-alerte class="mt-4 block" type="succes">
            Import lancé : {{ r.importes.marque_pages }} marque-page(s),
            {{ r.importes.collections }} collection(s), {{ r.importes.annotations }} annotation(s),
            {{ r.fusionnes }} fusionné(s), {{ r.a_convertir }} adresse(s) à convertir.
          </app-alerte>
        }

        @if (etat(); as e) {
          <div class="mt-4 rounded-lg bg-zinc-100 p-3 text-xs dark:bg-zinc-800">
            <p>
              Adresses distantes restant à convertir : <strong>{{ e.a_convertir }}</strong>
            </p>
            @if (e.derniere_tentative_le) {
              <p class="text-zinc-500">
                Dernière tentative : {{ e.derniere_tentative_le | date: 'short' }}
              </p>
            }
            <button
              type="button"
              class="mt-2 font-semibold text-cuivre hover:underline dark:text-or"
              (click)="rafraichirEtat()"
            >
              Actualiser l'état
            </button>
          </div>
        }
      </section>
    </div>
  `,
})
export class ExportImport implements OnInit {
  private readonly api = inject(BabelApi);
  private readonly notifications = inject(Notifications);

  protected readonly erreur = signal<string | null>(null);
  protected readonly resultat = signal<ResultatImport | null>(null);
  protected readonly etat = signal<EtatImport | null>(null);

  async ngOnInit(): Promise<void> {
    await this.rafraichirEtat();
  }

  protected async exporter(): Promise<void> {
    try {
      const data = await firstValueFrom(this.api.exporterCompte());
      const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `babel-export-${data.bibliotheque}.json`;
      a.click();
      URL.revokeObjectURL(url);
      this.notifications.ajouter('Export téléchargé.');
    } catch (err) {
      this.notifications.ajouter(messageErreurApi(err), 'erreur');
    }
  }

  protected async surFichier(event: Event): Promise<void> {
    const input = event.target as HTMLInputElement;
    const fichier = input.files?.[0];
    if (!fichier) return;

    this.erreur.set(null);
    this.resultat.set(null);
    try {
      const texte = await fichier.text();
      const json = JSON.parse(texte) as ExportCompte;
      const res = await firstValueFrom(this.api.importerCompte(json));
      this.resultat.set(res);
      this.notifications.ajouter('Import accepté !');
      await this.rafraichirEtat();
    } catch (err) {
      this.erreur.set(messageErreurApi(err));
    }
  }

  protected async rafraichirEtat(): Promise<void> {
    try {
      this.etat.set(await firstValueFrom(this.api.etatImport()));
    } catch {
      // Silencieux
    }
  }
}
