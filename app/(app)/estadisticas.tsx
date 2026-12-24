import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useState } from 'react';
import { RefreshControl, StyleSheet, View } from 'react-native';

import { Anillo, GraficoBarras, GraficoDona, type Porcion } from '../../src/components/graficos';
import { Aparece, Aviso, BotonRedondo, Cargando, Contador, EncabezadoApp, Hoja, IconoMarca, Pantalla, Rejilla, TituloSeccion, useDialogos } from '../../src/components/ui';
import { datosEstadisticas } from '../../src/db/estadisticas';
import { useDatos } from '../../src/hooks/useDatos';
import { compartirTexto } from '../../src/lib/compartir';
import { contarPorMes, sumarPorMes, tasaPrenez } from '../../src/lib/estadisticas';
import { hoyISO } from '../../src/lib/fechas';
import { formatearMontoCorto } from '../../src/lib/format';
import { CATEGORIAS, contarPorCategoria, unidadesAnimales } from '../../src/lib/ganado';
import { volver } from '../../src/lib/navegacion';
import { usePermiso } from '../../src/lib/sesion';
import { vacios } from '../../src/ui/imagenes';
import { useDisposicion } from '../../src/ui/responsivo';
import { colores, espacios } from '../../src/ui/tokens';
import { Text } from '../../src/components/ui/Texto';

const COLOR_CATEGORIA = ['#3F6212', '#65A30D', '#A3E635', '#D97706', '#F59E0B', '#92400E', '#4D7C0F', '#1F3A0B'];

type Periodo = 3 | 6 | 12;

export default function Estadisticas() {
  const db = useSQLiteContext();
  const router = useRouter();
  const dialogos = useDialogos();
  const dinero = usePermiso('verDinero');
  const hoy = hoyISO();
  const { tablet } = useDisposicion();
  const [meses, setMeses] = useState<Periodo>(6);
  const [refrescando, setRefrescando] = useState(false);
  const { datos, error, recargar } = useDatos(() => datosEstadisticas(db), [db]);

  if (error) {
    return (
      <Pantalla encabezado={<EncabezadoApp titulo="Estadísticas" onAtras={() => volver(router)} />}>
        <Aviso imagen={vacios.error} titulo="No se pudo cargar" mensaje="Inténtalo de nuevo." accion="Reintentar" iconoAccion="refresh" onAccion={recargar} />
      </Pantalla>
    );
  }

  const cats = datos ? datos.animales.map((a) => a.categoria) : [];
  const conteo = contarPorCategoria(cats);
  const porciones: Porcion[] = CATEGORIAS.filter((c) => conteo[c.valor]).map((c, i) => ({ clave: c.valor, etiqueta: c.plural, valor: conteo[c.valor], color: COLOR_CATEGORIA[i % COLOR_CATEGORIA.length] }));
  const prenez = datos ? tasaPrenez(datos.servicios) : 0;
  const fechas = (tipo: string) => (datos?.eventos ?? []).filter((e) => e.tipo === tipo).map((e) => e.fecha);
  const nacimientos = contarPorMes(fechas('nacimiento'), hoy, meses);
  const muertes = contarPorMes(fechas('muerte'), hoy, meses);
  const ventasMes = sumarPorMes(datos?.ventas ?? [], hoy, meses);
  const ua = unidadesAnimales(cats);
  const totalVentas = (datos?.ventas ?? []).reduce((s, v) => s + v.monto, 0);
  const totalCostos = (datos?.costos ?? []).reduce((s, v) => s + v.monto, 0);

  function periodo() {
    dialogos.opciones('Período de los gráficos', ([3, 6, 12] as Periodo[]).map((n) => ({ icono: 'calendar', texto: `Últimos ${n} meses`, marcada: meses === n, onPress: () => setMeses(n) })));
  }

  async function compartir() {
    if (!datos) return;
    const texto = [
      'Resumen del rodeo (GanadoCuenta)',
      `Animales en el campo: ${datos.animales.length} (${String(ua).replace('.', ',')} UA)`,
      ...porciones.map((p) => `${p.etiqueta}: ${p.valor}`),
      `Preñez de los servicios cerrados: ${prenez} %`,
      datos.gananciaPromedio != null ? `Ganancia diaria promedio: ${String(datos.gananciaPromedio).replace('.', ',')} kg/día` : null,
      dinero ? `Ventas: ${formatearMontoCorto(totalVentas)} · Costos: ${formatearMontoCorto(totalCostos)}` : null,
    ].filter(Boolean).join('\n');
    const r = await compartirTexto(texto, 'Resumen del rodeo');
    if (r === 'copiado') dialogos.toast('Resumen copiado para pegar donde quieras', { tipo: 'info' });
  }

  return (
    <Pantalla
      refreshControl={<RefreshControl refreshing={refrescando} tintColor={colores.secundario} colors={[colores.secundario]} onRefresh={async () => (setRefrescando(true), await recargar(), setRefrescando(false))} />}
      encabezado={
        <EncabezadoApp
          titulo="Estadísticas"
          subtitulo="El rodeo en números"
          onAtras={() => volver(router)}
          acciones={
            <>
              <BotonRedondo icono="calendar-outline" etiqueta="Elegir período" onPress={periodo} />
              <BotonRedondo icono="share-social-outline" etiqueta="Compartir resumen" onPress={compartir} />
            </>
          }
        />
      }
    >
      {!datos ? (
        <Cargando />
      ) : datos.animales.length === 0 ? (
        <Aviso imagen={vacios.animales} titulo="Sin datos todavía" mensaje="Cuando cargues animales, pesajes y partos, aquí vas a ver los gráficos del rodeo." />
      ) : (
        <>
          <Aparece>
            <Rejilla columnas={tablet ? 4 : 2} maximo={4} separacion={espacios.m}>
              <Tarjeta icono="paw" titulo="Animales en el campo" valor={datos.animales.length} />
              <Tarjeta icono="speedometer" titulo="Unidades animales" valor={Math.round(ua)} variante="oscuro" />
              <Tarjeta icono="heart" titulo="Nacimientos" valor={fechas('nacimiento').length} variante="acento" />
              {dinero ? (
                <Tarjeta icono="cash" titulo="Vendidos" valor={datos.ventas.length} detalle={formatearMontoCorto(totalVentas)} variante="exito" />
              ) : (
                <Tarjeta icono="remove-circle" titulo="Muertes" valor={fechas('muerte').length} variante="exito" />
              )}
            </Rejilla>
          </Aparece>

          <Rejilla maximo={2}>
            <Aparece indice={1}>
              <Hoja relleno={espacios.xl} style={estilos.bloque}>
                <TituloSeccion titulo="Existencias por categoría" subtitulo="Lo que hay hoy en el campo" icono="pie-chart" />
                <GraficoDona datos={porciones} centro={String(datos.animales.length)} subtitulo="animales" descripcion="Animales por categoría" />
              </Hoja>
            </Aparece>

            <Aparece indice={2}>
              <Hoja relleno={espacios.xl} style={estilos.bloque}>
                <TituloSeccion titulo="Preñez y engorde" subtitulo="Servicios cerrados y pesajes" icono="heart" />
                <View className="flex-row items-center gap-[20px]">
                  <Anillo porcentaje={prenez} etiqueta="Porcentaje de preñez" />
                  <View style={{ flex: 1, gap: 8 }}>
                    <Dato icono="checkmark-circle" color={colores.exito} texto="Paridas" valor={datos.servicios.filter((r) => r === 'parida').length} />
                    <Dato icono="hourglass" color={colores.aviso} texto="Preñadas en espera" valor={datos.servicios.filter((r) => r === 'pendiente').length} />
                    <Dato icono="close-circle" color={colores.peligro} texto="Vacías o abortos" valor={datos.servicios.filter((r) => r === 'vacia' || r === 'aborto').length} />
                  </View>
                </View>
                <Text className="text-[13.5px] text-gris dark:text-noche-gris">
                  {datos.gananciaPromedio != null ? `Ganancia diaria promedio del rodeo: ${String(datos.gananciaPromedio).replace('.', ',')} kg/día.` : 'Pesa dos veces los animales para ver la ganancia diaria promedio.'}
                </Text>
              </Hoja>
            </Aparece>

            <Aparece indice={3}>
              <Hoja relleno={espacios.xl} style={estilos.bloque}>
                <TituloSeccion titulo="Nacimientos y muertes" subtitulo={`Últimos ${meses} meses`} icono="bar-chart" accion="Período" onAccion={periodo} />
                <GraficoBarras datos={nacimientos.map((n, i) => ({ ...n, parte: Math.min(n.valor, muertes[i]?.valor ?? 0) }))} descripcion="Nacimientos por mes; la parte oscura son las muertes del mes" />
                <Text className="text-[12.5px] text-gris dark:text-noche-gris">Muertes en el período: {muertes.reduce((s, m) => s + m.valor, 0)}.</Text>
              </Hoja>
            </Aparece>

            {dinero ? (
              <Aparece indice={4}>
                <Hoja relleno={espacios.xl} style={estilos.bloque}>
                  <TituloSeccion titulo="Ventas por mes" subtitulo={`Costos registrados: ${formatearMontoCorto(totalCostos)}`} icono="trending-up" />
                  <GraficoBarras datos={ventasMes} descripcion="Monto vendido por mes" color={['#F59E0B', '#B45309']} />
                </Hoja>
              </Aparece>
            ) : (
              <Aparece indice={4}>
                <Hoja relleno={espacios.xl} style={estilos.bloque}>
                  <TituloSeccion titulo="Peso promedio por lote" subtitulo="Último pesaje de cada animal" icono="scale" />
                  <GraficoBarras datos={datos.porLote.map((l) => ({ clave: l.lote, etiqueta: l.lote.slice(0, 10), valor: Math.round(l.promedio) }))} descripcion="Peso promedio por lote en kilos" />
                </Hoja>
              </Aparece>
            )}
          </Rejilla>
        </>
      )}
    </Pantalla>
  );
}

function Tarjeta({ icono, titulo, valor, detalle, variante = 'marca' }: { icono: keyof typeof Ionicons.glyphMap; titulo: string; valor: number; detalle?: string; variante?: 'marca' | 'acento' | 'oscuro' | 'exito' }) {
  return (
    <Hoja relleno={espacios.l} style={estilos.tarjeta}>
      <IconoMarca icono={icono} tamano={40} variante={variante} />
      <Contador valor={valor} style={estilos.numero} accessibilityLabel={`${titulo}: ${valor}`} />
      <Text className="text-[13.5px] text-gris dark:text-noche-gris">{titulo}</Text>
      {detalle ? <Text className="text-[12.5px] font-extrabold text-exito-oscuro dark:text-noche-exito-texto">{detalle}</Text> : null}
    </Hoja>
  );
}

function Dato({ icono, color, texto, valor }: { icono: keyof typeof Ionicons.glyphMap; color: string; texto: string; valor: number }) {
  return (
    <View className="flex-row items-center gap-[8px]">
      <Ionicons name={icono} size={20} color={color} />
      <Text className="text-[13.5px] text-gris dark:text-noche-gris" style={{ flex: 1 }}>{texto}</Text>
      <Contador valor={valor} style={estilos.valor} />
    </View>
  );
}

const estilos = StyleSheet.create({
  bloque: { gap: espacios.l },
  tarjeta: { gap: 4, minHeight: 130 },
  numero: { fontSize: 28, fontWeight: '900', marginTop: 6 },
  valor: { fontSize: 16, fontWeight: '900' },
});
