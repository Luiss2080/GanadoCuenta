import { useLocalSearchParams, useRouter } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { View } from 'react-native';

import { FilaAnimal, tonoCarga } from '../../../src/components/campo';
import { Aparece, Aviso, BotonRedondo, Cargando, Chip, EncabezadoApp, FilaDato, Hoja, OpcionHoja, Pantalla, Rejilla, Separador, TituloSeccion, useDialogos } from '../../../src/components/ui';
import { Text } from '../../../src/components/ui/Texto';
import { listarAnimales } from '../../../src/db/animales';
import { listarConteos } from '../../../src/db/conteos';
import { borrarPotrero, obtenerPotrero } from '../../../src/db/lotes';
import { useDatos } from '../../../src/hooks/useDatos';
import { fechaCorta } from '../../../src/lib/fechas';
import { cargaPorHectarea, CATEGORIAS, contarPorCategoria, unidadesAnimales } from '../../../src/lib/ganado';
import { volver } from '../../../src/lib/navegacion';
import { usePermiso } from '../../../src/lib/sesion';
import { vacios } from '../../../src/ui/imagenes';
import { espacios } from '../../../src/ui/tokens';

/** F2: el potrero con su carga en UA/ha, existencias por categoría, animales y últimos conteos. */
export default function DetallePotrero() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const potreroId = Number(id);
  const db = useSQLiteContext();
  const router = useRouter();
  const dialogos = useDialogos();
  const gestiona = usePermiso('gestionarPotreros');
  const campo = usePermiso('registrarCampo');
  const borra = usePermiso('borrar');
  const { datos, error } = useDatos(async () => {
    const p = await obtenerPotrero(db, potreroId);
    if (!p) return null;
    const [animales, conteos] = await Promise.all([listarAnimales(db, { potreroId }), listarConteos(db, potreroId)]);
    return { p, animales, conteos };
  }, [db, potreroId]);

  if (error || datos === null) {
    return (
      <Pantalla encabezado={<EncabezadoApp titulo="Potrero" onAtras={() => volver(router, '/campo')} />}>
        <Aviso imagen={vacios.potreros} titulo={error ? 'No se pudo cargar' : 'Ya no existe'} mensaje={error ? 'Inténtalo de nuevo.' : 'Este potrero se borró.'} accion="Ir a Campo" iconoAccion="leaf-outline" onAccion={() => router.replace('/campo')} />
      </Pantalla>
    );
  }
  const cats = datos?.animales.map((a) => a.categoria) ?? [];
  const ua = unidadesAnimales(cats);
  const carga = datos ? cargaPorHectarea(ua, datos.p.hectareas) : null;
  const porCat = contarPorCategoria(cats);

  function menu() {
    if (!datos) return;
    dialogos.opciones(datos.p.nombre, [
      ...(gestiona ? [{ icono: 'create' as const, texto: 'Editar potrero', onPress: () => router.push({ pathname: '/potrero-form', params: { id: potreroId } }) }] : []),
      ...(borra ? [{ icono: 'trash' as const, texto: 'Borrar potrero', peligro: true, onPress: async () => {
        if (!(await dialogos.confirmar({ titulo: `¿Borrar «${datos.p.nombre}»?`, mensaje: 'Sus animales quedan sin potrero asignado.', peligro: true, textoAceptar: 'Borrar' }))) return;
        await borrarPotrero(db, potreroId);
        volver(router, '/campo');
      } }] : []),
    ]);
  }

  return (
    <Pantalla
      encabezado={<EncabezadoApp titulo={datos ? `Potrero ${datos.p.nombre}` : 'Potrero'} subtitulo={datos ? `${datos.animales.length} animales${datos.p.hectareas ? ` · ${String(datos.p.hectareas).replace('.', ',')} ha` : ''}` : 'Cargando…'} onAtras={() => volver(router, '/campo')} acciones={gestiona || borra ? <BotonRedondo icono="ellipsis-horizontal" etiqueta="Más opciones" onPress={menu} /> : null} />}
    >
      {!datos ? (
        <Cargando />
      ) : (
        <Rejilla maximo={2}>
          <View style={{ gap: espacios.m }}>
            <Aparece>
              <Hoja acento relleno={espacios.xl} style={{ gap: espacios.s }}>
                <TituloSeccion titulo="Carga" subtitulo="1 UA = una vaca de 400 kg" icono="speedometer" />
                <View className="flex-row items-end gap-[10px]">
                  <Text className="text-[30px] font-black text-tinta dark:text-noche-tinta">{carga !== null ? String(carga).replace('.', ',') : '—'}</Text>
                  <Text className="text-[14px] text-gris dark:text-noche-gris pb-[6px]">UA por hectárea</Text>
                  {carga !== null ? <Chip texto={carga > 1.5 ? 'Mucha carga' : carga > 1 ? 'Carga alta' : 'Carga adecuada'} tono={tonoCarga(carga)} /> : null}
                </View>
                <FilaDato etiqueta="Unidades animales" valor={String(ua).replace('.', ',')} />
                <FilaDato etiqueta="Pasto" valor={datos.p.pasto ?? 'Sin dato'} />
                <FilaDato etiqueta="Aguada" valor={datos.p.aguada ? 'Sí' : 'No'} separador={!!datos.p.notas} />
                {datos.p.notas ? <Text className="pt-[8px] text-[13.5px] text-gris dark:text-noche-gris">{datos.p.notas}</Text> : null}
              </Hoja>
            </Aparece>
            <Aparece indice={1}>
              <Hoja relleno={espacios.m}>
                <TituloSeccion titulo="Existencias" icono="pie-chart" />
                {CATEGORIAS.filter((c) => porCat[c.valor]).map((c) => <FilaDato key={c.valor} etiqueta={c.plural} valor={String(porCat[c.valor])} />)}
                {campo ? (
                  <>
                    <OpcionHoja icono="calculator" texto="Contar este potrero" onPress={() => router.push({ pathname: '/conteo', params: { potrero: potreroId } })} />
                    <OpcionHoja icono="swap-horizontal" texto="Traer animales aquí" variante="oscuro" onPress={() => router.push('/mover')} />
                  </>
                ) : null}
                {datos.conteos.slice(0, 3).map((c) => (
                  <OpcionHoja key={c.id} icono="list" variante={c.contado === c.esperado ? 'exito' : 'peligro'} texto={`Conteo del ${fechaCorta(c.fecha)}`} detalle={`${c.contado} de ${c.esperado}`} onPress={() => router.push('/conteos')} />
                ))}
              </Hoja>
            </Aparece>
          </View>
          <Aparece indice={2}>
            <Hoja relleno={espacios.m}>
              <TituloSeccion titulo="Animales" icono="paw" />
              {datos.animales.length === 0 ? (
                <Aviso plano imagen={vacios.animales} mensaje="No hay animales en este potrero." />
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
