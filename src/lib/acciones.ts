/** Acciones rápidas del botón central «Registrar», según lo que puede hacer cada rol. */
import type { Accion } from './roles';

export type AccionRapida = { icono: string; texto: string; detalle: string; ruta: string; permiso: Accion; variante?: 'acento' | 'oscuro' | 'exito' | 'peligro' };

export const ACCIONES_RAPIDAS: AccionRapida[] = [
  { icono: 'scale', texto: 'Pesar', detalle: 'Uno o todo el lote, con ganancia diaria', ruta: '/pesaje', permiso: 'registrarCampo' },
  { icono: 'shield-checkmark', texto: 'Vacunar o tratar', detalle: 'Sanidad con aviso del refuerzo', ruta: '/sanidad', permiso: 'registrarCampo' },
  { icono: 'heart', texto: 'Servicio o parto', detalle: 'Fecha probable y nacimiento de la cría', ruta: '/partos', permiso: 'registrarCampo', variante: 'acento' },
  { icono: 'swap-horizontal', texto: 'Mover animales', detalle: 'Cambiar de potrero o de lote', ruta: '/mover', permiso: 'registrarCampo', variante: 'oscuro' },
  { icono: 'calculator', texto: 'Contar en el campo', detalle: 'Conteo por categoría con diferencias', ruta: '/conteo', permiso: 'registrarCampo', variante: 'oscuro' },
  { icono: 'add-circle', texto: 'Alta de animal', detalle: 'Caravana o marca nueva', ruta: '/animal-form', permiso: 'gestionarAnimales', variante: 'exito' },
  { icono: 'cash', texto: 'Venta', detalle: 'Uno o varios animales', ruta: '/venta', permiso: 'vender', variante: 'exito' },
  { icono: 'receipt', texto: 'Costo', detalle: 'Al lote o a un animal', ruta: '/costo', permiso: 'verDinero', variante: 'acento' },
  { icono: 'remove-circle', texto: 'Muerte', detalle: 'Baja con causa; cancela sus alertas', ruta: '/muerte', permiso: 'registrarCampo', variante: 'peligro' },
];
