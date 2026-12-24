import type { Categoria, Estado, Sexo, TipoIdentificacion } from '../lib/ganado';

/** Animal tal como lo muestran las listas y la ficha (con nombres de lote y potrero y su último peso). */
export interface Animal {
  id: number;
  arete: string;
  ident_tipo: TipoIdentificacion;
  nombre: string | null;
  sexo: Sexo;
  raza: string | null;
  color: string | null;
  nacimiento: string | null;
  estado: Estado;
  castrado: number;
  lote_id: number | null;
  lote: string | null;
  potrero_id: number | null;
  potrero: string | null;
  madre_id: number | null;
  madre: string | null;
  origen: 'propio' | 'nacido' | 'comprado';
  notas: string | null;
  alta: string | null;
  baja: string | null;
  partos: number;
  ultimo_peso: number | null;
  ultimo_pesaje: string | null;
  /** Calculada al leer (no se guarda): ver categoria() en src/lib/ganado.ts. */
  categoria: Categoria;
}

export interface Lote {
  id: number;
  nombre: string;
  descripcion: string | null;
  creado: string;
  cerrado: number;
  animales: number;
  activos: number;
}

export interface Potrero {
  id: number;
  nombre: string;
  hectareas: number | null;
  pasto: string | null;
  aguada: number;
  notas: string | null;
  animales: number;
}

export interface FilaPesaje {
  id: number;
  animal_id: number;
  fecha: string;
  peso_kg: number;
  nota: string | null;
}

export interface FilaSanidad {
  id: number;
  animal_id: number;
  tipo: string;
  producto: string | null;
  dosis: string | null;
  fecha: string;
  proxima: string | null;
  costo: number;
  nota: string | null;
}

export interface FilaEvento {
  id: number;
  animal_id: number;
  tipo: string;
  fecha: string;
  nota: string | null;
  desde: string | null;
  hacia: string | null;
  causa: string | null;
}

export interface Servicio {
  id: number;
  animal_id: number;
  arete: string;
  nombre: string | null;
  servicio: string;
  metodo: 'natural' | 'inseminacion';
  toro: string | null;
  probable: string;
  parto: string | null;
  resultado: 'pendiente' | 'parida' | 'vacia' | 'aborto';
  cria_id: number | null;
  nota: string | null;
}

export interface Costo {
  id: number;
  lote_id: number | null;
  animal_id: number | null;
  arete: string | null;
  fecha: string;
  categoria: string;
  concepto: string | null;
  monto: number;
}

export interface Venta {
  id: number;
  animal_id: number;
  arete: string;
  fecha: string;
  comprador: string | null;
  monto: number;
  peso_kg: number | null;
}

export interface Alerta {
  id: number;
  animal_id: number | null;
  arete: string | null;
  tipo: 'vacuna' | 'parto' | 'pesaje' | 'manual';
  fecha: string;
  titulo: string;
  detalle: string | null;
  estado: 'pendiente' | 'hecha' | 'cancelada';
  origen: string | null;
  origen_id: number | null;
  aviso_id: string | null;
}
