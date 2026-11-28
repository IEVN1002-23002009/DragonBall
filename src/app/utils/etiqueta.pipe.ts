import { Pipe, PipeTransform } from '@angular/core';

type Categoria = 'raza' | 'genero' | 'afiliacion';

/** Traducciones de los valores en inglés que devuelve la API. Si no hay traducción, se muestra el original. */
const DICCIONARIO: Record<Categoria, Record<string, string>> = {
  raza: {
    Todas: 'Todas',
    Saiyan: 'Saiyajin',
    Human: 'Humano',
    Namekian: 'Namekiano',
    'Frieza Race': 'Raza de Freezer',
    Android: 'Androide',
    Majin: 'Majin',
    God: 'Dios',
    Angel: 'Ángel',
    Evil: 'Maligno',
    'Jiren Race': 'Raza de Jiren',
    Unknown: 'Desconocida',
  },
  genero: { Male: 'Masculino', Female: 'Femenino', Unknown: 'Desconocido', Other: 'Otro' },
  afiliacion: {
    'Z Fighter': 'Guerrero Z',
    'Red Ribbon Army': 'Ejército Red Ribbon',
    'Army of Frieza': 'Ejército de Freezer',
    Freelancer: 'Independiente',
    Villain: 'Villano',
    'Pride Troopers': 'Tropas del Orgullo',
    'Assistant of Beerus': 'Asistente de Bills',
    'Assistant of Vermoud': 'Asistente de Vermoud',
    Other: 'Otra',
  },
};

const VACIO: Record<Categoria, string> = { raza: 'Desconocida', genero: 'Desconocido', afiliacion: 'Sin afiliación' };

export function traducir(valor: string | null | undefined, categoria: Categoria): string {
  const limpio = typeof valor === 'string' ? valor.trim() : '';
  if (!limpio) return VACIO[categoria];
  return DICCIONARIO[categoria][limpio] ?? limpio;
}

@Pipe({ name: 'etiqueta', standalone: false })
export class EtiquetaPipe implements PipeTransform {
  transform(valor: string | null | undefined, categoria: Categoria = 'raza'): string {
    return traducir(valor, categoria);
  }
}
