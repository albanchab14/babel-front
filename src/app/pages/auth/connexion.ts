import { Component, inject, input, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { messageErreurApi } from '../../api/erreurs';
import { Auth } from '../../auth/auth';
import { Alerte } from '../../ui/alerte';
import { Notifications } from '../../ui/notifications';

@Component({
  selector: 'app-connexion',
  imports: [FormsModule, RouterLink, Alerte],
  template: `
    <section class="carte mx-auto max-w-md p-5 sm:p-7">
      <p class="etiquette-archive">Accès membre</p>
      <h1 class="mt-1 font-display text-3xl font-bold">Connexion</h1>
      <p class="mt-1 text-sm text-zinc-500 dark:text-zinc-400">
        Accédez à vos marque-pages, collections et annotations.
      </p>

      @if (erreur(); as err) {
        <app-alerte class="mt-4 block" type="erreur">{{ err }}</app-alerte>
      }

      <form class="mt-5 space-y-4" (ngSubmit)="soumettre()">
        <div>
          <label class="mb-1 block text-xs font-semibold" for="login-email">Email</label>
          <input
            id="login-email"
            type="email"
            name="email"
            [(ngModel)]="email"
            autocomplete="username"
            class="saisie"
            required
          />
        </div>

        <div>
          <label class="mb-1 block text-xs font-semibold" for="login-password">Mot de passe</label>
          <input
            id="login-password"
            type="password"
            name="motDePasse"
            [(ngModel)]="motDePasse"
            autocomplete="current-password"
            class="saisie"
            required
          />
        </div>

        <button type="submit" class="btn-primaire w-full" [disabled]="enCours()">
          {{ enCours() ? 'Connexion…' : 'Se connecter' }}
        </button>
      </form>

      <p class="mt-5 text-xs leading-relaxed text-zinc-500 dark:text-zinc-400">
        Compte admin seedé : <code class="font-mono">admin&#64;babel.test</code> /
        <code class="font-mono">password</code>.<br />
        Pas encore de compte ?
        <a routerLink="/inscription" class="font-semibold text-cuivre hover:underline dark:text-or">
          Créer un compte
        </a>
      </p>
    </section>
  `,
})
export class Connexion {
  private readonly auth = inject(Auth);
  private readonly router = inject(Router);
  private readonly notifications = inject(Notifications);

  readonly retour = input('/moi', { transform: (v: string | undefined) => v || '/moi' });

  protected email = '';
  protected motDePasse = '';
  protected readonly enCours = signal(false);
  protected readonly erreur = signal<string | null>(null);

  protected async soumettre(): Promise<void> {
    this.enCours.set(true);
    this.erreur.set(null);
    try {
      await this.auth.connecter({ email: this.email, mot_de_passe: this.motDePasse });
      this.notifications.ajouter(`Bienvenue, ${this.auth.utilisateur()?.pseudo} !`);
      await this.router.navigateByUrl(this.retour());
    } catch (err) {
      this.erreur.set(messageErreurApi(err));
    } finally {
      this.enCours.set(false);
    }
  }
}
