import { useRouter } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { View } from 'react-native';

import { Aparece, Aviso, BotonRedondo, Chip, EncabezadoApp, EsqueletoLista, Hoja, OpcionHoja, Pantalla, Separador, useDialogos } from '../../src/components/ui';
import { borrarConteo, detalleConteo, listarConteos } from '../../src/db/conteos';
import { useDatos } from '../../src/hooks/useDatos';
import { fechaCorta } from '../../src/lib/fechas';
import { pluralCategoria } from '../../src/lib/ganado';
import { volver } from '../../src/lib/navegacion';
import { usePermiso } from '../../src/lib/sesion';
import { vacios } from '../../src/ui/imagenes';
import { espacios } from '../../src/ui/tokens';

/** HU-05: historial de conteos con la diferencia contra lo registrado. */
export default function Conteos() {
  const db = useSQLiteContext();
  const router = useRouter();
  const dialogos = useDialogos();
  const campo = usePermiso('registrarCampo');
  const borra = usePermiso('borrar');
  const { datos, error, recargar } = useDatos(() => listarConteos(db), [db]);

  async function abrir(id: number, titulo: string) {
    const d = await detalleConteo(db, id);
    const texto = d.map((x) => `${pluralCategoria(x.categoria)}: contadas ${x.contado} de ${x.esperado}${x.diferencia ? ` (${x.diferencia > 0 ? '+' : ''}${x.diferencia})` : ''}`).join('\n') || 'Sin animales.';
    dialogos.opciones(titulo, [
      { icono: 'list', texto: 'Detalle por categoría', detalle: texto, onPress: () => undefined },
      ...(borra ? [{ icono: 'trash' as const, texto: 'Borrar conteo', peligro: true, onPress: async () => (await borrarConteo(db, id), recargar(), dialogos.toast('Conteo borrado', { tipo: 'info' })) }] : []),
    ]);
  }

  return (
    <Pantalla
      encabezado={<EncabezadoApp titulo="Conteos" subtitulo="Lo contado contra lo registrado" onAtras={() => volver(router)} acciones={campo ? <BotonRedondo icono="add" etiqueta="Nuevo conteo" onPress={() => router.push('/conteo')} /> : null} />}
    >
      {error ? (
        <Aviso imagen={vacios.error} titulo="No se pudo cargar" mensaje="Inténtalo de nuevo." accion="Reintentar" iconoAccion="refresh" onAccion={recargar} />
      ) : !datos ? (
        <EsqueletoLista />
      ) : datos.length === 0 ? (
        <Aviso imagen={vacios.conteo} titulo="Sin conteos" mensaje="Cuenta los animales de un potrero por categoría y la app te dice si falta o sobra alguno." accion={campo ? 'Contar ahora' : undefined} iconoAccion="calculator-outline" onAccion={() => router.push('/conteo')} />
      ) : (
        <Aparece>
          <Hoja relleno={espacios.m}>
            {datos.map((c, i) => {
              const dif = c.contado - c.esperado;
              const titulo = `${c.potrero ?? 'Todo el campo'} · ${fechaCorta(c.fecha)}`;
              return (
                <View key={c.id}>
                  {i > 0 ? <Separador /> : null}
                  <OpcionHoja
                    icono="calculator"
                    variante={dif ? 'peligro' : 'exito'}
                    texto={titulo}
                    detalle={`${c.contado} contados de ${c.esperado}${c.hecho_por ? ` · ${c.hecho_por}` : ''}${c.nota ? ` · ${c.nota}` : ''}`}
                    derecha={<Chip texto={dif ? (dif > 0 ? `+${dif}` : String(dif)) : 'Coincide'} tono={dif ? 'peligro' : 'exito'} />}
                    onPress={() => abrir(c.id, titulo)}
                  />
                </View>
              );
            })}
          </Hoja>
        </Aparece>
      )}
    </Pantalla>
  );
}
