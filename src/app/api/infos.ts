import { Service, computed, inject, signal } from '@angular/core';
import { firstValueFrom } from 'rxjs';
import { BabelApi } from './babel-api';
import type { Infos } from './types';

// Magasin global des informations serveur (GET /api/v1/app/infos) : constantes moteur, limites et Reverb
@Service()
export class InfosStore {
  private readonly api = inject(BabelApi);
  private readonly etat = signal<Infos | null>(null);
  private readonly erreurEtat = signal<string | null>(null);

  readonly infos = this.etat.asReadonly();
  readonly erreur = this.erreurEtat.asReadonly();
  readonly identifiantLocal = computed(() => this.etat()?.identifiant ?? 'alban-babel');
  readonly dernierHexagone = computed(() => this.etat()?.constantes.dernier_hexagone ?? null);
  readonly tempsReel = computed(() => this.etat()?.temps_reel ?? null);

  async charger(): Promise<void> {
    try {
      const data = await firstValueFrom(this.api.infos());
      this.etat.set(data);
      this.erreurEtat.set(null);
    } catch {
      this.erreurEtat.set("Impossible de joindre l'API Babel sur /api/v1/app/infos.");
    }
  }
}
