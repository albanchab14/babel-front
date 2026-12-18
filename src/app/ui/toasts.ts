import { Component, inject } from '@angular/core';
import { Notifications } from './notifications';

@Component({
  selector: 'app-toasts',
  template: `
    <div
      class="pointer-events-none fixed right-4 bottom-4 z-50 flex max-w-sm flex-col gap-2"
      aria-live="polite"
    >
      @for (n of notifications.liste(); track n.id) {
        <div
          class="pointer-events-auto flex items-start justify-between gap-3 rounded-xl px-4 py-3 text-sm font-medium shadow-lg ring-1"
          [class]="
            n.type === 'erreur'
              ? 'bg-red-950 text-red-100 ring-red-800'
              : n.type === 'info'
                ? 'bg-zinc-900 text-zinc-100 ring-zinc-700'
                : 'bg-emerald-950 text-emerald-100 ring-emerald-800'
          "
        >
          <span>{{ n.message }}</span>
          <button
            type="button"
            class="opacity-70 hover:opacity-100"
            aria-label="Fermer"
            (click)="notifications.fermer(n.id)"
          >
            ✕
          </button>
        </div>
      }
    </div>
  `,
})
export class Toasts {
  protected readonly notifications = inject(Notifications);
}
