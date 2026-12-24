import { useLocalSearchParams, useRouter } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useState } from 'react';
import { View } from 'react-native';

import { PestanasAnimal, ResumenAnimal } from '../../../src/components/animal';
import { Aparece, Aviso, BotonContorno, BotonDegradado, BotonRedondo, Cargando, EncabezadoApp, Pantalla, useDialogos } from '../../../src/components/ui';
import { borrarAnimal } from '../../../src/db/animales';
import { borrarPesaje, borrarSanidad } from '../../../src/db/campo';
import { alternarFavorito, esFavorito } from '../../../src/db/favoritos';
import { cargarFicha } from '../../../src/db/ficha';
import { useDatos } from '../../../src/hooks/useDatos';
import { compartirTexto } from '../../../src/lib/compartir';
import { fechaCorta } from '../../../src/lib/fechas';
import { formatearPeso } from '../../../src/lib/format';
import { textoCategoria } from '../../../src/lib/ganado';
import { volver } from '../../../src/lib/navegacion';
import { usePermiso, useSesion } from '../../../src/lib/sesion';
import { vacios } from '../../../src/ui/imagenes';

/** HU-01: ficha del animal con su historial; desde aquí se pesa, se vacuna, se mueve, se vende o se da de baja. */
export default function FichaAnimal() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const animalId = Number(id);
  const db = useSQLiteContext();
  const router = useRouter();
  const dialogos = useDialogos();
  const sesion = useSesion();
  const cuenta = sesion?.cuentaId ?? 0;
  const dinero = usePermiso('verDinero');
  const gestiona = usePermiso('gestionarAnimales');
  const campo = usePermiso('registrarCampo');
  const vende = usePermiso('vender');
  const borra = usePermiso('borrar');
  const [favCambiado, setFav] = useState<boolean | null>(null);
  const { datos: carga, error, recargar } = useDatos(async () => {
    const [ficha, fav] = await Promise.all([cargarFicha(db, animalId, dinero), esFavorito(db, cuenta, animalId)]);
    return { ficha, fav };
  }, [db, animalId, dinero, cuenta]);
  const datos = carga?.ficha ?? null;
  const fav = favCambiado ?? carga?.fav ?? false;

  const titulo = datos?.animal.arete ?? 'Animal';
  if (error || (carga && !carga.ficha)) {
    return (
      <Pantalla encabezado={<EncabezadoApp titulo="Animal" onAtras={() => volver(router, '/animales')} />}>
        <Aviso imagen={vacios.error} titulo={error ? 'No se pudo cargar' : 'Ya no existe'} mensaje={error ? 'Inténtalo de nuevo.' : 'Este animal se borró.'} accion={error ? 'Reintentar' : 'Ir a Animales'} iconoAccion="refresh" onAccion={error ? recargar : () => router.replace('/animales')} />
      </Pantalla>
    );
  }
  const a = datos?.animal;
  const activo = a?.estado === 'activo';

  async function favorito() {
    const nuevo = await alternarFavorito(db, cuenta, animalId);
    setFav(nuevo);
    dialogos.toast(nuevo ? 'Quedó en tus favoritos' : 'Salió de tus favoritos', { accion: 'Deshacer', onAccion: async () => setFav(await alternarFavorito(db, cuenta, animalId)) });
  }

  async function compartir() {
    if (!a) return;
    const texto = [
      `${a.ident_tipo === 'marca' ? 'Marca' : 'Caravana'} ${a.arete}${a.nombre ? ` («${a.nombre}»)` : ''}`,
      `${textoCategoria(a.categoria)} · ${a.raza ?? 'sin raza'}`,
      a.nacimiento ? `Nacimiento: ${fechaCorta(a.nacimiento)}` : null,
      a.potrero ? `Potrero: ${a.potrero}` : null,
      a.lote ? `Lote: ${a.lote}` : null,
      `Último peso: ${formatearPeso(a.ultimo_peso)}`,
      ...datos!.sanidad.slice(0, 5).map((s) => `· ${fechaCorta(s.fecha)} ${s.producto ?? s.tipo}`),
    ].filter(Boolean).join('\n');
    const r = await compartirTexto(texto, `Ficha ${a.arete}`);
    if (r === 'copiado') dialogos.toast('Ficha copiada para pegar donde quieras', { tipo: 'info' });
  }

  async function eliminar() {
    const ok = await dialogos.confirmar({ titulo: `¿Borrar ${titulo}?`, mensaje: 'Se borran también sus pesajes, vacunas, partos, costos y alertas. Esta acción no se puede deshacer. Si murió o se vendió, mejor regístralo como baja.', peligro: true, textoAceptar: 'Borrar', icono: 'trash-outline' });
    if (!ok) return;
    await borrarAnimal(db, animalId);
    dialogos.toast(`${titulo} se borró`, { tipo: 'info' });
    volver(router, '/animales');
  }

  function menu() {
    if (!a) return;
    dialogos.opciones(titulo, [
      { icono: 'share-social', texto: 'Compartir ficha', onPress: compartir },
      { icono: 'time', texto: 'Historial completo', onPress: () => router.push({ pathname: '/historial', params: { animal: animalId } }) },
      ...(gestiona ? [{ icono: 'create' as const, texto: 'Editar ficha', onPress: () => router.push({ pathname: '/animal-form', params: { id: animalId } }) }] : []),
      ...(activo && campo ? [{ icono: 'swap-horizontal' as const, texto: 'Mover de potrero o lote', onPress: () => router.push({ pathname: '/mover', params: { animal: animalId } }) }] : []),
      ...(activo && dinero ? [{ icono: 'receipt' as const, texto: 'Agregar costo', onPress: () => router.push({ pathname: '/costo', params: { animal: animalId } }) }] : []),
      ...(activo && vende ? [{ icono: 'cash' as const, texto: 'Vender', variante: 'exito' as const, onPress: () => router.push({ pathname: '/venta', params: { animal: animalId } }) }] : []),
      ...(activo && campo ? [{ icono: 'remove-circle' as const, texto: 'Registrar muerte', peligro: true, onPress: () => router.push({ pathname: '/muerte', params: { animal: animalId } }) }] : []),
      ...(borra ? [{ icono: 'trash' as const, texto: 'Borrar animal', peligro: true, onPress: eliminar }] : []),
    ]);
  }

  async function quitar(tipo: 'pesaje' | 'sanidad', itemId: number) {
    const ok = await dialogos.confirmar({ titulo: tipo === 'pesaje' ? '¿Borrar este pesaje?' : '¿Borrar esta aplicación?', mensaje: tipo === 'sanidad' ? 'También se borra su alerta de refuerzo.' : 'La ganancia diaria se vuelve a calcular.', peligro: true, textoAceptar: 'Borrar' });
    if (!ok) return;
    await (tipo === 'pesaje' ? borrarPesaje(db, itemId) : borrarSanidad(db, itemId));
    dialogos.toast('Se borró', { tipo: 'info' });
    recargar();
  }

  return (
    <Pantalla
      encabezado={
        <EncabezadoApp
          titulo={titulo}
          subtitulo={a ? `${textoCategoria(a.categoria)}${a.potrero ? ` · Potrero ${a.potrero}` : ''}` : 'Cargando…'}
          onAtras={() => volver(router, '/animales')}
          acciones={
            <>
              <BotonRedondo icono={fav ? 'star' : 'star-outline'} etiqueta={fav ? 'Quitar de favoritos' : 'Marcar como favorito'} onPress={favorito} />
              <BotonRedondo icono="ellipsis-horizontal" etiqueta="Más opciones" onPress={menu} />
            </>
          }
        />
      }
      pie={
        activo && campo ? (
          <View className="flex-row gap-[12px]">
            <BotonDegradado style={{ flex: 1 }} texto="Pesar" icono="scale" onPress={() => router.push({ pathname: '/pesaje', params: { animal: animalId } })} />
            {a?.sexo === 'H' ? (
              <BotonContorno style={{ flex: 1 }} texto="Servicio" icono="heart" onPress={() => router.push({ pathname: '/servicio', params: { animal: animalId } })} />
            ) : (
              <BotonContorno style={{ flex: 1 }} texto="Vacunar" icono="shield-checkmark" onPress={() => router.push({ pathname: '/sanidad', params: { animal: animalId } })} />
            )}
          </View>
        ) : undefined
      }
    >
      {!datos ? (
        <Cargando />
      ) : (
        <>
          <Aparece>
            <ResumenAnimal d={datos} />
          </Aparece>
          <Aparece indice={1}>
            <PestanasAnimal d={datos} verDinero={dinero} onBorrarPesaje={borra ? (x) => quitar('pesaje', x) : undefined} onBorrarSanidad={borra ? (x) => quitar('sanidad', x) : undefined} />
          </Aparece>
          {activo && campo && a?.sexo === 'H' ? (
            <View>
              <BotonContorno texto="Vacunar o tratar" icono="shield-checkmark" onPress={() => router.push({ pathname: '/sanidad', params: { animal: animalId } })} />
            </View>
          ) : null}
        </>
      )}
    </Pantalla>
  );
}
