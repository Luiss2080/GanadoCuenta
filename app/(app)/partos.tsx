import { useRouter } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useState } from 'react';
import { RefreshControl, View } from 'react-native';

import { Aparece, Aviso, BotonRedondo, Chip, Chips, EncabezadoApp, EsqueletoLista, Hoja, OpcionHoja, Pantalla, Rejilla, Separador, TituloSeccion } from '../../src/components/ui';
import { partosAtrasados, partosEntre } from '../../src/db/reproduccion';
import type { Servicio } from '../../src/db/tipos';
import { useDatos } from '../../src/hooks/useDatos';
import { fechaCorta, hoyISO, relativo, sumarDias } from '../../src/lib/fechas';
import { diasParaParto } from '../../src/lib/ganado';
import { volver } from '../../src/lib/navegacion';
import { usePermiso } from '../../src/lib/sesion';
import { vacios } from '../../src/ui/imagenes';
import { colores, espacios } from '../../src/ui/tokens';

type Rango = 30 | 90 | 283;
const MESES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];

/** HU-03: calendario de partos probables agrupado por mes, con los atrasados arriba. */
export default function Partos() {
  const db = useSQLiteContext();
  const router = useRouter();
  const campo = usePermiso('registrarCampo');
  const hoy = hoyISO();
  const [rango, setRango] = useState<Rango>(90);
  const [refrescando, setRefrescando] = useState(false);
  const { datos, error, recargar } = useDatos(async () => {
    const [proximos, atrasados] = await Promise.all([partosEntre(db, sumarDias(hoy, -30), sumarDias(hoy, rango)), partosAtrasados(db, hoy)]);
    return { proximos: proximos.filter((s) => s.resultado !== 'pendiente' || s.probable >= hoy), atrasados };
  }, [db, rango, hoy]);

  const meses = new Map<string, Servicio[]>();
  for (const s of datos?.proximos ?? []) {
    const clave = (s.parto ?? s.probable).slice(0, 7);
    meses.set(clave, [...(meses.get(clave) ?? []), s]);
  }
  const abrir = (s: Servicio) => (s.resultado === 'pendiente' ? router.push({ pathname: '/parto', params: { servicio: s.id } }) : router.push({ pathname: '/animal/[id]', params: { id: s.animal_id } }));
  const fila = (s: Servicio) => {
    const dias = diasParaParto(s.probable, hoy);
    return (
      <OpcionHoja
        icono={s.resultado === 'parida' ? 'checkmark-circle' : 'heart'}
        variante={s.resultado === 'parida' ? 'exito' : dias < 0 ? 'peligro' : dias <= 15 ? 'acento' : 'marca'}
        texto={s.nombre ? `${s.arete} · ${s.nombre}` : s.arete}
        detalle={s.resultado === 'parida' ? `Parió el ${fechaCorta(s.parto)}` : `Probable ${fechaCorta(s.probable)} · ${relativo(s.probable, hoy).toLowerCase()}`}
        derecha={s.resultado === 'pendiente' && dias >= 0 && dias <= 15 ? <Chip texto={`${dias} d`} tono="aviso" /> : undefined}
        onPress={() => abrir(s)}
      />
    );
  };

  return (
    <Pantalla
      refreshControl={<RefreshControl refreshing={refrescando} tintColor={colores.secundario} colors={[colores.secundario]} onRefresh={async () => (setRefrescando(true), await recargar(), setRefrescando(false))} />}
      encabezado={
        <EncabezadoApp
          titulo="Partos"
          subtitulo="Fecha probable: servicio + 283 días"
          onAtras={() => volver(router)}
          acciones={campo ? <BotonRedondo icono="add" etiqueta="Registrar servicio" onPress={() => router.push('/servicio')} /> : null}
        />
      }
    >
      <Aparece>
        <Hoja>
          <Chips<string> etiqueta="Período" valor={String(rango)} onCambiar={(v) => setRango(Number(v) as Rango)} opciones={[{ valor: '30', texto: 'Próximo mes', icono: 'calendar' }, { valor: '90', texto: '3 meses', icono: 'calendar' }, { valor: '283', texto: 'Toda la gestación', icono: 'calendar' }]} />
        </Hoja>
      </Aparece>
      {error ? (
        <Aviso imagen={vacios.error} titulo="No se pudo cargar" mensaje="Inténtalo de nuevo." accion="Reintentar" iconoAccion="refresh" onAccion={recargar} />
      ) : !datos ? (
        <EsqueletoLista />
      ) : datos.proximos.length + datos.atrasados.length === 0 ? (
        <Aviso imagen={vacios.partos} titulo="Sin partos en el período" mensaje="Registra el servicio de cada vaca o vaquillona y la app calcula la fecha probable de parto." accion={campo ? 'Registrar servicio' : undefined} iconoAccion="heart-outline" onAccion={() => router.push('/servicio')} />
      ) : (
        <Rejilla maximo={2}>
          {datos.atrasados.length ? (
            <Aparece indice={1}>
              <View style={{ gap: espacios.s }}>
                <TituloSeccion titulo="Atrasados" subtitulo="Ya pasó la fecha probable: revisa a la vaca" icono="alert-circle" />
                <Hoja relleno={espacios.m}>
                  {datos.atrasados.map((s, i) => (
                    <View key={s.id}>
                      {i > 0 ? <Separador /> : null}
                      {fila(s)}
                    </View>
                  ))}
                </Hoja>
              </View>
            </Aparece>
          ) : null}
          {[...meses.entries()].map(([mes, lista], i) => (
            <Aparece key={mes} indice={i + 2}>
              <View style={{ gap: espacios.s }}>
                <TituloSeccion titulo={`${MESES[Number(mes.slice(5)) - 1].replace(/^./, (c) => c.toUpperCase())} ${mes.slice(0, 4)}`} subtitulo={`${lista.length} ${lista.length === 1 ? 'parto' : 'partos'}`} icono="calendar" />
                <Hoja relleno={espacios.m}>
                  {lista.map((s, j) => (
                    <View key={s.id}>
                      {j > 0 ? <Separador /> : null}
                      {fila(s)}
                    </View>
                  ))}
                </Hoja>
              </View>
            </Aparece>
          ))}
        </Rejilla>
      )}
    </Pantalla>
  );
}
