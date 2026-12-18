import { DatePipe } from '@angular/common';
import { Component, OnInit, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { messageErreurApi } from '../../api/erreurs';
import { Auth } from '../../auth/auth';
import { WsService } from '../../realtime/ws.service';
import { Alerte } from '../../ui/alerte';
import { Notifications } from '../../ui/notifications';

@Component({
  selector: 'app-profil',
  imports: [FormsModule, DatePipe, Alerte],
  template: `
    <div class="grid gap-8 lg:grid-cols-2">
      <!-- Formulaire Profil -->
      <section
        class="rounded-2xl border border-zinc-200 bg-white p-6 dark:border-zinc-800 dark:bg-zinc-900"
      >
        <h2 class="font-display text-xl font-bold">Modifier mon profil</h2>

        @if (erreur(); as err) {
          <app-alerte class="mt-3 block" type="erreur">{{ err }}</app-alerte>
        }

        <form class="mt-4 space-y-3" (ngSubmit)="enregistrerProfil()">
          <div>
            <label class="mb-1 block text-xs font-medium" for="p-pseudo">Pseudo</label>
            <input id="p-pseudo" type="text" name="pseudo" [(ngModel)]="pseudo" class="saisie" />
          </div>
          <div>
            <label class="mb-1 block text-xs font-medium" for="p-email">Email</label>
            <input id="p-email" type="email" name="email" [(ngModel)]="email" class="saisie" />
          </div>
          <div>
            <label class="mb-1 block text-xs font-medium" for="p-new-pwd">
              Nouveau mot de passe (optionnel)
            </label>
            <input
              id="p-new-pwd"
              type="password"
              name="nouveauMotDePasse"
              [(ngModel)]="nouveauMotDePasse"
              class="saisie"
            />
          </div>
          <div>
            <label class="mb-1 block text-xs font-medium" for="p-cur-pwd">
              Mot de passe actuel (requis si changement d'email ou mot de passe)
            </label>
            <input
              id="p-cur-pwd"
              type="password"
              name="motDePasseActuel"
              [(ngModel)]="motDePasseActuel"
              class="saisie"
            />
          </div>
          <button
            type="submit"
            class="rounded-lg bg-cuivre px-4 py-2 text-xs font-semibold text-white hover:bg-cuivre/90"
          >
            Enregistrer les modifications
          </button>
        </form>

        <hr class="my-6 border-zinc-200 dark:border-zinc-800" />

        <h3 class="text-sm font-bold text-red-700 dark:text-red-400">Supprimer mon compte</h3>
        <form class="mt-3 flex flex-wrap gap-2" (ngSubmit)="supprimerCompte()">
          <input
            type="password"
            name="motDePasseSuppression"
            [(ngModel)]="motDePasseSuppression"
            class="saisie max-w-xs"
            placeholder="Mot de passe de confirmation"
            required
          />
          <button
            type="submit"
            class="rounded-lg bg-red-700 px-4 py-2 text-xs font-semibold text-white hover:bg-red-600"
          >
            Supprimer définitivement
          </button>
        </form>
      </section>

      <!-- Module 3 : Test WebSocket privé Laravel Echo / Reverb -->
      <section
        class="rounded-2xl border border-zinc-200 bg-white p-6 dark:border-zinc-800 dark:bg-zinc-900"
      >
        <div class="flex items-center justify-between gap-2">
          <h2 class="font-display text-xl font-bold">Temps réel · Canal privé Reverb</h2>
          <span
            class="rounded-full px-2.5 py-0.5 text-xs font-semibold"
            [class]="
              ws.etat() === 'connecte'
                ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300'
                : 'bg-zinc-200 text-zinc-700 dark:bg-zinc-800 dark:text-zinc-300'
            "
          >
            {{ ws.etat() }}
          </span>
        </div>

        <p class="mt-2 text-xs text-zinc-600 dark:text-zinc-400">
          Canal écouté :
          <code class="font-mono">private-App.Models.User.{{ auth.utilisateur()?.id }}</code>
          (auth via <code class="font-mono">/api/broadcasting/auth</code>).
        </p>

        <button
          type="button"
          class="mt-4 rounded-lg bg-zinc-900 px-4 py-2 text-xs font-semibold text-white hover:bg-zinc-800 disabled:opacity-50 dark:bg-zinc-100 dark:text-zinc-900"
          [disabled]="envoiWs()"
          (click)="testerWs()"
        >
          {{ envoiWs() ? 'Envoi…' : '⚡ Envoyer TestEvent (POST /api/v1/ws-test)' }}
        </button>

        <h3 class="mt-5 text-xs font-semibold tracking-wide text-zinc-500 uppercase">
          Événements .TestEvent reçus ({{ ws.evenementsTest().length }})
        </h3>
        <ul class="mt-2 space-y-2">
          @for (ev of ws.evenementsTest(); track ev.recuLe) {
            <li class="rounded-lg bg-zinc-100 p-3 text-xs dark:bg-zinc-800">
              <p class="font-semibold">{{ ev.message }}</p>
              <p class="mt-0.5 text-zinc-500">
                Utilisateur : {{ ev.user.pseudo }} (#{{ ev.user.id }}) ·
                {{ ev.recuLe | date: 'mediumTime' }}
              </p>
            </li>
          } @empty {
            <li class="text-xs text-zinc-500">
              Aucun événement reçu pour l'instant. Assurez-vous que Reverb et la queue tournent
              (<code>composer run dev</code>).
            </li>
          }
        </ul>
      </section>
    </div>
  `,
})
export class Profil implements OnInit {
  private readonly router = inject(Router);
  private readonly notifications = inject(Notifications);
  protected readonly auth = inject(Auth);
  protected readonly ws = inject(WsService);

  protected pseudo = '';
  protected email = '';
  protected nouveauMotDePasse = '';
  protected motDePasseActuel = '';
  protected motDePasseSuppression = '';
  protected readonly erreur = signal<string | null>(null);
  protected readonly envoiWs = signal(false);

  ngOnInit(): void {
    const u = this.auth.utilisateur();
    if (u) {
      this.pseudo = u.pseudo;
      this.email = u.email;
    }
  }

  protected async enregistrerProfil(): Promise<void> {
    this.erreur.set(null);
    const u = this.auth.utilisateur();
    if (!u) return;

    const payload: Record<string, string> = {};
    if (this.pseudo && this.pseudo !== u.pseudo) payload['pseudo'] = this.pseudo;
    if (this.email && this.email !== u.email) payload['email'] = this.email;
    if (this.nouveauMotDePasse) payload['mot_de_passe'] = this.nouveauMotDePasse;
    if (this.motDePasseActuel) payload['mot_de_passe_actuel'] = this.motDePasseActuel;

    try {
      await this.auth.modifierProfil(payload);
      this.nouveauMotDePasse = '';
      this.motDePasseActuel = '';
      this.notifications.ajouter('Profil mis à jour.');
    } catch (err) {
      this.erreur.set(messageErreurApi(err));
    }
  }

  protected async supprimerCompte(): Promise<void> {
    if (!window.confirm('Supprimer définitivement votre compte et toutes vos données ?')) return;
    try {
      await this.auth.supprimerCompte({ mot_de_passe: this.motDePasseSuppression });
      this.notifications.ajouter('Compte supprimé.');
      await this.router.navigateByUrl('/');
    } catch (err) {
      this.erreur.set(messageErreurApi(err));
    }
  }

  protected async testerWs(): Promise<void> {
    this.envoiWs.set(true);
    try {
      await this.ws.envoyerTest();
      this.notifications.ajouter('POST /api/v1/ws-test envoyé ! En attente de Reverb…', 'info');
    } catch (err) {
      this.notifications.ajouter(messageErreurApi(err), 'erreur');
    } finally {
      this.envoiWs.set(false);
    }
  }
}
