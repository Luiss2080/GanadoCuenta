/**
 * Catálogo central de imágenes de la app. Las pantallas importan desde aquí y nunca
 * con `require` sueltos, así cambiar una imagen es tocar una sola línea.
 * Prompts y medidas: docs/IMAGENES-CODEX.md.
 */
import type { Categoria } from '../lib/ganado';

export const marca = {
  icono: require('../../assets/images/marca/app-icon.png'),
};

export const cabeceras = {
  login: require('../../assets/images/cabeceras/cabecera-login.png'),
  proporcionLogin: 1536 / 977,
  pieLogin: require('../../assets/images/cabeceras/pie-login.png'),
  proporcionPie: 1536 / 466,
  inicio: require('../../assets/images/cabeceras/cabecera-inicio.png'),
  proporcionInicio: 1536 / 685,
};

/** Ilustraciones de estado vacío (640×640, fondo transparente). */
export const vacios = {
  animales: require('../../assets/images/vacios/vacio-animales.png'),
  potreros: require('../../assets/images/vacios/vacio-potreros.png'),
  lotes: require('../../assets/images/vacios/vacio-lotes.png'),
  alertas: require('../../assets/images/vacios/vacio-alertas.png'),
  partos: require('../../assets/images/vacios/vacio-partos.png'),
  busqueda: require('../../assets/images/vacios/vacio-busqueda.png'),
  error: require('../../assets/images/vacios/vacio-error.png'),
  notificaciones: require('../../assets/images/vacios/vacio-notificaciones.png'),
  favoritos: require('../../assets/images/vacios/vacio-favoritos.png'),
  ayuda: require('../../assets/images/vacios/vacio-ayuda.png'),
  equipo: require('../../assets/images/vacios/vacio-equipo.png'),
  ventas: require('../../assets/images/vacios/vacio-ventas.png'),
  conteo: require('../../assets/images/vacios/vacio-conteo.png'),
  historial: require('../../assets/images/vacios/vacio-historial.png'),
};

/** Bienvenida guiada (900×600, transparente). */
export const bienvenida = [
  require('../../assets/images/ilustraciones/onboarding-1.png'),
  require('../../assets/images/ilustraciones/onboarding-2.png'),
  require('../../assets/images/ilustraciones/onboarding-3.png'),
] as const;
export const proporcionBienvenida = 900 / 600;

/** Catálogo de categorías de ganado (512×512, transparente). Torito y ternera usan la imagen del grupo. */
const CATEGORIA: Record<Categoria, number> = {
  vaca: require('../../assets/images/categorias/vaca.png'),
  vaquillona: require('../../assets/images/categorias/vaquillona.png'),
  ternera: require('../../assets/images/categorias/ternero.png'),
  ternero: require('../../assets/images/categorias/ternero.png'),
  toro: require('../../assets/images/categorias/toro.png'),
  torito: require('../../assets/images/categorias/toro.png'),
  novillo: require('../../assets/images/categorias/novillo.png'),
};

/** Tipos de aplicación sanitaria (512×512, transparente). */
const SANIDAD: Record<string, number> = {
  vacuna: require('../../assets/images/sanidad/vacuna.png'),
  antiparasitario: require('../../assets/images/sanidad/antiparasitario.png'),
  tratamiento: require('../../assets/images/sanidad/tratamiento.png'),
};

export const imagenCategoria = (c: Categoria): number => CATEGORIA[c] ?? CATEGORIA.vaca;
export const imagenSanidad = (t: string): number => SANIDAD[t] ?? SANIDAD.tratamiento;
