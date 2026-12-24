import { useRouter } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useState } from 'react';
import { RefreshControl, View } from 'react-native';

import { FilaAlerta, HojaAlerta } from '../../src/components/campo';
import { Aparece, Aviso, BotonRedondo, Chips, EncabezadoApp, EsqueletoLista, Hoja, Pantalla, Rejilla, Separador, TituloSeccion, useDialogos } from '../../src/components/ui';
import { crearAlertaManual, descartarAlertas, listarAlertas, marcarHechas, posponerAlertas, reabrirAlertas, type GrupoAlerta } from '../../src/db/alertas';
import { datosEstancia } from '../../src/db/ajustes';
import { useDatos } from '../../src/hooks/useDatos';
import { fechaCorta, hoyISO, sumarDias } from '../../src/lib/fechas';
import { volver } from '../../src/lib/navegacion';
import { reprogramarAvisos } from '../../src/lib/notificaciones';
import { usePermiso } from '../../src/lib/sesion';
import { vacios } from '../../src/ui/imagenes';
import { colores, espacios } from '../../src/ui/tokens';

type Vista = 'pendiente' | 'hecha';

/** HU-03: alertas de refuerzos de vacuna, partos y recordatorios; se marcan hechas, se posponen o se descartan. */
export default function Alertas() {
  const db = useSQLiteContext();
  const router = useRouter();
  const dialogos = useDialogos();
  const puede = usePermiso('alertas');
  const campo = usePermiso('registrarCampo');
  const hoy = hoyISO();
  const [vista, setVista] = useState<Vista>('pendiente');
  const [nueva, setNueva] = useState(false);
  const [refrescando, setRefrescando] = useState(false);
  const { datos, error, recargar } = useDatos(() => listarAlertas(db, sumarDias(hoy, vista === 'pendiente' ? 90 : 3650), vista), [db, vista, hoy]);

  async function despues(mensaje: string, deshacer?: () => Promise<void>) {
    await recargar();
    reprogramarAvisos(db, (await datosEstancia(db)).avisos).catch(() => undefined);
    dialogos.toast(mensaje, deshacer ? { accion: 'Deshacer', onAccion: async () => (await deshacer(), recargar()) } : { tipo: 'info' });
  }

  function abrir(g: GrupoAlerta) {
    const unAnimal = g.animales.length === 1 ? g.animales[0] : null;
    dialogos.opciones(g.titulo, [
      ...(vista === 'pendiente' && puede
        ? [
            ...(g.tipo === 'vacuna' && campo ? [{ icono: 'shield-checkmark' as const, texto: 'Aplicar ahora', detalle: 'Abre Sanidad con estos animales', onPress: () => router.push({ pathname: '/sanidad', params: unAnimal ? { animal: unAnimal.id } : {} }) }] : []),
            { icono: 'checkmark-circle' as const, texto: 'Marcar como hecha', variante: 'exito' as const, onPress: async () => (await marcarHechas(db, g.ids), despues('Alerta hecha', () => reabrirAlertas(db, g.ids))) },
            { icono: 'time' as const, texto: 'Posponer una semana', onPress: async () => (await posponerAlertas(db, g.ids, sumarDias(g.fecha < hoy ? hoy : g.fecha, 7)), despues('Pospuesta 7 días', () => posponerAlertas(db, g.ids, g.fecha))) },
            { icono: 'close-circle' as const, texto: 'Descartar', peligro: true, onPress: async () => (await descartarAlertas(db, g.ids), despues('Alerta descartada', () => reabrirAlertas(db, g.ids))) },
          ]
        : vista === 'hecha' && puede
          ? [{ icono: 'refresh' as const, texto: 'Volver a pendiente', onPress: async () => (await reabrirAlertas(db, g.ids), despues('Alerta reabierta')) }]
          : []),
      ...g.animales.slice(0, 5).map((a) => ({ icono: 'paw' as const, texto: `Ver ficha de ${a.arete}`, variante: 'oscuro' as const, onPress: () => router.push({ pathname: '/animal/[id]', params: { id: a.id } }) })),
    ]);
  }

  const vencidas = (datos ?? []).filter((g) => g.fecha < hoy);
  const semana = (datos ?? []).filter((g) => g.fecha >= hoy && g.fecha <= sumarDias(hoy, 7));
  const despuesDe = (datos ?? []).filter((g) => g.fecha > sumarDias(hoy, 7));
  const grupos: [string, string, GrupoAlerta[]][] = vista === 'pendiente' ? [['Atrasadas', 'Ya pasó la fecha', vencidas], ['Esta semana', 'Próximos 7 días', semana], ['Más adelante', 'Hasta 3 meses', despuesDe]] : [['Hechas', 'Últimas cerradas', datos ?? []]];

  return (
    <Pantalla
      refreshControl={<RefreshControl refreshing={refrescando} tintColor={colores.secundario} colors={[colores.secundario]} onRefresh={async () => (setRefrescando(true), await recargar(), setRefrescando(false))} />}
      encabezado={
        <EncabezadoApp
          titulo="Alertas"
          subtitulo={datos ? (vista === 'pendiente' ? `${vencidas.length} atrasadas · ${semana.length} esta semana` : `${datos.length} hechas`) : 'Cargando…'}
          onAtras={() => volver(router)}
          acciones={puede ? <BotonRedondo icono="add" etiqueta="Nueva alerta" onPress={() => setNueva(true)} /> : null}
        />
      }
    >
      <Aparece>
        <Hoja>
          <Chips<Vista> etiqueta="Estado" valor={vista} onCambiar={setVista} opciones={[{ valor: 'pendiente', texto: 'Pendientes', icono: 'notifications' }, { valor: 'hecha', texto: 'Hechas', icono: 'checkmark-done' }]} />
        </Hoja>
      </Aparece>
      {error ? (
        <Aviso imagen={vacios.error} titulo="No se pudo cargar" mensaje="Inténtalo de nuevo." accion="Reintentar" iconoAccion="refresh" onAccion={recargar} />
      ) : !datos ? (
        <EsqueletoLista />
      ) : datos.length === 0 ? (
        <Aviso imagen={vacios.alertas} titulo={vista === 'pendiente' ? 'Todo al día' : 'Nada hecho todavía'} mensaje={vista === 'pendiente' ? 'Las alertas de refuerzos de vacuna y partos aparecen solas. También puedes crear recordatorios.' : 'Cuando marques alertas como hechas, aparecen aquí.'} accion={puede && vista === 'pendiente' ? 'Nueva alerta' : undefined} iconoAccion="add-circle-outline" onAccion={() => setNueva(true)} />
      ) : (
        <Rejilla maximo={2}>
          {grupos.filter(([, , l]) => l.length).map(([titulo, sub, lista], i) => (
            <Aparece key={titulo} indice={i + 1}>
              <View style={{ gap: espacios.s }}>
                <TituloSeccion titulo={titulo} subtitulo={`${sub} · ${lista.length}`} icono={titulo === 'Atrasadas' ? 'alert-circle' : 'calendar'} />
                <Hoja relleno={espacios.m}>
                  {lista.map((g, j) => (
                    <View key={g.clave}>
                      {j > 0 ? <Separador /> : null}
                      <FilaAlerta g={g} hoy={hoy} onPress={() => abrir(g)} />
                    </View>
                  ))}
                </Hoja>
              </View>
            </Aparece>
          ))}
        </Rejilla>
      )}
      <HojaAlerta
        visible={nueva}
        onCerrar={() => setNueva(false)}
        onGuardar={async (f) => {
          await crearAlertaManual(db, { titulo: f.titulo.trim(), fecha: f.fecha, detalle: f.detalle.trim() || null, animal_id: null });
          setNueva(false);
          await despues(`Alerta para el ${fechaCorta(f.fecha)}`);
        }}
      />
    </Pantalla>
  );
}
