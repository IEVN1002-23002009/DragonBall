import { NgModule, isDevMode, provideBrowserGlobalErrorListeners } from '@angular/core';
import { BrowserModule } from '@angular/platform-browser';
import { provideHttpClient, withFetch } from '@angular/common/http';
import { ServiceWorkerModule } from '@angular/service-worker';
import { AppRoutingModule } from './app-routing-module';
import { App } from './app';
import { AvisoPwa } from './components/aviso-pwa/aviso-pwa';
import { FiltrosRaza } from './components/filtros-raza/filtros-raza';
import { ModalPersonaje } from './components/modal-personaje/modal-personaje';
import { TarjetaPersonaje } from './components/tarjeta-personaje/tarjeta-personaje';
import { EtiquetaPipe } from './utils/etiqueta.pipe';

/** Declaraciones compartidas con las pruebas unitarias. */
export const DECLARACIONES = [
  App,
  AvisoPwa,
  FiltrosRaza,
  ModalPersonaje,
  TarjetaPersonaje,
  EtiquetaPipe,
];

@NgModule({
  declarations: DECLARACIONES,
  imports: [
    BrowserModule,
    AppRoutingModule,
    // Service worker solo en producción (ng build). Se registra cuando la app
    // queda estable o, como máximo, a los 30 s.
    ServiceWorkerModule.register('ngsw-worker.js', {
      enabled: !isDevMode(),
      registrationStrategy: 'registerWhenStable:30000',
    }),
  ],
  providers: [provideBrowserGlobalErrorListeners(), provideHttpClient(withFetch())],
  bootstrap: [App],
})
export class AppModule {}
