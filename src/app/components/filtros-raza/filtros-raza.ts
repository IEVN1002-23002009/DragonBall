import { Component, input, output } from '@angular/core';

/** Chips de filtro por raza. Flechas izquierda/derecha mueven el foco entre chips. */
@Component({
  selector: 'app-filtros-raza',
  standalone: false,
  template: `
    <div class="chips" role="group" aria-label="Filtrar por raza" (keydown)="navegar($event)">
      @for (raza of razas(); track raza) {
        <button
          type="button"
          class="chip"
          [class.activa]="raza === seleccionada()"
          [attr.aria-pressed]="raza === seleccionada()"
          (click)="cambiar.emit(raza)"
        >
          {{ raza | etiqueta: 'raza' }}
          @if (conteos()[raza] !== undefined) {
            <span class="conteo" aria-hidden="true">{{ conteos()[raza] }}</span>
            <span class="sr-only">({{ conteos()[raza] }} {{ conteos()[raza] === 1 ? 'personaje' : 'personajes' }})</span>
          }
        </button>
      }
    </div>
  `,
  styles: `
    :host { display: block; }
    .chips { display: flex; gap: var(--s-2); overflow-x: auto; padding: var(--s-2) var(--s-1) var(--s-3); scroll-snap-type: x proximity; scrollbar-width: thin; }
    .chip {
      flex: 0 0 auto; scroll-snap-align: start;
      display: inline-flex; align-items: center; gap: var(--s-2);
      min-height: 40px; padding: 0 var(--s-4);
      border-radius: var(--r-pill); border: 2px solid var(--c-border);
      background: rgba(255,255,255,.05); color: var(--c-text); font-weight: 800; font-size: .9rem;
      transition: background-color var(--t-fast), border-color var(--t-fast);
    }
    .chip:hover { border-color: var(--c-ki); }
    .chip.activa {
      background: linear-gradient(135deg, var(--c-gold), var(--c-orange));
      border-color: var(--c-gold); color: var(--c-on-accent);
    }
    .conteo {
      min-width: 1.6em; padding: 0 .4em; border-radius: var(--r-pill);
      background: rgba(0,0,0,.28); font-size: .75rem; text-align: center; line-height: 1.6;
    }
    .chip:not(.activa) .conteo { background: rgba(94,242,255,.15); color: var(--c-ki); }
    @media (min-width: 768px) { .chips { flex-wrap: wrap; overflow: visible; } }
  `,
})
export class FiltrosRaza {
  readonly razas = input.required<string[]>();
  readonly seleccionada = input.required<string>();
  readonly conteos = input<Record<string, number>>({});
  readonly cambiar = output<string>();

  navegar(evento: KeyboardEvent): void {
    if (evento.key !== 'ArrowRight' && evento.key !== 'ArrowLeft') return;
    const grupo = evento.currentTarget as HTMLElement;
    const botones = Array.from(grupo.querySelectorAll<HTMLButtonElement>('button'));
    const actual = botones.indexOf(document.activeElement as HTMLButtonElement);
    if (actual < 0) return;
    evento.preventDefault();
    const paso = evento.key === 'ArrowRight' ? 1 : -1;
    botones[(actual + paso + botones.length) % botones.length].focus();
  }
}
