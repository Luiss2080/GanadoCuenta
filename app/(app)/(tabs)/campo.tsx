import { useRouter } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useState } from 'react';
import { RefreshControl, View } from 'react-native';

import { FilaPotrero } from '../../../src/components/campo';
import { Aparece, Aviso, BotonRedondo, Cargando, EncabezadoApp, Hoja, OpcionHoja, Pantalla, Rejilla, Separador, TituloSeccion } from '../../../src/components/ui';
import { resumenCampo } from '../../../src/db/campo-resumen';
import { useDatos } from '../../../src/hooks/useDatos';
import { usePermiso } from '../../../src/lib/sesion';
import { vacios } from '../../../src/ui/imagenes';
import { useDisposicion } from '../../../src/ui/responsivo';
import { colores, espacios } from '../../../src/ui/tokens';

/** Pestaña «Campo»: potreros con su carga, lotes y accesos a conteos y movimientos. */
export default function Campo() {
  const db = useSQLiteContext();
  const router = useRouter();
  const gestiona = usePermiso('gestionarPotreros');
  const dinero = usePermiso('verDinero');
  const { tablet } = useDisposicion();
  const [refrescando, setRefrescando] = useState(false);
  const { datos, error, recargar } = useDatos(() => resumenCampo(db), [db]);
  const hectareas = datos?.potreros.reduce((s, p) => s + (p.hectareas ?? 0), 0) ?? 0;

  return (
    <Pantalla
      conBarraInferior
      refreshControl={<RefreshControl refreshing={refrescando} tintColor={colores.secundario} colors={[colores.secundario]} onRefresh={async () => (setRefrescando(true), await recargar(), setRefrescando(false))} />}
      encabezado={
        <EncabezadoApp
          titulo="Campo"
          subtitulo={datos ? `${datos.potreros.length} potreros · ${String(hectareas).replace('.', ',')} ha · ${datos.lotes.length} lotes` : 'Cargando…'}
          acciones={gestiona ? <BotonRedondo icono="add" etiqueta="Nuevo potrero" onPress={() => router.push('/potrero-form')} /> : null}
        />
      }
    >
      {error ? (
        <Aviso imagen={vacios.error} titulo="No se pudo cargar" mensaje="Inténtalo de nuevo." accion="Reintentar" iconoAccion="refresh" onAccion={recargar} />
      ) : !datos ? (
        <Cargando />
      ) : (
        <>
          <Aparece>
            <Hoja relleno={espacios.m}>
              <OpcionHoja icono="calculator" texto="Contar en el campo" detalle="Conteo por categoría y diferencias con lo registrado" onPress={() => router.push('/conteo')} />
              <Separador />
              <OpcionHoja icono="swap-horizontal" texto="Mover animales" detalle="Rotar de potrero o cambiar de lote" variante="oscuro" onPress={() => router.push('/mover')} />
              <Separador />
              <OpcionHoja icono="list" texto="Conteos anteriores" detalle="Historial de conteos con sus diferencias" variante="oscuro" onPress={() => router.push('/conteos')} />
            </Hoja>
          </Aparece>

          <Aparece indice={1}>
            <TituloSeccion titulo="Potreros" subtitulo={datos.sinPotrero ? `${datos.sinPotrero} animales sin potrero asignado` : 'Carga en unidades animales por hectárea'} icono="leaf" accion={gestiona ? 'Agregar' : undefined} onAccion={() => router.push('/potrero-form')} />
          </Aparece>
          {datos.potreros.length === 0 ? (
            <Aparece indice={2}>
              <Aviso imagen={vacios.potreros} titulo="Sin potreros" mensaje="Carga tus potreros con su superficie para ver dónde está cada animal y cuánta carga tiene cada uno." accion={gestiona ? 'Agregar potrero' : undefined} iconoAccion="add-circle-outline" onAccion={() => router.push('/potrero-form')} />
            </Aparece>
          ) : (
            <Rejilla maximo={tablet ? 2 : 1} separacion={espacios.m}>
              {datos.potreros.map((p, i) => (
                <Aparece key={p.id} indice={i + 2}>
                  <Hoja relleno={espacios.s} style={{ paddingHorizontal: espacios.l }}>
                    <FilaPotrero p={p} onPress={() => router.push({ pathname: '/potrero/[id]', params: { id: p.id } })} />
                  </Hoja>
                </Aparece>
              ))}
            </Rejilla>
          )}

          <Aparece indice={3}>
            <TituloSeccion titulo="Lotes" subtitulo="Grupos de manejo (cría, recría, engorde)" icono="albums" accion={gestiona ? 'Agregar' : undefined} onAccion={() => router.push('/lote-form')} />
          </Aparece>
          <Aparece indice={4}>
            {datos.lotes.length === 0 ? (
              <Aviso imagen={vacios.lotes} titulo="Sin lotes" mensaje="Arma lotes para pesar, vacunar y calcular el margen de todo el grupo de una vez." accion={gestiona ? 'Crear lote' : undefined} iconoAccion="add-circle-outline" onAccion={() => router.push('/lote-form')} />
            ) : (
              <Hoja relleno={espacios.m}>
                {datos.lotes.map((l, i) => (
                  <View key={l.id}>
                    {i > 0 ? <Separador /> : null}
                    <OpcionHoja
                      icono="albums"
                      variante={l.cerrado ? 'oscuro' : 'marca'}
                      texto={l.nombre}
                      detalle={`${l.activos} en el campo · ${l.animales} en total${l.cerrado ? ' · cerrado' : ''}`}
                      onPress={() => router.push({ pathname: '/lote/[id]', params: { id: l.id } })}
                    />
                  </View>
                ))}
                {dinero ? (
                  <>
                    <Separador />
                    <OpcionHoja icono="trending-up" variante="exito" texto="Comparar márgenes" detalle="Qué lote conviene repetir" onPress={() => router.push('/lotes')} />
                  </>
                ) : null}
              </Hoja>
            )}
          </Aparece>
        </>
      )}
    </Pantalla>
  );
}
