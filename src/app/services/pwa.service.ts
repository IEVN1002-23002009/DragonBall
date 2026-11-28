import { DestroyRef, Injectable, inject, signal } from '@angular/core';

/** Evento no estándar de Chromium que permite mostrar el diálogo de instalación. */
interface BeforeInstallPromptEvent extends Event {
  prompt(): Promise<void>;
  readonly userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
}

/**
 * Estado PWA de la app: si se puede instalar y si hay conexión a Internet.
 * Expone signals para que la interfaz se actualice automáticamente.
 */
@Injectable({ providedIn: 'root' })
export class PwaService {
  private readonly destroyRef = inject(DestroyRef);
  private eventoInstalacion: BeforeInstallPromptEvent | null = null;

  readonly enLinea = signal(typeof navigator === 'undefined' ? true : navigator.onLine);
  readonly puedeInstalar = signal(false);

  constructor() {
    if (typeof window === 'undefined') return;

    // El navegador avisa que la app cumple los requisitos para instalarse.
    this.escuchar('beforeinstallprompt', (evento) => {
      evento.preventDefault(); // usamos nuestro propio botón "Instalar app"
      if (this.estaInstalada()) return;
      this.eventoInstalacion = evento as BeforeInstallPromptEvent;
      this.puedeInstalar.set(true);
    });

    // La app ya se instaló: ocultamos el botón.
    this.escuchar('appinstalled', () => {
      this.eventoInstalacion = null;
      this.puedeInstalar.set(false);
    });

    // Cambios de conectividad.
    this.escuchar('online', () => this.enLinea.set(true));
    this.escuchar('offline', () => this.enLinea.set(false));
  }

  async instalar(): Promise<void> {
    const evento = this.eventoInstalacion;
    if (!evento) return;
    try {
      await evento.prompt();
      await evento.userChoice;
    } catch (error) {
      console.error('No se pudo mostrar el diálogo de instalación:', error);
    } finally {
      // El evento solo puede usarse una vez.
      this.eventoInstalacion = null;
      this.puedeInstalar.set(false);
    }
  }

  /** true si la app ya se está ejecutando instalada (ventana propia). */
  private estaInstalada(): boolean {
    const iosStandalone = (navigator as Navigator & { standalone?: boolean }).standalone === true;
    return (window.matchMedia?.('(display-mode: standalone)').matches ?? false) || iosStandalone;
  }

  private escuchar(tipo: string, manejador: (e: Event) => void): void {
    window.addEventListener(tipo, manejador);
    this.destroyRef.onDestroy(() => window.removeEventListener(tipo, manejador));
  }
}
