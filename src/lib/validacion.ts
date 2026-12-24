/** Validación de los formularios (RB-01, RB-02, RB-03): devuelve un error por campo. */
import { diasEntre, fechaValida } from './fechas';
import { telefonoWhatsApp } from './mensajes';

export const FALTA = 'Completa este campo';

export type Errores<T> = Partial<Record<keyof T, string>>;

/** «12,5» o «12.5» → 12.5; vacío → null; texto inválido → NaN. */
export function leerNumero(texto: string): number | null {
  const t = texto.trim().replace(/\s/g, '').replace(',', '.');
  if (!t) return null;
  return /^\d+(\.\d+)?$/.test(t) ? Number(t) : NaN;
}

function texto(valor: string, max: number, obligatorio = true): string | undefined {
  const v = valor.trim();
  if (!v) return obligatorio ? FALTA : undefined;
  if (v.length > max) return `Máximo ${max} caracteres`;
  return undefined;
}

export function fecha(valor: string, hoy: string, { obligatoria = false, futura = false } = {}): string | undefined {
  const v = valor.trim();
  if (!v) return obligatoria ? FALTA : undefined;
  if (!fechaValida(v)) return 'Usa una fecha como 2026-03-15';
  if (!futura && diasEntre(hoy, v) > 0) return 'No puede ser una fecha futura';
  return undefined;
}

/** Monto en Bs (RB-02): número mayor o igual a cero; `positivo` exige mayor que cero. */
export function monto(valor: string, { obligatorio = true, positivo = true } = {}): string | undefined {
  const n = leerNumero(valor);
  if (n === null) return obligatorio ? FALTA : undefined;
  if (Number.isNaN(n)) return 'Escribe un monto como 1250 o 1250,50';
  if (positivo && n <= 0) return 'Debe ser mayor que cero';
  if (n > 10_000_000) return 'El monto es demasiado grande';
  return undefined;
}

export type FormAnimal = { arete: string; nombre: string; sexo: string; raza: string; color: string; nacimiento: string; notas: string };

export function validarAnimal(f: FormAnimal, hoy: string): Errores<FormAnimal> {
  const e: Errores<FormAnimal> = {};
  const a = texto(f.arete, 20);
  if (a) e.arete = a;
  else if (!/^[\p{L}\d][\p{L}\d .\-/]*$/u.test(f.arete.trim())) e.arete = 'Usa letras, números, espacio, guion o barra';
  if (f.sexo !== 'M' && f.sexo !== 'H') e.sexo = 'Elige macho o hembra';
  for (const k of ['nombre', 'raza', 'color'] as const) {
    const t = texto(f[k], 40, false);
    if (t) e[k] = t;
  }
  const n = fecha(f.nacimiento, hoy);
  if (n) e.nacimiento = n;
  else if (f.nacimiento.trim() && diasEntre(f.nacimiento.trim(), hoy) > 365 * 25) e.nacimiento = 'Revisa el año: más de 25 años';
  const t = texto(f.notas, 300, false);
  if (t) e.notas = t;
  return e;
}

/** Peso en kg de un bovino: de 15 a 1500. */
export function peso(valor: string, obligatorio = true): string | undefined {
  const n = leerNumero(valor);
  if (n === null) return obligatorio ? FALTA : undefined;
  if (Number.isNaN(n)) return 'Escribe el peso como 320 o 320,5';
  if (n < 15 || n > 1500) return 'Entre 15 y 1500 kg';
  return undefined;
}

export type FormSanidad = { tipo: string; producto: string; dosis: string; fecha: string; proxima: string; costo: string };

export function validarSanidad(f: FormSanidad, hoy: string): Errores<FormSanidad> {
  const e: Errores<FormSanidad> = {};
  if (!f.tipo) e.tipo = 'Elige el tipo';
  const p = texto(f.producto, 60);
  if (p) e.producto = p;
  const d = texto(f.dosis, 30, false);
  if (d) e.dosis = d;
  const fe = fecha(f.fecha, hoy, { obligatoria: true });
  if (fe) e.fecha = fe;
  const pr = fecha(f.proxima, hoy, { futura: true });
  if (pr) e.proxima = pr;
  else if (f.proxima.trim() && !fe && diasEntre(f.fecha.trim(), f.proxima.trim()) <= 0) e.proxima = 'Debe ser después de la aplicación';
  const c = monto(f.costo, { obligatorio: false, positivo: false });
  if (c) e.costo = c;
  return e;
}

export type FormCosto = { categoria: string; concepto: string; fecha: string; monto: string };

export function validarCosto(f: FormCosto, hoy: string): Errores<FormCosto> {
  const e: Errores<FormCosto> = {};
  if (!f.categoria) e.categoria = 'Elige la categoría';
  const c = texto(f.concepto, 80, false);
  if (c) e.concepto = c;
  const fe = fecha(f.fecha, hoy, { obligatoria: true });
  if (fe) e.fecha = fe;
  const m = monto(f.monto);
  if (m) e.monto = m;
  return e;
}

export type FormVenta = { fecha: string; comprador: string; monto: string; peso: string };

export function validarVenta(f: FormVenta, hoy: string): Errores<FormVenta> {
  const e: Errores<FormVenta> = {};
  const fe = fecha(f.fecha, hoy, { obligatoria: true });
  if (fe) e.fecha = fe;
  const c = texto(f.comprador, 60);
  if (c) e.comprador = c;
  const m = monto(f.monto);
  if (m) e.monto = m;
  const p = f.peso.trim() ? peso(f.peso) : undefined;
  if (p) e.peso = p;
  return e;
}

export type FormNombre = { nombre: string; detalle: string };

/** Lote o potrero: nombre obligatorio de hasta 40 letras y una nota opcional. */
export function validarNombreYDetalle(f: FormNombre): Errores<FormNombre> {
  const e: Errores<FormNombre> = {};
  const n = texto(f.nombre, 40);
  if (n) e.nombre = n;
  const d = texto(f.detalle, 200, false);
  if (d) e.detalle = d;
  return e;
}

/** Superficie del potrero en hectáreas (opcional, mayor que cero). */
export function hectareas(valor: string): string | undefined {
  const n = leerNumero(valor);
  if (n === null) return undefined;
  if (Number.isNaN(n) || n <= 0) return 'Escribe las hectáreas como 25 o 12,5';
  if (n > 100_000) return 'Revisa la superficie';
  return undefined;
}

export type FormEstancia = { nombre: string; telefono: string; ubicacion: string };

export function validarEstancia(f: FormEstancia): Errores<FormEstancia> {
  const e: Errores<FormEstancia> = {};
  const n = texto(f.nombre, 60);
  if (n) e.nombre = n;
  if (f.telefono.trim() && !telefonoWhatsApp(f.telefono)) e.telefono = 'Escribe 8 dígitos (o el número con código de país)';
  const u = texto(f.ubicacion, 120, false);
  if (u) e.ubicacion = u;
  return e;
}

export type FormAlerta = { titulo: string; fecha: string; detalle: string };

export function validarAlerta(f: FormAlerta, hoy: string): Errores<FormAlerta> {
  const e: Errores<FormAlerta> = {};
  const t = texto(f.titulo, 60);
  if (t) e.titulo = t;
  const fe = fecha(f.fecha, hoy, { obligatoria: true, futura: true });
  if (fe) e.fecha = fe;
  const d = texto(f.detalle, 200, false);
  if (d) e.detalle = d;
  return e;
}
