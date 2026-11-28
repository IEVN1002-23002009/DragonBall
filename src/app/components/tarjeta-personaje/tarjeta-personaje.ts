import { Component, computed, input, output, signal } from '@angular/core';
import { Personaje } from '../../personajes';

/** Tarjeta con la información principal de un personaje. Al seleccionarla se abre el detalle. */
@Component({
  selector: 'app-tarjeta-personaje',
  standalone: false,
  templateUrl: './tarjeta-personaje.html',
  styleUrl: './tarjeta-personaje.css',
})
export class TarjetaPersonaje {
  readonly personaje = input.required<Personaje>();
  readonly imagenesVisibles = input(true);
  readonly abrir = output<Personaje>();

  /** Si la imagen no carga (por ejemplo, sin conexión y sin caché) se muestra una esfera. */
  readonly imagenFallida = signal(false);
  readonly mostrarImagen = computed(() => this.imagenesVisibles() && !!this.personaje().image && !this.imagenFallida());
}
