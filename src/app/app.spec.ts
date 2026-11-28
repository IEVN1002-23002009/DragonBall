import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { ServiceWorkerModule } from '@angular/service-worker';
import { App } from './app';
import { DECLARACIONES } from './app-module';

describe('App', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ServiceWorkerModule.register('', { enabled: false })],
      declarations: DECLARACIONES,
      providers: [provideHttpClient(), provideHttpClientTesting()],
    }).compileComponents();
  });

  it('crea la app', () => {
    const fixture = TestBed.createComponent(App);
    expect(fixture.componentInstance).toBeTruthy();
  });

  it('muestra el título principal', async () => {
    const fixture = TestBed.createComponent(App);
    await fixture.whenStable();
    const compiled = fixture.nativeElement as HTMLElement;
    expect(compiled.querySelector('h1')?.textContent).toContain('Personajes');
  });

  it('filtra por nombre y raza en memoria', async () => {
    const fixture = TestBed.createComponent(App);
    fixture.detectChanges();
    const http = TestBed.inject(HttpTestingController);
    const base = { ki: '1', maxKi: '1', gender: 'Male', description: '', image: '', affiliation: '' };
    http.expectOne((r) => r.url.includes('/api/characters')).flush({
      items: [
        { ...base, id: 1, name: 'Goku', race: 'Saiyan' },
        { ...base, id: 2, name: 'Krillin', race: 'Human' },
      ],
      meta: { totalPages: 1, currentPage: 1, totalItems: 2 },
    });
    const app = fixture.componentInstance;
    app.cambiarRaza('Human');
    expect(app.filtrados().map((p) => p.name)).toEqual(['Krillin']);
    app.textoBusqueda.set('gok');
    app.cambiarRaza('Todas');
    app.buscar();
    expect(app.filtrados().map((p) => p.name)).toEqual(['Goku']);
  });
});
