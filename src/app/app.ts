import { Component, DestroyRef, ElementRef, OnInit, computed, inject, signal, viewChild } from '@angular/core';
import { Subscription } from 'rxjs';
import { Personaje } from './personajes';
import { DragonBallService, ErrorApi } from './services/dragon-ball.service';
import { PwaService } from './services/pwa.service';

const RAZAS_BASE = ['Todas', 'Saiyan', 'Human', 'Namekian', 'Frieza Race', 'Android', 'Majin'];
const MAX_BUSQUEDA = 40;
const POR_PAGINA = 12;

/** Normaliza para comparar sin importar mayúsculas ni acentos. */
const normalizar = (texto: string) =>
  texto.toLocaleLowerCase('es-MX').normalize('NFD').replace(/\p{Diacritic}/gu, '');

@Component({
  selector: 'app-root',
  standalone: false,
  styleUrl: './app.css',
  templateUrl: './app.html',
})
export class App implements OnInit {
  private readonly servicio = inject(DragonBallService);
  private readonly destroyRef = inject(DestroyRef);
  private readonly catalogoRef = viewChild<ElementRef<HTMLElement>>('catalogo');
  private suscripcion?: Subscription;
  private temporizadorBusqueda?: number;

  readonly pwa = inject(PwaService);
  readonly maxBusqueda = MAX_BUSQUEDA;

  // ---------- Estado ----------
  readonly catalogo = signal<Personaje[]>([]);
  readonly textoBusqueda = signal(''); // lo que el usuario escribe
  readonly termino = signal(''); // búsqueda aplicada
  readonly avisoBusqueda = signal('');
  readonly filtroRaza = signal('Todas');
  readonly pagina = signal(1);
  readonly cargando = signal(false);
  readonly error = signal('');
  readonly imagenesVisibles = signal(true);
  readonly seleccionado = signal<Personaje | null>(null);

  // ---------- Derivados ----------
  readonly razas = computed(() => {
    const extra = this.catalogo()
      .map((p) => p.race)
      .filter((r) => r && !RAZAS_BASE.includes(r));
    return [...RAZAS_BASE, ...Array.from(new Set(extra)).sort()];
  });

  readonly conteoRazas = computed(() => {
    const conteo: Record<string, number> = { Todas: this.catalogo().length };
    for (const p of this.catalogo()) conteo[p.race] = (conteo[p.race] ?? 0) + 1;
    for (const r of RAZAS_BASE) conteo[r] ??= 0;
    return conteo;
  });

  readonly filtrados = computed(() => {
    const texto = normalizar(this.termino());
    const raza = this.filtroRaza();
    return this.catalogo().filter(
      (p) => normalizar(p.name).includes(texto) && (raza === 'Todas' || p.race === raza),
    );
  });

  readonly totalPaginas = computed(() => Math.max(1, Math.ceil(this.filtrados().length / POR_PAGINA)));

  readonly personajes = computed(() => {
    const inicio = (this.pagina() - 1) * POR_PAGINA;
    return this.filtrados().slice(inicio, inicio + POR_PAGINA);
  });

  readonly paginas = computed(() => Array.from({ length: this.totalPaginas() }, (_, i) => i + 1));

  constructor() {
    this.destroyRef.onDestroy(() => {
      this.suscripcion?.unsubscribe();
      window.clearTimeout(this.temporizadorBusqueda);
    });
  }

  ngOnInit(): void {
    this.cargarPersonajes();
  }

  cargarPersonajes(): void {
    this.suscripcion?.unsubscribe();
    this.cargando.set(true);
    this.error.set('');
    this.suscripcion = this.servicio.obtenerPersonajes().subscribe({
      next: (personajes) => {
        this.catalogo.set(personajes);
        this.pagina.update((p) => Math.min(p, this.totalPaginas()));
        this.cargando.set(false);
      },
      error: (err: unknown) => {
        this.error.set(err instanceof ErrorApi ? err.message : 'No se pudieron cargar los personajes.');
        this.cargando.set(false);
      },
    });
  }

  // ---------- Búsqueda ----------
  /** Quita caracteres de control y símbolos de marcado, colapsa espacios y limita la longitud. */
  private sanitizar(valor: unknown): string {
    return String(valor ?? '')
      .replace(/[\u0000-\u001F\u007F<>{}[\]\\]/g, '')
      .replace(/\s+/g, ' ')
      .slice(0, MAX_BUSQUEDA);
  }

  alEscribir(evento: Event): void {
    const input = evento.target as HTMLInputElement;
    const limpio = this.sanitizar(input.value);
    this.avisoBusqueda.set(/[\u0000-\u001F\u007F<>{}[\]\\]/.test(input.value) ? 'Se ignoraron caracteres no válidos.' : '');
    if (limpio !== input.value) input.value = limpio;
    this.textoBusqueda.set(limpio);
    // Debounce: aplica la búsqueda 300 ms después de dejar de escribir.
    window.clearTimeout(this.temporizadorBusqueda);
    this.temporizadorBusqueda = window.setTimeout(() => this.buscar(), 300);
  }

  buscar(): void {
    window.clearTimeout(this.temporizadorBusqueda);
    const termino = this.sanitizar(this.textoBusqueda()).trim();
    if (termino === this.termino()) return;
    this.termino.set(termino);
    this.pagina.set(1);
  }

  limpiarBusqueda(): void {
    this.textoBusqueda.set('');
    this.avisoBusqueda.set('');
    this.buscar();
  }

  limpiarFiltros(): void {
    this.filtroRaza.set('Todas');
    this.limpiarBusqueda();
    this.pagina.set(1);
  }

  cambiarRaza(raza: string): void {
    if (!this.razas().includes(raza) || raza === this.filtroRaza()) return;
    this.filtroRaza.set(raza);
    this.pagina.set(1);
  }

  // ---------- Paginación ----------
  irPagina(direccion: number): void {
    this.irAPagina(this.pagina() + direccion);
  }

  irAPagina(numero: number): void {
    if (!Number.isInteger(numero) || numero < 1 || numero > this.totalPaginas() || numero === this.pagina()) return;
    this.pagina.set(numero);
    const reducido = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
    this.catalogoRef()?.nativeElement.scrollIntoView?.({ behavior: reducido ? 'auto' : 'smooth', block: 'start' });
  }

  mostrarImagenes(): void {
    this.imagenesVisibles.update((v) => !v);
  }

  // ---------- Detalle ----------
  abrirDetalle(personaje: Personaje): void {
    this.seleccionado.set(personaje);
  }

  cerrarDetalle(): void {
    this.seleccionado.set(null);
  }
}
