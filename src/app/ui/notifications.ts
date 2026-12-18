import { Service, signal } from '@angular/core';

export interface Notification {
  id: number;
  message: string;
  type: 'succes' | 'erreur' | 'info';
}

@Service()
export class Notifications {
  private prochainId = 1;
  private readonly listeEtat = signal<Notification[]>([]);
  readonly liste = this.listeEtat.asReadonly();

  ajouter(message: string, type: Notification['type'] = 'succes'): void {
    const id = this.prochainId++;
    this.listeEtat.update((items) => [...items, { id, message, type }]);
    setTimeout(() => this.fermer(id), 4500);
  }

  fermer(id: number): void {
    this.listeEtat.update((items) => items.filter((n) => n.id !== id));
  }
}
