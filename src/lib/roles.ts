/** Roles de las cuentas locales y qué puede hacer cada uno en la estancia. */
export type Rol = 'dueno' | 'capataz' | 'peon';

export type Accion =
  | 'gestionarAnimales'
  | 'registrarCampo'
  | 'gestionarPotreros'
  | 'verDinero'
  | 'vender'
  | 'alertas'
  | 'gestionarEquipo'
  | 'datosEstancia'
  | 'respaldo'
  | 'borrar';

const PERMISOS: Record<Rol, readonly Accion[]> = {
  dueno: ['gestionarAnimales', 'registrarCampo', 'gestionarPotreros', 'verDinero', 'vender', 'alertas', 'gestionarEquipo', 'datosEstancia', 'respaldo', 'borrar'],
  // El capataz maneja el rodeo y los potreros; la plata (costos, ventas y margen) es del dueño.
  capataz: ['gestionarAnimales', 'registrarCampo', 'gestionarPotreros', 'alertas'],
  // El peón carga lo que hace en el campo: pesajes, vacunas, conteos, movimientos, partos y muertes.
  peon: ['registrarCampo', 'alertas'],
};

export function puede(rol: Rol, accion: Accion): boolean {
  return PERMISOS[rol].includes(accion);
}

export function etiquetaRol(rol: Rol): string {
  return rol === 'dueno' ? 'Dueño/a de la estancia' : rol === 'capataz' ? 'Capataz' : 'Peón de campo';
}

/** Quién responde los reclamos y ve los de todo el equipo: el dueño de la estancia. */
export function esPersonal(rol: Rol): boolean {
  return rol === 'dueno';
}
