import { HttpClient, HttpErrorResponse, HttpParams } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable, TimeoutError, catchError, map, retry, throwError, timeout, timer } from 'rxjs';
import { Personaje, RespuestaPersonajes } from '../personajes';

/** Error con un mensaje listo para mostrar al usuario. */
export class ErrorApi extends Error {
  constructor(mensaje: string, readonly causa?: unknown) {
    super(mensaje);
    this.name = 'ErrorApi';
  }
}

class RespuestaInvalida extends Error {}

@Injectable({ providedIn: 'root' })
export class DragonBallService {
  private readonly http = inject(HttpClient);
  private readonly apiUrl = 'https://dragonball-api.com/api/characters';
  private readonly tiempoMaximoMs = 12000;

  /**
   * Obtiene el catálogo completo. La API no ofrece filtros por nombre o raza,
   * así que se pide todo una sola vez y la app filtra y pagina en memoria.
   * El service worker cachea esta respuesta (1 día) para uso offline.
   */
  obtenerPersonajes(): Observable<Personaje[]> {
    const params = new HttpParams().set('page', 1).set('limit', 100);
    return this.http.get<RespuestaPersonajes>(this.apiUrl, { params }).pipe(
      timeout(this.tiempoMaximoMs),
      // Un reintento automático solo para fallos transitorios (red o 5xx).
      retry({
        count: 1,
        delay: (error: unknown) => (this.esReintentable(error) ? timer(800) : throwError(() => error)),
      }),
      map((respuesta) => this.normalizar(respuesta)),
      catchError((error: unknown) => {
        console.error('Error al consultar Dragon Ball API:', error);
        return throwError(() => new ErrorApi(this.mensajeDeError(error), error));
      }),
    );
  }

  private normalizar(respuesta: RespuestaPersonajes | null | undefined): Personaje[] {
    if (!respuesta || !Array.isArray(respuesta.items)) throw new RespuestaInvalida();
    const texto = (v: unknown) => (typeof v === 'string' ? v.trim() : '');
    return respuesta.items
      .filter((p) => p && typeof p.id === 'number' && texto(p.name))
      .map((p) => ({
        id: p.id,
        name: texto(p.name),
        ki: texto(p.ki),
        maxKi: texto(p.maxKi),
        race: texto(p.race),
        gender: texto(p.gender),
        description: texto(p.description),
        image: /^https:\/\//.test(texto(p.image)) ? texto(p.image) : '',
        affiliation: texto(p.affiliation),
      }));
  }

  private esReintentable(error: unknown): boolean {
    if (error instanceof TimeoutError) return false; // ya esperamos 12 s
    return error instanceof HttpErrorResponse && (error.status === 0 || error.status >= 500);
  }

  private mensajeDeError(error: unknown): string {
    if (error instanceof TimeoutError) {
      return 'La API no respondió en 12 segundos. Revisa tu conexión e inténtalo de nuevo.';
    }
    if (error instanceof RespuestaInvalida) {
      return 'La API respondió con un formato inesperado. Inténtalo más tarde.';
    }
    if (error instanceof HttpErrorResponse) {
      if (error.status === 0) {
        return typeof navigator !== 'undefined' && !navigator.onLine
          ? 'Estás sin conexión y todavía no hay personajes guardados en caché. Conéctate una vez para descargarlos.'
          : 'No se pudo contactar a la API. Revisa tu conexión e inténtalo de nuevo.';
      }
      if (error.status === 429) return 'Demasiadas solicitudes a la API. Espera un momento e inténtalo de nuevo.';
      if (error.status >= 500) return 'El servidor de la API tiene problemas en este momento. Inténtalo más tarde.';
      return `La API devolvió un error (${error.status}). Inténtalo de nuevo.`;
    }
    return 'No se pudieron cargar los personajes. Revisa tu conexión e inténtalo de nuevo.';
  }
}
