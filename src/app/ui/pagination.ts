import { Component, computed, input, output } from '@angular/core';

@Component({
  selector: 'app-pagination',
  template: `
    @if (totalPages() > 1) {
      <nav class="mt-6 flex items-center justify-between gap-4 text-sm" aria-label="Pagination">
        <button
          type="button"
          class="rounded-lg border border-zinc-300 px-3 py-1.5 font-medium hover:bg-zinc-100 disabled:opacity-40 dark:border-zinc-700 dark:hover:bg-zinc-800"
          [disabled]="lot() <= 1"
          (click)="changerLot.emit(lot() - 1)"
        >
          ← Précédent
        </button>

        <span class="text-zinc-600 dark:text-zinc-400">
          Lot {{ lot() }} / {{ totalPages() }} ({{ total() }} élément(s))
        </span>

        <button
          type="button"
          class="rounded-lg border border-zinc-300 px-3 py-1.5 font-medium hover:bg-zinc-100 disabled:opacity-40 dark:border-zinc-700 dark:hover:bg-zinc-800"
          [disabled]="lot() >= totalPages()"
          (click)="changerLot.emit(lot() + 1)"
        >
          Suivant →
        </button>
      </nav>
    }
  `,
})
export class Pagination {
  readonly lot = input.required<number>();
  readonly taille = input.required<number>();
  readonly total = input.required<number>();
  readonly changerLot = output<number>();

  protected readonly totalPages = computed(() =>
    Math.max(1, Math.ceil(this.total() / Math.max(1, this.taille()))),
  );
}
