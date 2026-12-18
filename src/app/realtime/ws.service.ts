import { Injectable, effect, inject, signal } from '@angular/core';
import Echo from 'laravel-echo';
import Pusher from 'pusher-js';
import { firstValueFrom } from 'rxjs';
import { environment } from '../../environments/environment';
import { BabelApi } from '../api/babel-api';
import { InfosStore } from '../api/infos';
import type { EvenementResultat, EvenementTerminee, EvenementTestWs } from '../api/types';
import { Auth } from '../auth/auth';
import { Notifications } from '../ui/notifications';

// Echo s'appuie sur le client pusher-js pour dialoguer avec Laravel Reverb
(window as unknown as { Pusher: typeof Pusher }).Pusher = Pusher;

type EchoReverb = Echo<'reverb'>;

/**
 * Service WebSocket centralisant Laravel Echo / Reverb :
 * 1) Canal privé utilisateur `App.Models.User.{id}` + événement `.TestEvent` (Module 3)
 * 2) Canal public `recherche-reseau.{identifiant}` + `.resultat` / `.terminee` (recherche fédérée Babel)
 */
@Injectable({
  providedIn: 'root',
})
export class WsService {
  private readonly auth = inject(Auth);
  private readonly infosStore = inject(InfosStore);
  private readonly api = inject(BabelApi);
  private readonly notifications = inject(Notifications);

  private echoPrive: EchoReverb | null = null;
  private echoPublic: EchoReverb | null = null;
  private canalPriveActif: string | null = null;

  private readonly etatConnexion = signal<'deconnecte' | 'connecte' | 'indisponible'>('deconnecte');
  private readonly evenementsTestEtat = signal<EvenementTestWs[]>([]);

  readonly etat = this.etatConnexion.asReadonly();
  readonly evenementsTest = this.evenementsTestEtat.asReadonly();

  constructor() {
    // Se connecte automatiquement au channel privé dès qu'un membre est connecté, et se déconnecte à la déconnexion
    effect(() => {
      const utilisateur = this.auth.utilisateur();
      const jeton = this.auth.jeton();

      if (utilisateur && jeton) {
        this.connecterCanalPrive(utilisateur.id, jeton);
      } else {
        this.deconnecterCanalPrive();
      }
    });
  }

  // Initialise une instance Echo configurée sur Reverb (utilise /app/infos si dispo, sinon environment.reverb)
  initWs(jeton: string | null = this.auth.jeton()): EchoReverb | null {
    const tr = this.infosStore.tempsReel();
    const key = tr?.cle || environment.reverb.key;
    const host = tr?.hote || environment.reverb.host;
    const port = tr?.port ?? environment.reverb.port;
    const forceTLS = tr?.tls ?? environment.reverb.forceTLS;

    if (!key) {
      return null;
    }

    return new Echo({
      broadcaster: 'reverb',
      key,
      wsHost: host,
      wsPort: port,
      wssPort: port,
      forceTLS,
      enabledTransports: ['ws', 'wss'],
      authEndpoint: `${environment.apiRoot}/broadcasting/auth`,
      auth: {
        headers: jeton ? { Authorization: `Bearer ${jeton}` } : {},
      },
    });
  }

  // Rejoint le canal privé de l'utilisateur configuré dans `routes/channels.php`
  linkChannel(ws: EchoReverb, userId: string | number) {
    return ws.private(`App.Models.User.${userId}`);
  }

  // Pose les écouteurs sur le canal privé (ex: `.TestEvent` du Module 2/3)
  bindEvents(channel: ReturnType<EchoReverb['private']>): void {
    channel.listen(
      '.TestEvent',
      (data: { message: string; user: { id: number | string; pseudo: string } }) => {
        console.log('TestEvent', data);
        const entree: EvenementTestWs = {
          message: data.message,
          user: data.user,
          recuLe: new Date().toISOString(),
        };
        this.evenementsTestEtat.update((liste) => [entree, ...liste].slice(0, 20));
        this.notifications.ajouter(`WebSocket (.TestEvent) : ${data.message}`);
      },
    );
  }

  // Déclenche POST /api/v1/ws-test pour vérifier la chaîne Laravel -> Queue -> Reverb -> Angular
  async envoyerTest(): Promise<void> {
    await firstValueFrom(this.api.declencherTestWs());
  }

  /**
   * S'abonne au canal public `recherche-reseau.{identifiant}` avant le lancement de la recherche.
   * Retourne une fonction de désabonnement à appeler quand la recherche se termine ou que la page est détruite.
   */
  ecouterRechercheReseau(
    identifiant: string,
    onResultat: (ev: EvenementResultat) => void,
    onTerminee: (ev: EvenementTerminee) => void,
  ): () => void {
    try {
      if (!this.echoPublic) {
        this.echoPublic = this.initWs(null);
      }
      if (!this.echoPublic) {
        return () => undefined;
      }

      const nomCanal = `recherche-reseau.${identifiant}`;
      const canal = this.echoPublic.channel(nomCanal);
      canal.listen('.resultat', (data: EvenementResultat) => onResultat(data));
      canal.listen('.terminee', (data: EvenementTerminee) => onTerminee(data));

      return () => {
        this.echoPublic?.leaveChannel(nomCanal);
      };
    } catch {
      return () => undefined;
    }
  }

  private connecterCanalPrive(userId: string, jeton: string): void {
    const cible = `App.Models.User.${userId}`;
    if (this.canalPriveActif === cible && this.echoPrive) {
      return;
    }

    this.deconnecterCanalPrive();

    try {
      const ws = this.initWs(jeton);
      if (!ws) {
        this.etatConnexion.set('indisponible');
        return;
      }

      const channel = this.linkChannel(ws, userId);
      this.bindEvents(channel);

      this.echoPrive = ws;
      this.canalPriveActif = cible;
      this.etatConnexion.set('connecte');
    } catch {
      this.etatConnexion.set('indisponible');
    }
  }

  private deconnecterCanalPrive(): void {
    if (this.echoPrive) {
      if (this.canalPriveActif) {
        this.echoPrive.leave(this.canalPriveActif);
      }
      this.echoPrive.disconnect();
      this.echoPrive = null;
    }
    this.canalPriveActif = null;
    this.etatConnexion.set('deconnecte');
  }
}
