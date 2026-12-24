import { Ionicons } from '@expo/vector-icons';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useMemo, useState } from 'react';
import { RefreshControl, View } from 'react-native';

import { Aparece, Aviso, BotonRedondo, Buscador, Chips, EncabezadoApp, EsqueletoLista, Hoja, Pantalla, Pulsa, Rejilla, Separador, TituloSeccion, useDialogos, VerMas } from '../../src/components/ui';
import { eventosHistorial } from '../../src/db/historial';
import { obtenerAnimal } from '../../src/db/animales';
import { useDatos } from '../../src/hooks/useDatos';
import { useTanda } from '../../src/hooks/useTanda';
import { compartirTexto } from '../../src/lib/compartir';
import { hoyISO, sumarDias } from '../../src/lib/fechas';
import { formatearMontoCorto } from '../../src/lib/format';
import { agruparPorFecha, filtrarHistorial, textoHistorial, type EventoHistorial, type FiltroHistorial } from '../../src/lib/historial';
import { volver } from '../../src/lib/navegacion';
import { usePermiso } from '../../src/lib/sesion';
import { vacios } from '../../src/ui/imagenes';
import { colores, espacios } from '../../src/ui/tokens';
import { Text } from '../../src/components/ui/Texto';
import { useTema } from '../../src/ui/tema';

export default function Historial() {
  const db = useSQLiteContext();
  const router = useRouter();
  const dialogos = useDialogos();
  const dinero = usePermiso('verDinero');
  const params = useLocalSearchParams<{ animal?: string }>();
  const animalId = params.animal ? Number(params.animal) : null;
  const [filtro, setFiltro] = useState<FiltroHistorial>('todo');
  const [busqueda, setBusqueda] = useState('');
  const [orden, setOrden] = useState<'reciente' | 'antiguo'>('reciente');
  const [refrescando, setRefrescando] = useState(false);
  const hoy = hoyISO();

  const { datos, error, recargar } = useDatos(
    async () => ({
      eventos: await eventosHistorial(db, animalId, dinero),
      animal: animalId ? await obtenerAnimal(db, animalId) : null,
    }),
    [db, animalId, dinero],
  );

  const lista = useMemo(() => filtrarHistorial(datos?.eventos ?? [], filtro, busqueda, orden), [datos, filtro, busqueda, orden]);
  const { visibles: enPantalla, quedan, verMas } = useTanda(lista, `${filtro}|${busqueda}|${orden}`);
  const grupos = agruparPorFecha(enPantalla, hoy, sumarDias(hoy, -1));
  const cuenta = (f: FiltroHistorial) => filtrarHistorial(datos?.eventos ?? [], f, '').length;
  const titulo = datos?.animal ? `Historial de ${datos.animal.arete}` : 'Historial del rodeo';

  async function compartir() {
    const r = await compartirTexto(textoHistorial(lista, `${titulo} (GanadoCuenta)`), titulo);
    if (r === 'copiado') dialogos.toast('Historial copiado para pegar donde quieras', { tipo: 'info' });
  }

  function ordenar() {
    dialogos.opciones('Ordenar historial', [
      { icono: 'arrow-down', texto: 'Lo más reciente primero', marcada: orden === 'reciente', onPress: () => setOrden('reciente') },
      { icono: 'arrow-up', texto: 'Lo más antiguo primero', marcada: orden === 'antiguo', onPress: () => setOrden('antiguo') },
    ]);
  }

  return (
    <Pantalla
      refreshControl={
        <RefreshControl
          refreshing={refrescando}
          tintColor={colores.secundario}
          colors={[colores.secundario]}
          onRefresh={async () => {
            setRefrescando(true);
            await recargar();
            setRefrescando(false);
          }}
        />
      }
      encabezado={
        <EncabezadoApp
          titulo={titulo}
          subtitulo={datos ? `${datos.eventos.length} ${datos.eventos.length === 1 ? 'registro' : 'registros'} del campo` : 'Cargando…'}
          onAtras={() => volver(router)}
          acciones={
            <>
              <BotonRedondo icono="swap-vertical" etiqueta="Ordenar" onPress={ordenar} />
              <BotonRedondo icono="share-social-outline" etiqueta="Compartir historial" onPress={compartir} />
            </>
          }
        />
      }
    >
      <Aparece>
        <Hoja style={{ gap: espacios.m }}>
          <Buscador valor={busqueda} onCambiar={setBusqueda} placeholder={animalId ? 'Buscar producto, potrero o detalle' : 'Buscar caravana, producto o detalle'} />
          <Chips<FiltroHistorial>
            etiqueta="Tipo de registro"
            valor={filtro}
            onCambiar={setFiltro}
            opciones={[
              { valor: 'todo', texto: `Todo · ${cuenta('todo')}`, icono: 'albums' },
              { valor: 'pesaje', texto: `Pesajes · ${cuenta('pesaje')}`, icono: 'scale' },
              { valor: 'sanidad', texto: `Sanidad · ${cuenta('sanidad')}`, icono: 'shield-checkmark' },
              { valor: 'reproduccion', texto: `Partos y servicios · ${cuenta('reproduccion')}`, icono: 'heart' },
              { valor: 'movimiento', texto: `Movimientos · ${cuenta('movimiento')}`, icono: 'swap-horizontal' },
              { valor: 'nacimiento', texto: `Altas · ${cuenta('nacimiento')}`, icono: 'add-circle' },
              { valor: 'venta', texto: `Ventas · ${cuenta('venta')}`, icono: 'cash' },
              { valor: 'muerte', texto: `Muertes · ${cuenta('muerte')}`, icono: 'remove-circle' },
            ]}
          />
        </Hoja>
      </Aparece>

      {error ? (
        <Aviso imagen={vacios.error} titulo="No se pudo cargar" mensaje="Inténtalo de nuevo." accion="Reintentar" iconoAccion="refresh" onAccion={recargar} />
      ) : !datos ? (
        <EsqueletoLista filas={6} />
      ) : datos.eventos.length === 0 ? (
        <Aviso imagen={vacios.historial} titulo="Sin registros" mensaje="Los pesajes, las vacunas, los partos, los movimientos y las ventas aparecen aquí, ordenados por fecha." />
      ) : lista.length === 0 ? (
        <Aviso
          imagen={vacios.busqueda}
          titulo="Sin resultados"
          mensaje="Ningún registro coincide con la búsqueda o el filtro."
          accion="Quitar filtros"
          iconoAccion="close-circle-outline"
          onAccion={() => {
            setBusqueda('');
            setFiltro('todo');
          }}
        />
      ) : (
        <Rejilla maximo={2}>
          {grupos.map((g, gi) => (
            <View key={g.fecha} style={{ gap: espacios.s }}>
              <Aparece indice={gi + 1}>
                <TituloSeccion titulo={g.titulo} subtitulo={`${g.items.length} ${g.items.length === 1 ? 'registro' : 'registros'}`} />
              </Aparece>
              <Aparece indice={gi + 2}>
                <Hoja relleno={espacios.m}>
                  {g.items.map((e, i) => (
                    <View key={e.id}>
                      {i > 0 ? <Separador /> : null}
                      <FilaEvento e={e} conAnimal={!animalId} onPress={() => router.push({ pathname: '/animal/[id]', params: { id: e.animalId } })} />
                    </View>
                  ))}
                </Hoja>
              </Aparece>
            </View>
          ))}
        </Rejilla>
      )}
      {datos && lista.length > 0 ? <VerMas quedan={quedan} onPress={verMas} cosa="registros" /> : null}
    </Pantalla>
  );
}

const ICONO: Record<EventoHistorial['tipo'], { icono: keyof typeof Ionicons.glyphMap; fondo: string }> = {
  pesaje: { icono: 'scale', fondo: colores.secundario },
  sanidad: { icono: 'shield-checkmark', fondo: colores.primario },
  reproduccion: { icono: 'heart', fondo: colores.acento },
  movimiento: { icono: 'swap-horizontal', fondo: colores.oscuro },
  nacimiento: { icono: 'add-circle', fondo: colores.exito },
  venta: { icono: 'cash', fondo: colores.exito },
  muerte: { icono: 'remove-circle', fondo: colores.peligro },
  otro: { icono: 'document-text', fondo: colores.gris },
};

function FilaEvento({ e, conAnimal, onPress }: { e: EventoHistorial; conAnimal: boolean; onPress: () => void }) {
  const { c } = useTema();
  const i = ICONO[e.tipo];
  return (
    <Pulsa onPress={onPress} accessibilityLabel={`${e.titulo}, ${e.arete}, ${e.detalle}`} className="py-[8px]">
      <View className="flex-row items-center gap-[12px]">
        <View className="w-[46px] h-[46px] rounded-[23px] items-center justify-center" style={{ backgroundColor: i.fondo }}>
          <Ionicons name={i.icono} size={22} color={colores.blanco} />
        </View>
        <View style={{ flex: 1, minWidth: 0 }}>
          <Text className="text-[15px] font-extrabold text-tinta dark:text-noche-tinta" numberOfLines={1}>
            {e.titulo}
          </Text>
          <Text className="text-[13px] text-gris dark:text-noche-gris mt-[2px]" numberOfLines={1}>
            {[conAnimal ? e.arete : null, e.detalle].filter(Boolean).join(' · ')}
          </Text>
        </View>
        {e.monto ? <Text className="text-[14px] font-extrabold text-exito-oscuro dark:text-noche-exito-texto">{formatearMontoCorto(e.monto)}</Text> : <Ionicons name="chevron-forward" size={18} color={c.gris} />}
      </View>
    </Pulsa>
  );
}
