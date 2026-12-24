import type { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { View } from 'react-native';

import { Aparece, Avatar, BotonContorno, EncabezadoApp, Hoja, OpcionHoja, Pantalla, Separador, TituloSeccion, useDialogos } from '../../../src/components/ui';
import { Text } from '../../../src/components/ui/Texto';
import { datosEstancia } from '../../../src/db/ajustes';
import { useDatos } from '../../../src/hooks/useDatos';
import { useFotoPerfil } from '../../../src/hooks/useFotoPerfil';
import { etiquetaRol, puede, type Accion } from '../../../src/lib/roles';
import { cerrarSesion, useSesion } from '../../../src/lib/sesion';
import { espacios } from '../../../src/ui/tokens';

type Opcion = { icono: keyof typeof Ionicons.glyphMap; texto: string; detalle: string; ruta: string; permiso?: Accion; variante?: 'acento' | 'oscuro' };

const CUENTA: Opcion[] = [
  { icono: 'person-circle', texto: 'Mi perfil', detalle: 'Foto, nombre y seguridad', ruta: '/perfil' },
  { icono: 'options', texto: 'Preferencias', detalle: 'Tema claro u oscuro, tamaño del texto y avisos', ruta: '/preferencias' },
  { icono: 'key', texto: 'Cambiar contraseña', detalle: 'Pide la actual por seguridad', ruta: '/cambiar-clave' },
  { icono: 'people', texto: 'Equipo y accesos', detalle: 'Capataz y peones que entran a la estancia', ruta: '/equipo', permiso: 'gestionarEquipo' },
];

const ESTANCIA: Opcion[] = [
  { icono: 'business', texto: 'Datos de la estancia', detalle: 'Nombre, teléfono, ubicación y avisos', ruta: '/estancia', permiso: 'datosEstancia' },
  { icono: 'albums', texto: 'Lotes y margen', detalle: 'Costos, ventas y margen por lote con CSV', ruta: '/lotes', permiso: 'verDinero' },
  { icono: 'cash', texto: 'Ventas', detalle: 'Animales vendidos y a quién', ruta: '/ventas', permiso: 'verDinero' },
  { icono: 'notifications', texto: 'Alertas', detalle: 'Vacunas, partos y recordatorios', ruta: '/alertas' },
  { icono: 'calendar', texto: 'Calendario de partos', detalle: 'Servicios, fecha probable y crías', ruta: '/partos' },
  { icono: 'calculator', texto: 'Conteos', detalle: 'Conteos por categoría y diferencias', ruta: '/conteos' },
  { icono: 'cloud-download', texto: 'Respaldo y restauración', detalle: 'Guardar toda la estancia en un archivo o recuperarla', ruta: '/respaldo', permiso: 'respaldo' },
];

const MAS: Opcion[] = [
  { icono: 'notifications-circle', texto: 'Avisos', detalle: 'Alertas y respuestas dentro de la app', ruta: '/notificaciones' },
  { icono: 'bar-chart', texto: 'Estadísticas', detalle: 'Existencias, nacimientos, ventas y pesos con gráficos', ruta: '/estadisticas' },
  { icono: 'time', texto: 'Historial', detalle: 'Todo lo que pasó en el rodeo, con filtros', ruta: '/historial' },
  { icono: 'star', texto: 'Favoritos', detalle: 'Animales marcados con estrella', ruta: '/favoritos', variante: 'acento' },
  { icono: 'help-buoy', texto: 'Ayuda y reclamos', detalle: 'Preguntas frecuentes, contacto y seguimiento', ruta: '/ayuda' },
  { icono: 'information-circle', texto: 'Acerca de GanadoCuenta', detalle: 'Versión, términos y privacidad', ruta: '/acerca', variante: 'oscuro' },
];

export default function Ajustes() {
  const db = useSQLiteContext();
  const router = useRouter();
  const dialogos = useDialogos();
  const sesion = useSesion();
  const { datos } = useDatos(() => datosEstancia(db), [db]);
  const foto = useFotoPerfil();
  const rol = sesion?.rol ?? 'peon';

  async function salir() {
    const ok = await dialogos.confirmar({ titulo: '¿Cerrar sesión?', mensaje: 'Los datos quedan guardados en este teléfono.', icono: 'log-out-outline', textoAceptar: 'Cerrar sesión' });
    if (ok) await cerrarSesion();
  }

  function grupo(lista: Opcion[]) {
    return lista
      .filter((o) => !o.permiso || puede(rol, o.permiso))
      .map((o, i) => (
        <View key={o.ruta}>
          {i > 0 ? <Separador /> : null}
          <OpcionHoja icono={o.icono} texto={o.texto} detalle={o.detalle} variante={o.variante} onPress={() => router.push(o.ruta as never)} />
        </View>
      ));
  }

  return (
    <Pantalla
      conBarraInferior
      encabezado={
        <EncabezadoApp
          izquierda={<Avatar nombre={sesion?.nombre ?? '?'} foto={foto} tamano={52} claro />}
          antetitulo="Ajustes"
          titulo={sesion?.nombre ?? ''}
          subtitulo={sesion ? `@${sesion.usuario} · ${etiquetaRol(sesion.rol)}` : undefined}
        />
      }
    >
      <Aparece>
        <Hoja acento relleno={espacios.xl} style={{ gap: 4 }}>
          <Text className="text-[12px] text-gris dark:text-noche-gris font-extrabold uppercase tracking-[0.5px]">Estancia</Text>
          <Text className="text-[22px] font-black text-tinta dark:text-noche-tinta">{datos?.nombre ?? '…'}</Text>
          <Text className="text-[13.5px] text-gris dark:text-noche-gris">{[datos?.telefono && `Tel. ${datos.telefono}`, datos?.ubicacion].filter(Boolean).join(' · ') || 'Completa los datos de tu estancia'}</Text>
          {sesion && sesion.rol !== 'dueno' ? <Text className="text-[13.5px] text-gris dark:text-noche-gris">Dueño: {sesion.titular}</Text> : null}
        </Hoja>
      </Aparece>

      <Aparece indice={1}>
        <TituloSeccion titulo="Cuenta" icono="person-circle" />
      </Aparece>
      <Aparece indice={2}>
        <Hoja relleno={espacios.m}>{grupo(CUENTA)}</Hoja>
      </Aparece>

      <Aparece indice={3}>
        <TituloSeccion titulo="Estancia" icono="leaf" />
      </Aparece>
      <Aparece indice={4}>
        <Hoja relleno={espacios.m}>{grupo(ESTANCIA)}</Hoja>
      </Aparece>

      <Aparece indice={5}>
        <TituloSeccion titulo="Más" icono="apps" />
      </Aparece>
      <Aparece indice={6}>
        <Hoja relleno={espacios.m}>{grupo(MAS)}</Hoja>
      </Aparece>

      <Aparece indice={7}>
        <View style={{ gap: espacios.s }}>
          <BotonContorno texto="Cerrar sesión" icono="log-out-outline" peligro onPress={salir} />
          <Text className="text-center text-[12px] text-gris dark:text-noche-gris">GanadoCuenta 1.0 · funciona sin señal en el campo</Text>
        </View>
      </Aparece>
    </Pantalla>
  );
}
