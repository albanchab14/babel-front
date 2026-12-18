import { HttpErrorResponse } from '@angular/common/http';
import { Service, computed, inject, signal } from '@angular/core';
import { firstValueFrom } from 'rxjs';
import { BabelApi } from '../api/babel-api';
import type {
  DemandeConnexion,
  DemandeInscription,
  DemandeSuppressionCompte,
  ModificationProfil,
  Utilisateur,
} from '../api/types';

const CLE_JETON = 'babel.jeton';

// Magasin de session Sanctum : jeton Bearer dans localStorage + profil utilisateur connecté
@Service()
export class Auth {
  private readonly api = inject(BabelApi);

  private readonly jetonCourant = signal<string | null>(localStorage.getItem(CLE_JETON));
  private readonly utilisateurCourant = signal<Utilisateur | null>(null);

  readonly jeton = this.jetonCourant.asReadonly();
  readonly utilisateur = this.utilisateurCourant.asReadonly();
  readonly connecte = computed(() => this.utilisateurCourant() !== null);
  readonly estAdmin = computed(() => this.utilisateurCourant()?.role === 'admin');

  async inscrire(demande: DemandeInscription): Promise<void> {
    const session = await firstValueFrom(this.api.inscription(demande));
    this.enregistrerSession(session.jeton, session.utilisateur);
  }

  async connecter(demande: DemandeConnexion): Promise<void> {
    const session = await firstValueFrom(this.api.connexion(demande));
    this.enregistrerSession(session.jeton, session.utilisateur);
  }

  async restaurer(): Promise<void> {
    if (this.jetonCourant() === null) {
      return;
    }

    try {
      const moi = await firstValueFrom(this.api.moi());
      this.utilisateurCourant.set(moi);
    } catch (erreur) {
      if (erreur instanceof HttpErrorResponse && erreur.status === 401) {
        this.oublierSession();
      }
    }
  }

  async modifierProfil(corps: ModificationProfil): Promise<Utilisateur> {
    const maj = await firstValueFrom(this.api.modifierMoi(corps));
    this.utilisateurCourant.set(maj);
    return maj;
  }

  async supprimerCompte(corps: DemandeSuppressionCompte): Promise<void> {
    await firstValueFrom(this.api.supprimerMoi(corps));
    this.oublierSession();
  }

  async deconnecter(): Promise<void> {
    await firstValueFrom(this.api.deconnexion()).catch(() => undefined);
    this.oublierSession();
  }

  oublierSession(): void {
    this.jetonCourant.set(null);
    this.utilisateurCourant.set(null);
    localStorage.removeItem(CLE_JETON);
  }

  private enregistrerSession(jeton: string, utilisateur: Utilisateur): void {
    this.jetonCourant.set(jeton);
    this.utilisateurCourant.set(utilisateur);
    localStorage.setItem(CLE_JETON, jeton);
  }
}
