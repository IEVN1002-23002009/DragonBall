# Dragon Ball: personajes

Aplicación web progresiva hecha con Angular para consultar y explorar personajes de Dragon Ball mediante la API REST pública.

## Funciones

- Consulta el catálogo de personajes de Dragon Ball API.
- Busca por nombre y filtra por raza en el navegador.
- Muestra imagen, nombre, raza, género, nivel de poder y descripción.
- Incluye paginación, estados de carga, error y resultados vacíos.
- Se puede instalar como PWA y conserva en caché el shell de la app, las respuestas de la API y las imágenes para uso sin conexión después de una visita en línea.

## Requisitos

- Node.js y npm.
- Navegador moderno.

## Ejecutar en desarrollo

```bash
npm install
npm start
```

Abre `http://localhost:4200/`. El servidor de desarrollo no registra el service worker; usa la compilación de producción para revisar la PWA y el modo sin conexión.

## Compilar y revisar la PWA

```bash
npm run build
npx http-server dist/DragonBall/browser -p 8080
```

Abre `http://localhost:8080/` o sirve `dist/DragonBall/browser` desde un hosting HTTPS. En Edge o Chrome, usa el menú del navegador para instalar la aplicación. Para revisar el uso sin conexión, carga la app y el catálogo mientras hay Internet; después desactiva la conexión y recarga.

## API y caché

La app consulta `https://dragonball-api.com/api/characters`. La API entrega un catálogo paginado y no aplica el filtro `name` utilizado por esta práctica; por eso el proyecto obtiene los registros disponibles y realiza la búsqueda por nombre, el filtro por raza y la paginación localmente.

Angular Service Worker precarga los archivos de la aplicación y usa una estrategia `freshness` para guardar respuestas de la API por un día e imágenes por siete días. Si no hay conexión, puede mostrar los datos previamente consultados que estén en caché. La primera visita sin conexión no puede descargar información nueva.

## Estructura principal

```text
src/app/app.ts                         Lógica de la interfaz
src/app/app.html                       Plantilla de la aplicación
src/app/app.css                        Estilos
src/app/personajes.ts                  Modelos de datos
src/app/services/dragon-ball.service.ts Servicio HTTP de Dragon Ball API
public/manifest.webmanifest             Nombre, colores e iconos de la PWA
ngsw-config.json                       Caché del service worker
documentacion/                          Informe técnico y evidencias
```

## Entregables

- Código fuente Angular: este repositorio.
- PWA: aplicación compilada en `dist/DragonBall/browser`.
- Informe técnico: `documentacion/Manual_Tecnico_DragonBall.pdf`.
- Evidencias: `documentacion/evidencias/`.
