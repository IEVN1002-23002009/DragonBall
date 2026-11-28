export interface Personaje {
  id: number;
  name: string;
  ki: string;
  maxKi: string;
  race: string;
  gender: string;
  description: string;
  image: string;
  affiliation: string;
}

export interface RespuestaPersonajes {
  items: Personaje[];
  meta: { totalPages: number; currentPage: number; totalItems: number };
}
