import { Component, input } from '@angular/core';

@Component({
  selector: 'app-alerte',
  template: `
    <div
      class="rounded-xl border px-4 py-3 text-sm"
      [class]="
        type() === 'erreur'
          ? 'border-red-300 bg-red-50 text-red-900 dark:border-red-900 dark:bg-red-950/50 dark:text-red-200'
          : type() === 'succes'
            ? 'border-emerald-300 bg-emerald-50 text-emerald-900 dark:border-emerald-900 dark:bg-emerald-950/50 dark:text-emerald-200'
            : 'border-amber-300 bg-amber-50 text-amber-950 dark:border-amber-900 dark:bg-amber-950/40 dark:text-amber-100'
      "
      role="status"
    >
      <ng-content />
    </div>
  `,
})
export class Alerte {
  readonly type = input<'info' | 'succes' | 'erreur'>('info');
}
