import { Component, inject } from '@angular/core';
import { PwaService } from '../../services/pwa.service';

/** Franja visible cuando no hay conexión: la app sigue funcionando con los datos en caché. */
@Component({
  selector: 'app-aviso-pwa',
  standalone: false,
  template: `
    <div aria-live="polite">
      @if (!pwa.enLinea()) {
        <p class="franja" role="status">
          <span aria-hidden="true">⚡</span>
          <span><b>Sin conexión.</b> Se muestran los datos guardados en caché.</span>
        </p>
      }
    </div>
  `,
  styles: `
    :host { display: block; }
    .franja {
      display: flex; align-items: center; justify-content: center; gap: var(--s-2);
      margin: 0; padding: var(--s-2) var(--s-4); text-align: center; font-size: .92rem;
      background: repeating-linear-gradient(-45deg, #3b1d06, #3b1d06 12px, #4a2408 12px, #4a2408 24px);
      color: #ffe2c2; border-bottom: 2px solid var(--c-orange);
    }
  `,
})
export class AvisoPwa {
  readonly pwa = inject(PwaService);
}
