import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { erreursParChamp, messageErreurApi } from '../../api/erreurs';
import { InfosStore } from '../../api/infos';
import { Auth } from '../../auth/auth';
import { Alerte } from '../../ui/alerte';
import { Notifications } from '../../ui/notifications';

@Component({
  selector: 'app-inscription',
  imports: [FormsModule, RouterLink, Alerte],
  template: `
    <section
      class="mx-auto max-w-md rounded-2xl border border-zinc-200 bg-white p-6 shadow-xs dark:border-zinc-800 dark:bg-zinc-900"
    >
      <h1 class="font-display text-3xl font-bold">Créer un compte</h1>

      @if (infosStore.infos()?.inscriptions_ouvertes === false) {
        <app-alerte class="mt-4 block" type="info">
          Les inscriptions sont actuellement fermées par l'administrateur.
        </app-alerte>
      }

      @if (erreurGlobale(); as err) {
        <app-alerte class="mt-4 block" type="erreur">{{ err }}</app-alerte>
      }

      <form class="mt-5 space-y-4" (ngSubmit)="soumettre()">
        <div>
          <label class="mb-1 block text-xs font-medium" for="reg-pseudo">Pseudo</label>
          <input
            id="reg-pseudo"
            type="text"
            name="pseudo"
            [(ngModel)]="pseudo"
            class="saisie"
            required
          />
          @if (erreursChamps()['pseudo']; as m) {
            <p class="mt-1 text-xs text-red-600">{{ m }}</p>
          }
        </div>

        <div>
          <label class="mb-1 block text-xs font-medium" for="reg-email">Email</label>
          <input
            id="reg-email"
            type="email"
            name="email"
            [(ngModel)]="email"
            class="saisie"
            required
          />
          @if (erreursChamps()['email']; as m) {
            <p class="mt-1 text-xs text-red-600">{{ m }}</p>
          }
        </div>

        <div>
          <label class="mb-1 block text-xs font-medium" for="reg-password">
            Mot de passe (min {{ infosStore.infos()?.limites.mot_de_passe_min ?? 8 }} caractères)
          </label>
          <input
            id="reg-password"
            type="password"
            name="motDePasse"
            [(ngModel)]="motDePasse"
            class="saisie"
            required
          />
          @if (erreursChamps()['mot_de_passe']; as m) {
            <p class="mt-1 text-xs text-red-600">{{ m }}</p>
          }
        </div>

        <button
          type="submit"
          class="w-full rounded-lg bg-cuivre py-2.5 text-sm font-semibold text-white hover:bg-cuivre/90 disabled:opacity-50"
          [disabled]="enCours()"
        >
          {{ enCours() ? 'Création…' : 'S'inscrire' }}
        </button>
      </form>

      <p class="mt-5 text-xs text-zinc-500">
        Déjà inscrit ?
        <a routerLink="/connexion" class="font-semibold text-cuivre hover:underline dark:text-or">
          Se connecter
        </a>
      </p>
    </section>
  `,
})
export class Inscription {
  private readonly auth = inject(Auth);
  private readonly router = inject(Router);
  private readonly notifications = inject(Notifications);
  protected readonly infosStore = inject(InfosStore);

  protected pseudo = '';
  protected email = '';
  protected motDePasse = '';
  protected readonly enCours = signal(false);
  protected readonly erreurGlobale = signal<string | null>(null);
  protected readonly erreursChamps = signal<Record<string, string>>({});

  protected async soumettre(): Promise<void> {
    this.enCours.set(true);
    this.erreurGlobale.set(null);
    this.erreursChamps.set({});
    try {
      await this.auth.inscrire({
        pseudo: this.pseudo,
        email: this.email,
        mot_de_passe: this.motDePasse,
      });
      this.notifications.ajouter('Compte créé avec succès !');
      await this.router.navigateByUrl('/moi');
    } catch (err) {
      this.erreursChamps.set(erreursParChamp(err));
      this.erreurGlobale.set(messageErreurApi(err));
    } finally {
      this.enCours.set(false);
    }
  }
}
