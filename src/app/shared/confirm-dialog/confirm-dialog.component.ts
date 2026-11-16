import { Component, input, output } from '@angular/core';

/** Fereastră de confirmare pentru acțiuni ireversibile (de exemplu ștergerea). */
@Component({
  selector: 'app-confirm-dialog',
  host: { '(document:keydown.escape)': 'cancelled.emit()' },
  template: `
    <div class="modal-backdrop">
      <div class="modal" role="alertdialog" aria-modal="true" aria-labelledby="confirm-title">
        <h2 id="confirm-title">{{ title() }}</h2>
        <p>{{ message() }}</p>
        @if (errorMessage()) {
          <div class="alert alert-error" role="alert">{{ errorMessage() }}</div>
        }
        <div class="form-actions">
          <button type="button" class="btn" (click)="cancelled.emit()" [disabled]="busy()">
            {{ cancelLabel() }}
          </button>
          <button
            type="button"
            class="btn btn-danger"
            (click)="confirmed.emit()"
            [disabled]="busy()"
          >
            {{ confirmLabel() }}
          </button>
        </div>
      </div>
    </div>
  `,
})
export class ConfirmDialogComponent {
  readonly title = input.required<string>();
  readonly message = input.required<string>();
  readonly confirmLabel = input('DA, ȘTERGE');
  readonly cancelLabel = input('Nu, păstrează');
  readonly busy = input(false);
  readonly errorMessage = input('');

  readonly confirmed = output<void>();
  readonly cancelled = output<void>();
}
