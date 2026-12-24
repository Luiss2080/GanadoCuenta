import { useLocalSearchParams, useRouter } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useState } from 'react';
import { RefreshControl, View } from 'react-native';

import { FilaAnimal, Miniatura } from '../../../src/components/campo';
import { Aparece, Aviso, BotonRedondo, Buscador, Cargando, Chips, EncabezadoApp, Hoja, Pantalla, Pulsa, Rejilla, Separador, TituloSeccion, useDialogos, VerMas } from '../../../src/components/ui';
import { Text } from '../../../src/components/ui/Texto';
import { listarAnimales } from '../../../src/db/animales';
import { alternarFavorito, idsFavoritos } from '../../../src/db/favoritos';
import type { Animal } from '../../../src/db/tipos';
import { useDatos } from '../../../src/hooks/useDatos';
import { useTanda } from '../../../src/hooks/useTanda';
import { CATEGORIAS, type Categoria } from '../../../src/lib/ganado';
import { usePermiso, useSesion } from '../../../src/lib/sesion';
import { coincide } from '../../../src/lib/texto';
import { vacios } from '../../../src/ui/imagenes';
import { useDisposicion } from '../../../src/ui/responsivo';
import { colores, espacios } from '../../../src/ui/tokens';

type Estado = 'activo' | 'vendido' | 'muerto' | 'favoritos';
type Orden = 'arete' | 'peso' | 'edad';

export default function Animales() {
  const db = useSQLiteContext();
  const router = useRouter();
  const dialogos = useDialogos();
  const sesion = useSesion();
  const params = useLocalSearchParams<{ categoria?: string }>();
  const alta = usePermiso('gestionarAnimales');
  const campo = usePermiso('registrarCampo');
  const { tablet } = useDisposicion();
  const cuenta = sesion?.cuentaId ?? 0;
  const [busqueda, setBusqueda] = useState('');
  const [estado, setEstado] = useState<Estado>('activo');
  const [categoria, setCategoria] = useState<Categoria | null>((params.categoria as Categoria) ?? null);
  const [orden, setOrden] = useState<Orden>('arete');
  const [refrescando, setRefrescando] = useState(false);
  // Si llega otra categoría por parámetro (desde Inicio), se aplica en el render.
  const [paramVisto, setParamVisto] = useState(params.categoria);
  if (params.categoria !== paramVisto) {
    setParamVisto(params.categoria);
    if (params.categoria) setCategoria(params.categoria as Categoria);
  }

  const { datos, error, recargar } = useDatos(async () => {
    const [todos, fav] = await Promise.all([listarAnimales(db, { estado: 'todos' }), idsFavoritos(db, cuenta)]);
    return { todos, fav };
  }, [db, cuenta]);
  const todos = datos?.todos ?? null;
  const fav = datos?.fav ?? new Set<number>();
  const cuantos = (e: Estado) => (todos ?? []).filter((a) => (e === 'favoritos' ? fav.has(a.id) : a.estado === e)).length;

  const visibles = (todos ?? []).filter(
    (a) => (estado === 'favoritos' ? fav.has(a.id) : a.estado === estado) && (!categoria || a.categoria === categoria) && coincide(busqueda, a.arete, a.nombre, a.raza, a.lote, a.potrero),
  );
  visibles.sort((x, y) => (orden === 'peso' ? (y.ultimo_peso ?? 0) - (x.ultimo_peso ?? 0) : orden === 'edad' ? (x.nacimiento ?? '9999').localeCompare(y.nacimiento ?? '9999') : 0));
  const { visibles: enPantalla, quedan, verMas } = useTanda(visibles, `${busqueda}|${estado}|${categoria}|${orden}`);

  function ordenar() {
    dialogos.opciones('Ordenar animales', [
      { icono: 'pricetag', texto: 'Por caravana o marca', marcada: orden === 'arete', onPress: () => setOrden('arete') },
      { icono: 'scale', texto: 'Por último peso (mayor primero)', marcada: orden === 'peso', onPress: () => setOrden('peso') },
      { icono: 'calendar', texto: 'Por edad (más viejos primero)', marcada: orden === 'edad', onPress: () => setOrden('edad') },
    ]);
  }

  function acciones(a: Animal) {
    const esFav = fav.has(a.id);
    const activo = a.estado === 'activo';
    dialogos.opciones(a.arete, [
      {
        icono: esFav ? 'star' : 'star-outline',
        texto: esFav ? 'Quitar de favoritos' : 'Marcar como favorito',
        variante: 'acento',
        onPress: async () => {
          await alternarFavorito(db, cuenta, a.id);
          recargar();
          dialogos.toast(esFav ? `${a.arete} salió de favoritos` : `${a.arete} quedó en favoritos`, { accion: 'Deshacer', onAccion: async () => (await alternarFavorito(db, cuenta, a.id), recargar()) });
        },
      },
      ...(activo && campo
        ? [
            { icono: 'scale' as const, texto: 'Pesar', onPress: () => router.push({ pathname: '/pesaje', params: { animal: a.id } }) },
            { icono: 'shield-checkmark' as const, texto: 'Vacunar o tratar', onPress: () => router.push({ pathname: '/sanidad', params: { animal: a.id } }) },
            { icono: 'swap-horizontal' as const, texto: 'Mover de potrero o lote', onPress: () => router.push({ pathname: '/mover', params: { animal: a.id } }) },
          ]
        : []),
      { icono: 'time' as const, texto: 'Historial', onPress: () => router.push({ pathname: '/historial', params: { animal: a.id } }) },
    ]);
  }

  const fila = (a: Animal) => <FilaAnimal a={a} favorito={fav.has(a.id)} onLongPress={() => acciones(a)} onPress={() => router.push({ pathname: '/animal/[id]', params: { id: a.id } })} />;

  return (
    <Pantalla
      conBarraInferior
      refreshControl={<RefreshControl refreshing={refrescando} tintColor={colores.secundario} colors={[colores.secundario]} onRefresh={async () => (setRefrescando(true), await recargar(), setRefrescando(false))} />}
      encabezado={
        <EncabezadoApp
          titulo="Animales"
          subtitulo={todos ? `${cuantos('activo')} en el campo · ${todos.length} registrados` : 'Cargando…'}
          acciones={alta ? <BotonRedondo icono="add" etiqueta="Alta de animal" onPress={() => router.push('/animal-form')} /> : null}
        />
      }
    >
      <Aparece>
        <Hoja style={{ gap: espacios.m }}>
          <Buscador valor={busqueda} onCambiar={setBusqueda} placeholder="Buscar por caravana, marca, nombre, raza o potrero" />
          <Chips<Estado>
            etiqueta="Estado"
            valor={estado}
            onCambiar={setEstado}
            opciones={[
              { valor: 'activo', texto: `En el campo · ${cuantos('activo')}`, icono: 'leaf' },
              { valor: 'vendido', texto: `Vendidos · ${cuantos('vendido')}`, icono: 'cash' },
              { valor: 'muerto', texto: `Muertos · ${cuantos('muerto')}`, icono: 'remove-circle' },
              { valor: 'favoritos', texto: `Favoritos · ${fav.size}`, icono: 'star' },
            ]}
          />
          <View className="flex-row flex-wrap gap-[8px]" accessibilityRole="radiogroup" accessibilityLabel="Categoría">
            {CATEGORIAS.map((c) => {
              const activa = categoria === c.valor;
              return (
                <Pulsa
                  key={c.valor}
                  accessibilityRole="radio"
                  accessibilityState={{ selected: activa }}
                  accessibilityLabel={c.plural}
                  onPress={() => setCategoria(activa ? null : c.valor)}
                  className={`rounded-pildora border-[1.5px] py-[3px] pl-[3px] pr-[12px] ${activa ? 'border-secundario bg-marca-suave dark:bg-noche-suave' : 'border-linea dark:border-noche-linea bg-white dark:bg-noche-superficie'}`}
                >
                  <View className="flex-row items-center gap-[6px]">
                    <Miniatura categoria={c.valor} tamano={30} />
                    <Text className={`text-[13px] font-bold ${activa ? 'text-oscuro dark:text-noche-marca' : 'text-tinta dark:text-noche-tinta'}`}>{c.plural}</Text>
                  </View>
                </Pulsa>
              );
            })}
          </View>
        </Hoja>
      </Aparece>

      {error ? (
        <Aviso imagen={vacios.error} titulo="No se pudo cargar" mensaje="Inténtalo de nuevo." accion="Reintentar" iconoAccion="refresh" onAccion={recargar} />
      ) : !todos ? (
        <Cargando />
      ) : todos.length === 0 ? (
        <Aparece indice={1}>
          <Aviso
            imagen={vacios.animales}
            titulo="Todavía no hay animales"
            mensaje={alta ? 'Da de alta el primero con su caravana o su marca; después lo pesas y lo vacunas desde su ficha.' : 'El dueño o el capataz cargan los animales de la estancia.'}
            accion={alta ? 'Dar de alta un animal' : undefined}
            iconoAccion="add-circle-outline"
            onAccion={() => router.push('/animal-form')}
          />
        </Aparece>
      ) : visibles.length === 0 ? (
        <Aparece indice={1}>
          <Aviso imagen={vacios.busqueda} titulo="Sin resultados" mensaje="Ningún animal coincide con la búsqueda o el filtro." accion="Quitar filtros" iconoAccion="close-circle-outline" onAccion={() => (setBusqueda(''), setCategoria(null), setEstado('activo'))} />
        </Aparece>
      ) : (
        <>
          <Aparece indice={1}>
            <TituloSeccion titulo={`${visibles.length} ${visibles.length === 1 ? 'animal' : 'animales'}`} subtitulo={orden === 'arete' ? 'Por caravana o marca' : orden === 'peso' ? 'Por último peso' : 'Por edad'} accion="Ordenar" onAccion={ordenar} />
          </Aparece>
          {tablet ? (
            <Rejilla maximo={2} separacion={espacios.m}>
              {enPantalla.map((a, i) => (
                <Aparece key={a.id} indice={i + 2}>
                  <Hoja relleno={espacios.s} style={{ paddingHorizontal: espacios.l }}>
                    {fila(a)}
                  </Hoja>
                </Aparece>
              ))}
            </Rejilla>
          ) : (
            <Aparece indice={2}>
              <Hoja relleno={espacios.m}>
                {enPantalla.map((a, i) => (
                  <Aparece key={a.id} indice={i}>
                    {i > 0 ? <Separador /> : null}
                    {fila(a)}
                  </Aparece>
                ))}
              </Hoja>
            </Aparece>
          )}
          <VerMas quedan={quedan} onPress={verMas} cosa="animales" />
        </>
      )}
    </Pantalla>
  );
}
