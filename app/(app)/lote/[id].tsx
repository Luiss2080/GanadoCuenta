import { useLocalSearchParams, useRouter } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { View } from 'react-native';

import { FilaAnimal } from '../../../src/components/campo';
import { Aparece, Aviso, BotonContorno, BotonRedondo, Cargando, EncabezadoApp, FilaDato, Hoja, OpcionHoja, Pantalla, Rejilla, Separador, TituloSeccion, useDialogos } from '../../../src/components/ui';
import { Text } from '../../../src/components/ui/Texto';
import { listarAnimales } from '../../../src/db/animales';
import { borrarCosto, costosDelLote, csvDelLote, margenDelLote, textoCostoCategoria } from '../../../src/db/dinero';
import { borrarLote, guardarLote, obtenerLote } from '../../../src/db/lotes';
import { useDatos } from '../../../src/hooks/useDatos';
import { compartirTexto } from '../../../src/lib/archivos';
import { fechaCorta, hoyISO } from '../../../src/lib/fechas';
import { formatearMonto } from '../../../src/lib/format';
import { volver } from '../../../src/lib/navegacion';
import { usePermiso } from '../../../src/lib/sesion';
import { vacios } from '../../../src/ui/imagenes';
import { colores, espacios } from '../../../src/ui/tokens';

/** HU-06: el lote con sus animales, costos y margen; se exporta en CSV para el contador. */
export default function DetalleLote() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const loteId = Number(id);
  const db = useSQLiteContext();
  const router = useRouter();
  const dialogos = useDialogos();
  const dinero = usePermiso('verDinero');
  const gestiona = usePermiso('gestionarPotreros');
  const campo = usePermiso('registrarCampo');
  const borra = usePermiso('borrar');
  const { datos, error, recargar } = useDatos(async () => {
    const lote = await obtenerLote(db, loteId);
    if (!lote) return null;
    const [animales, costos, margen] = await Promise.all([listarAnimales(db, { loteId, estado: 'todos' }), dinero ? costosDelLote(db, loteId) : Promise.resolve([]), dinero ? margenDelLote(db, loteId) : Promise.resolve(null)]);
    return { lote, animales, costos, margen };
  }, [db, loteId, dinero]);

  if (error || datos === null) {
    return (
      <Pantalla encabezado={<EncabezadoApp titulo="Lote" onAtras={() => volver(router, '/campo')} />}>
        <Aviso imagen={vacios.lotes} titulo={error ? 'No se pudo cargar' : 'Ya no existe'} mensaje={error ? 'Inténtalo de nuevo.' : 'Este lote se borró.'} accion="Ir a Campo" iconoAccion="leaf-outline" onAccion={() => router.replace('/campo')} />
      </Pantalla>
    );
  }
  const activos = datos?.animales.filter((a) => a.estado === 'activo') ?? [];

  async function exportar() {
    try {
      await compartirTexto(`lote-${datos!.lote.nombre.toLowerCase().replace(/\s+/g, '-')}-${hoyISO()}.csv`, await csvDelLote(db, loteId), 'text/csv');
    } catch {
      dialogos.avisar({ titulo: 'No se pudo exportar', mensaje: 'Inténtalo de nuevo.', tipo: 'error' });
    }
  }

  function menu() {
    if (!datos) return;
    const l = datos.lote;
    dialogos.opciones(l.nombre, [
      ...(gestiona ? [{ icono: 'create' as const, texto: 'Editar lote', onPress: () => router.push({ pathname: '/lote-form', params: { id: loteId } }) }] : []),
      ...(gestiona ? [{ icono: (l.cerrado ? 'lock-open' : 'lock-closed') as 'lock-open', texto: l.cerrado ? 'Reabrir lote' : 'Cerrar lote', detalle: 'Un lote cerrado no aparece al dar de alta', onPress: async () => (await guardarLote(db, { id: loteId, nombre: l.nombre, descripcion: l.descripcion, cerrado: !l.cerrado }), recargar()) }] : []),
      ...(dinero ? [{ icono: 'download' as const, texto: 'Exportar CSV', onPress: exportar }] : []),
      ...(borra ? [{ icono: 'trash' as const, texto: 'Borrar lote', peligro: true, onPress: async () => {
        if (!(await dialogos.confirmar({ titulo: `¿Borrar «${l.nombre}»?`, mensaje: 'Los animales quedan sin lote; sus costos del lote se borran.', peligro: true, textoAceptar: 'Borrar' }))) return;
        await borrarLote(db, loteId);
        volver(router, '/campo');
      } }] : []),
    ]);
  }

  async function quitarCosto(cid: number) {
    if (!(await dialogos.confirmar({ titulo: '¿Borrar este costo?', mensaje: 'El margen se vuelve a calcular.', peligro: true, textoAceptar: 'Borrar' }))) return;
    await borrarCosto(db, cid);
    recargar();
  }

  const m = datos?.margen;
  return (
    <Pantalla
      encabezado={<EncabezadoApp titulo={datos?.lote.nombre ?? 'Lote'} subtitulo={datos ? `${activos.length} en el campo · ${datos.animales.length} en total${datos.lote.cerrado ? ' · cerrado' : ''}` : 'Cargando…'} onAtras={() => volver(router, '/campo')} acciones={<BotonRedondo icono="ellipsis-horizontal" etiqueta="Más opciones" onPress={menu} />} />}
    >
      {!datos ? (
        <Cargando />
      ) : (
        <Rejilla maximo={2}>
          <View style={{ gap: espacios.m }}>
            {m ? (
              <Aparece>
                <Hoja acento relleno={espacios.xl} style={{ gap: espacios.s }}>
                  <TituloSeccion titulo="Margen del lote" subtitulo="Ventas − costos, cada costo contado una vez" icono="trending-up" />
                  <Text className="text-[30px] font-black" style={{ color: m.margen >= 0 ? colores.exito : colores.peligro }}>{formatearMonto(m.margen)}</Text>
                  <FilaDato etiqueta="Ventas" valor={`${formatearMonto(m.ventas)} · ${m.vendidos} vendidos`} />
                  <FilaDato etiqueta="Costos del lote" valor={formatearMonto(m.costosLote)} />
                  <FilaDato etiqueta="Costos de sus animales" valor={formatearMonto(m.costosAnimales)} />
                  <FilaDato etiqueta="Margen por animal" valor={m.porAnimal != null ? formatearMonto(m.porAnimal) : '—'} separador={false} />
                  <BotonContorno texto="Exportar CSV para el contador" icono="download-outline" onPress={exportar} />
                </Hoja>
              </Aparece>
            ) : null}
            {campo && activos.length ? (
              <Aparece indice={1}>
                <Hoja relleno={espacios.m}>
                  <OpcionHoja icono="scale" texto="Pesar el lote" detalle={`${activos.length} animales`} onPress={() => router.push({ pathname: '/pesaje', params: { lote: loteId } })} />
                  <Separador />
                  <OpcionHoja icono="shield-checkmark" texto="Vacunar o tratar el lote" variante="acento" onPress={() => router.push({ pathname: '/sanidad', params: { lote: loteId } })} />
                  {dinero ? (
                    <>
                      <Separador />
                      <OpcionHoja icono="receipt" texto="Agregar costo al lote" variante="oscuro" onPress={() => router.push({ pathname: '/costo', params: { lote: loteId } })} />
                    </>
                  ) : null}
                </Hoja>
              </Aparece>
            ) : null}
            {dinero && datos.costos.length ? (
              <Aparece indice={2}>
                <Hoja relleno={espacios.m}>
                  <TituloSeccion titulo="Costos del lote" icono="receipt" />
                  {datos.costos.map((c, i) => (
                    <View key={c.id}>
                      {i > 0 ? <Separador /> : null}
                      <OpcionHoja icono="receipt" variante="acento" texto={formatearMonto(c.monto)} detalle={[fechaCorta(c.fecha), textoCostoCategoria(c.categoria), c.concepto].filter(Boolean).join(' · ')} onPress={() => quitarCosto(c.id)} />
                    </View>
                  ))}
                </Hoja>
              </Aparece>
            ) : null}
          </View>
          <Aparece indice={3}>
            <Hoja relleno={espacios.m}>
              <TituloSeccion titulo="Animales" subtitulo={datos.lote.descripcion ?? undefined} icono="paw" />
              {datos.animales.length === 0 ? (
                <Aviso plano imagen={vacios.animales} mensaje="Este lote no tiene animales. Asígnalos desde Mover o en la ficha de cada animal." />
              ) : (
                datos.animales.map((a, i) => (
                  <View key={a.id}>
                    {i > 0 ? <Separador /> : null}
                    <FilaAnimal a={a} onPress={() => router.push({ pathname: '/animal/[id]', params: { id: a.id } })} />
                  </View>
                ))
              )}
            </Hoja>
          </Aparece>
        </Rejilla>
      )}
    </Pantalla>
  );
}
