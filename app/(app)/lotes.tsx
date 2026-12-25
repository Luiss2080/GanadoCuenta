import { useRouter } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { View } from 'react-native';

import { Restringido } from '../../src/components/campo';
import { GraficoBarras } from '../../src/components/graficos';
import { Aparece, Aviso, BotonRedondo, Cargando, Chip, EncabezadoApp, Hoja, OpcionHoja, Pantalla, Separador, TituloSeccion } from '../../src/components/ui';
import { margenDelLote } from '../../src/db/dinero';
import { listarLotes } from '../../src/db/lotes';
import { useDatos } from '../../src/hooks/useDatos';
import { formatearMonto, formatearMontoCorto } from '../../src/lib/format';
import { volver } from '../../src/lib/navegacion';
import { vacios } from '../../src/ui/imagenes';
import { espacios } from '../../src/ui/tokens';

/** HU-06: compara el margen de todos los lotes para decidir cuál repetir. */
export default function Lotes() {
  return (
    <Restringido accion="verDinero" titulo="Márgenes">
      <Comparar />
    </Restringido>
  );
}

function Comparar() {
  const db = useSQLiteContext();
  const router = useRouter();
  const { datos } = useDatos(async () => {
    const lotes = await listarLotes(db);
    return Promise.all(lotes.map(async (l) => ({ ...l, m: await margenDelLote(db, l.id) })));
  }, [db]);
  const orden = [...(datos ?? [])].sort((a, b) => b.m.margen - a.m.margen);

  return (
    <Pantalla encabezado={<EncabezadoApp titulo="Márgenes por lote" subtitulo="Qué lote conviene repetir" onAtras={() => volver(router)} acciones={<BotonRedondo icono="add" etiqueta="Nuevo lote" onPress={() => router.push('/lote-form')} />} />}>
      {!datos ? (
        <Cargando />
      ) : datos.length === 0 ? (
        <Aviso imagen={vacios.lotes} titulo="Sin lotes" mensaje="Crea un lote, cárgale costos y ventas, y aquí vas a ver su margen." accion="Crear lote" iconoAccion="add-circle-outline" onAccion={() => router.push('/lote-form')} />
      ) : (
        <>
          <Aparece>
            <Hoja relleno={espacios.xl} style={{ gap: espacios.m }}>
              <TituloSeccion titulo="Margen de cada lote" subtitulo="En Bs; los negativos se muestran en cero" icono="bar-chart" />
              {orden.some((l) => l.m.margen > 0) ? (
                <GraficoBarras datos={orden.map((l) => ({ clave: String(l.id), etiqueta: l.nombre, valor: Math.max(0, Math.round(l.m.margen)) }))} descripcion="Margen por lote en bolivianos" />
              ) : (
                <Aviso plano icono="trending-down-outline" titulo="Ningún lote deja ganancia todavía" mensaje="Cuando un lote venda más de lo que costó, aquí ves su barra. Abajo tienes el detalle de cada uno." />
              )}
            </Hoja>
          </Aparece>
          <Aparece indice={1}>
            <Hoja relleno={espacios.m}>
              {orden.map((l, i) => (
                <View key={l.id}>
                  {i > 0 ? <Separador /> : null}
                  <OpcionHoja
                    icono="albums"
                    variante={l.m.margen >= 0 ? 'exito' : 'peligro'}
                    texto={l.nombre}
                    detalle={`Ventas ${formatearMontoCorto(l.m.ventas)} · costos ${formatearMontoCorto(l.m.costos)}${l.m.porAnimal != null ? ` · ${formatearMontoCorto(l.m.porAnimal)} por animal` : ''}`}
                    derecha={<Chip texto={formatearMonto(l.m.margen)} tono={l.m.margen >= 0 ? 'exito' : 'peligro'} />}
                    onPress={() => router.push({ pathname: '/lote/[id]', params: { id: l.id } })}
                  />
                </View>
              ))}
            </Hoja>
          </Aparece>
        </>
      )}
    </Pantalla>
  );
}
