// Genera el ícono maskable (192/512) y el apple-touch-icon (180) sin dependencias externas.
// Uso: node scripts/generar-iconos.mjs
// Dibujo original: esfera de energía con estrella sobre cielo azul y aura de ki.
// Todo el contenido importante queda dentro de la "zona segura" (radio 40 %) para iconos maskable.
import { writeFileSync, mkdirSync } from 'node:fs';
import { deflateSync } from 'node:zlib';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const raiz = resolve(dirname(fileURLToPath(import.meta.url)), '..');

// ---------- PNG ----------
const tablaCrc = new Uint32Array(256).map((_, n) => {
  let c = n;
  for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
  return c >>> 0;
});
const crc32 = (buf) => {
  let c = 0xffffffff;
  for (const b of buf) c = tablaCrc[(c ^ b) & 0xff] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
};
const bloque = (tipo, datos) => {
  const largo = Buffer.alloc(4);
  largo.writeUInt32BE(datos.length);
  const cuerpo = Buffer.concat([Buffer.from(tipo, 'ascii'), datos]);
  const crc = Buffer.alloc(4);
  crc.writeUInt32BE(crc32(cuerpo));
  return Buffer.concat([largo, cuerpo, crc]);
};
const codificarPng = (ancho, alto, rgba) => {
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(ancho, 0);
  ihdr.writeUInt32BE(alto, 4);
  ihdr[8] = 8; // profundidad
  ihdr[9] = 6; // RGBA
  const filas = Buffer.alloc((ancho * 4 + 1) * alto);
  for (let y = 0; y < alto; y++) {
    filas[y * (ancho * 4 + 1)] = 0; // filtro "none"
    rgba.copy(filas, y * (ancho * 4 + 1) + 1, y * ancho * 4, (y + 1) * ancho * 4);
  }
  return Buffer.concat([
    Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]),
    bloque('IHDR', ihdr),
    bloque('IDAT', deflateSync(filas, { level: 9 })),
    bloque('IEND', Buffer.alloc(0)),
  ]);
};

// ---------- Dibujo ----------
const hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const mezclar = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
const limitar = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const sobre = (base, color, alfa) => mezclar(base, color, limitar(alfa));

const C = {
  cieloCentro: hex('#1d3f94'), cieloBorde: hex('#070d1f'), rayo: hex('#2a56c4'),
  luz: hex('#fff6c8'), oro: hex('#ffc935'), naranja: hex('#e2620d'), borde: hex('#9c3d06'),
  estrella: hex('#d4202a'), ki: hex('#5ef2ff'), blanco: [255, 255, 255],
};

// Estrella de 5 puntas: prueba punto-en-polígono.
const estrella = (cx, cy, rExt, rInt) => {
  const pts = [];
  for (let i = 0; i < 10; i++) {
    const r = i % 2 ? rInt : rExt;
    const a = -Math.PI / 2 + (i * Math.PI) / 5;
    pts.push([cx + r * Math.cos(a), cy + r * Math.sin(a)]);
  }
  return (x, y) => {
    let dentro = false;
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const [xi, yi] = pts[i], [xj, yj] = pts[j];
      if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) dentro = !dentro;
    }
    return dentro;
  };
};
const enEstrella = estrella(0.5, 0.52, 0.12, 0.05);

const R = 0.29; // radio de la esfera (zona segura = 0.40)
const color = (x, y) => {
  const dx = x - 0.5, dy = y - 0.5;
  const d = Math.hypot(dx, dy);
  // Fondo: degradado radial + rayos tipo "explosión de energía".
  let c = mezclar(C.cieloCentro, C.cieloBorde, limitar(d / 0.72));
  const ang = Math.atan2(dy, dx);
  if (Math.sin(ang * 12) > 0.55) c = sobre(c, C.rayo, 0.35 * (1 - limitar(d / 0.75)));
  // Aura de ki.
  if (d > R && d < R + 0.1) c = sobre(c, C.ki, Math.pow(1 - (d - R) / 0.1, 2) * 0.85);
  if (d <= R) {
    // Esfera con brillo desplazado.
    const dl = Math.hypot(x - 0.42, y - 0.4) / (R * 1.55);
    c = dl < 0.35 ? mezclar(C.luz, C.oro, dl / 0.35) : mezclar(C.oro, C.naranja, limitar((dl - 0.35) / 0.65));
    if (d > R - 0.012) c = sobre(c, C.borde, 0.8);
    if (enEstrella(x, y)) c = C.estrella;
    // Reflejo.
    const ex = (x - 0.4) / 0.09, ey = (y - 0.34) / 0.045;
    if (ex * ex + ey * ey < 1) c = sobre(c, C.blanco, 0.55);
  }
  return c;
};

const dibujar = (tam) => {
  const px = Buffer.alloc(tam * tam * 4);
  const ss = 3; // supermuestreo 3x3 para bordes suaves
  for (let y = 0; y < tam; y++) {
    for (let x = 0; x < tam; x++) {
      const acc = [0, 0, 0];
      for (let sy = 0; sy < ss; sy++)
        for (let sx = 0; sx < ss; sx++) {
          const c = color((x + (sx + 0.5) / ss) / tam, (y + (sy + 0.5) / ss) / tam);
          acc[0] += c[0]; acc[1] += c[1]; acc[2] += c[2];
        }
      const i = (y * tam + x) * 4;
      px[i] = Math.round(acc[0] / (ss * ss));
      px[i + 1] = Math.round(acc[1] / (ss * ss));
      px[i + 2] = Math.round(acc[2] / (ss * ss));
      px[i + 3] = 255; // opaco (requisito para maskable y apple-touch-icon)
    }
  }
  return codificarPng(tam, tam, px);
};

const salidas = [
  ['public/icons/icon-maskable-192x192.png', 192],
  ['public/icons/icon-maskable-512x512.png', 512],
  ['public/icons/apple-touch-icon.png', 180],
];
for (const [ruta, tam] of salidas) {
  const destino = resolve(raiz, ruta);
  mkdirSync(dirname(destino), { recursive: true });
  writeFileSync(destino, dibujar(tam));
  console.log(`✔ ${ruta} (${tam}x${tam})`);
}
