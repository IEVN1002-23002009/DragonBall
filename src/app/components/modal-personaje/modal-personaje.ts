import { AfterViewInit, Component, ElementRef, input, output, signal, viewChild } from '@angular/core';
import { Personaje } from '../../personajes';

let contador = 0;

/**
 * Detalle de personaje en un <dialog> nativo: aporta aria-modal, foco atrapado,
 * cierre con Esc y devolución del foco al elemento que lo abrió.
 */
@Component({
  selector: 'app-modal-personaje',
  standalone: false,
  templateUrl: './modal-personaje.html',
  styleUrl: './modal-personaje.css',
})
export class ModalPersonaje implements AfterViewInit {
  private readonly dialogo = viewChild.required<ElementRef<HTMLDialogElement>>('dialogo');

  readonly personaje = input.required<Personaje>();
  readonly imagenesVisibles = input(true);
  readonly cerrar = output<void>();

  readonly id = ++contador;
  readonly imagenFallida = signal(false);

  ngAfterViewInit(): void {
    const d = this.dialogo().nativeElement;
    if (!d.open) d.showModal();
  }

  cerrarDialogo(): void {
    this.dialogo().nativeElement.close();
  }

  /** Clic fuera del contenido (sobre el backdrop) cierra el diálogo. */
  alClic(evento: MouseEvent): void {
    if (evento.target === this.dialogo().nativeElement) this.cerrarDialogo();
  }
}
