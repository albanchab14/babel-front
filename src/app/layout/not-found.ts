import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-not-found',
  imports: [RouterLink],
  template: `
    <section class="mx-auto max-w-lg py-16 text-center">
      <p class="font-mono text-sm tracking-widest text-cuivre uppercase dark:text-or">404</p>
      <h1 class="mt-2 font-display text-3xl font-bold">Salle introuvable</h1>
      <p class="mt-3 text-zinc-600 dark:text-zinc-400">
        Cette adresse ne correspond à aucune galerie de l'application web.
      </p>
      <a
        routerLink="/"
        class="mt-6 inline-block rounded-lg bg-cuivre px-4 py-2 text-sm font-semibold text-white hover:bg-cuivre/90"
      >
        Revenir à l'accueil
      </a>
    </section>
  `,
})
export class NotFound {}
