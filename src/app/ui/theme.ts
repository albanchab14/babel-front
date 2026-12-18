import { DOCUMENT } from '@angular/common';
import { Service, effect, inject, signal } from '@angular/core';

const CLE_THEME = 'babel.theme';

@Service()
export class Theme {
  private readonly document = inject(DOCUMENT);
  private readonly sombreEtat = signal(this.preferenceInitiale());

  readonly sombre = this.sombreEtat.asReadonly();

  constructor() {
    effect(() => {
      const estSombre = this.sombreEtat();
      this.document.documentElement.classList.toggle('dark', estSombre);
      localStorage.setItem(CLE_THEME, estSombre ? 'sombre' : 'clair');
    });
  }

  basculer(): void {
    this.sombreEtat.update((v) => !v);
  }

  private preferenceInitiale(): boolean {
    const sauve = localStorage.getItem(CLE_THEME);
    if (sauve === 'sombre') return true;
    if (sauve === 'clair') return false;
    return window.matchMedia?.('(prefers-color-scheme: dark)').matches ?? false;
  }
}
