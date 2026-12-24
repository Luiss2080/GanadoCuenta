import { useRouter } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { View } from 'react-native';

import { Restringido } from '../../src/components/campo';
import { Aparece, Aviso, BotonRedondo, EncabezadoApp, EsqueletoLista, FilaDato, Hoja, OpcionHoja, Pantalla, Separador, useDialogos } from '../../src/components/ui';
import { anularVenta, ultimasVentas } from '../../src/db/dinero';
import { useDatos } from '../../src/hooks/useDatos';
import { fechaCorta, hoyISO } from '../../src/lib/fechas';
import { formatearMonto, formatearPeso } from '../../src/lib/format';
import { volver } from '../../src/lib/navegacion';
import { usePermiso } from '../../src/lib/sesion';
import { vacios } from '../../src/ui/imagenes';
import { espacios } from '../../src/ui/tokens';

/** HU-04: ventas registradas; una venta cargada por error se anula y el animal vuelve al campo. */
export default function Ventas() {
  return (
    <Restringido accion="verDinero" titulo="Ventas">
      <Lista />
    </Restringido>
  );
}

function Lista() {
  const db = useSQLiteContext();
  const router = useRouter();
  const dialogos = useDialogos();
  const vende = usePermiso('vender');
  const { datos, recargar } = useDatos(() => ultimasVentas(db, 200), [db]);
  const total = (datos ?? []).reduce((s, v) => s + v.monto, 0);
  const kilos = (datos ?? []).reduce((s, v) => s + (v.peso_kg ?? 0), 0);

  function abrir(id: number, arete: string, animalId: number) {
    dialogos.opciones(`Venta de ${arete}`, [
      { icono: 'paw', texto: 'Ver ficha del animal', onPress: () => router.push({ pathname: '/animal/[id]', params: { id: animalId } }) },
      ...(vende ? [{ icono: 'arrow-undo' as const, texto: 'Anular venta', detalle: 'El animal vuelve al campo', peligro: true, onPress: async () => {
        if (!(await dialogos.confirmar({ titulo: '¿Anular esta venta?', mensaje: `${arete} vuelve a estar activo en el campo.`, peligro: true, textoAceptar: 'Anular' }))) return;
        await anularVenta(db, id, hoyISO());
        recargar();
        dialogos.toast('Venta anulada', { tipo: 'info' });
      } }] : []),
    ]);
  }

  return (
    <Pantalla encabezado={<EncabezadoApp titulo="Ventas" subtitulo={datos ? `${datos.length} animales vendidos` : 'Cargando…'} onAtras={() => volver(router)} acciones={vende ? <BotonRedondo icono="add" etiqueta="Nueva venta" onPress={() => router.push('/venta')} /> : null} />}>
      {!datos ? (
        <EsqueletoLista />
      ) : datos.length === 0 ? (
        <Aviso imagen={vacios.ventas} titulo="Sin ventas" mensaje="Cuando vendas animales, aquí ves a quién, cuándo y por cuánto." accion={vende ? 'Registrar venta' : undefined} iconoAccion="cash-outline" onAccion={() => router.push('/venta')} />
      ) : (
        <>
          <Aparece>
            <Hoja acento relleno={espacios.xl}>
              <FilaDato etiqueta="Total vendido" valor={formatearMonto(total)} />
              <FilaDato etiqueta="Kilos vendidos" valor={kilos ? formatearPeso(kilos) : 'Sin pesar'} separador={false} />
            </Hoja>
          </Aparece>
          <Aparece indice={1}>
            <Hoja relleno={espacios.m}>
              {datos.map((v, i) => (
                <View key={v.id}>
                  {i > 0 ? <Separador /> : null}
                  <OpcionHoja icono="cash" variante="exito" texto={`${v.arete} · ${formatearMonto(v.monto)}`} detalle={[fechaCorta(v.fecha), v.comprador, v.peso_kg ? formatearPeso(v.peso_kg) : null].filter(Boolean).join(' · ')} onPress={() => abrir(v.id, v.arete, v.animal_id)} />
                </View>
              ))}
            </Hoja>
          </Aparece>
        </>
      )}
    </Pantalla>
  );
}
