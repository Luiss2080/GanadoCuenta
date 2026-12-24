import { useRouter } from 'expo-router';
import { useState } from 'react';
import { View } from 'react-native';

import { textoSanidad } from '../../db/campo';
import { textoCostoCategoria } from '../../db/dinero';
import type { DatosFicha } from '../../db/ficha';
import { fechaCorta, hoyISO, relativo } from '../../lib/fechas';
import { formatearMonto, formatearPeso } from '../../lib/format';
import { Chips, Hoja, OpcionHoja, Separador, Aviso } from '../ui';
import { Text } from '../ui/Texto';
import { espacios } from '../../ui/tokens';
import { vacios } from '../../ui/imagenes';

type Pestana = 'pesajes' | 'sanidad' | 'reproduccion' | 'historial' | 'dinero';

type Props = {
  d: DatosFicha;
  verDinero: boolean;
  onBorrarPesaje?: (id: number) => void;
  onBorrarSanidad?: (id: number) => void;
};

const RESULTADO = { pendiente: 'Preñada (en espera)', parida: 'Parida', vacia: 'Vacía', aborto: 'Aborto' } as const;

/** Pestañas de la ficha: pesajes, sanidad, reproducción (hembras), historial y dinero (solo el dueño). */
export function PestanasAnimal({ d, verDinero, onBorrarPesaje, onBorrarSanidad }: Props) {
  const router = useRouter();
  const hoy = hoyISO();
  const [p, setP] = useState<Pestana>('pesajes');
  const opciones = [
    { valor: 'pesajes' as const, texto: `Pesajes · ${d.pesajes.length}`, icono: 'scale' as const },
    { valor: 'sanidad' as const, texto: `Sanidad · ${d.sanidad.length}`, icono: 'shield-checkmark' as const },
    ...(d.animal.sexo === 'H' ? [{ valor: 'reproduccion' as const, texto: `Partos · ${d.servicios.length}`, icono: 'heart' as const }] : []),
    { valor: 'historial' as const, texto: 'Historial', icono: 'time' as const },
    ...(verDinero ? [{ valor: 'dinero' as const, texto: 'Costos y venta', icono: 'cash' as const }] : []),
  ];

  const lista = (items: React.ReactNode[], vacio: string) =>
    items.length === 0 ? <Aviso plano imagen={vacios.historial} mensaje={vacio} /> : items.map((it, i) => <View key={i}>{i > 0 ? <Separador /> : null}{it}</View>);

  return (
    <Hoja relleno={espacios.m} style={{ gap: espacios.s }}>
      <Chips<Pestana> opciones={opciones} valor={p} onCambiar={setP} etiqueta="Sección de la ficha" />
      {p === 'pesajes'
        ? lista(
            d.pesajes.map((x) => (
              <OpcionHoja key={x.id} icono="scale" texto={formatearPeso(x.peso_kg)} detalle={[fechaCorta(x.fecha), x.nota].filter(Boolean).join(' · ')} onPress={onBorrarPesaje ? () => onBorrarPesaje(x.id) : undefined} />
            )),
            'Todavía no tiene pesajes.',
          )
        : null}
      {p === 'sanidad'
        ? lista(
            d.sanidad.map((x) => (
              <OpcionHoja
                key={x.id}
                icono="shield-checkmark"
                variante={x.proxima && x.proxima < hoy ? 'peligro' : 'marca'}
                texto={`${textoSanidad(x.tipo)}: ${x.producto ?? ''}`}
                detalle={[fechaCorta(x.fecha), x.dosis, x.proxima ? `refuerzo ${relativo(x.proxima, hoy).toLowerCase()}` : null, x.nota].filter(Boolean).join(' · ')}
                onPress={onBorrarSanidad ? () => onBorrarSanidad(x.id) : undefined}
              />
            )),
            'Todavía no tiene vacunas ni tratamientos.',
          )
        : null}
      {p === 'reproduccion' ? (
        <>
          {lista(
            d.servicios.map((s) => (
              <OpcionHoja
                key={s.id}
                icono="heart"
                variante={s.resultado === 'pendiente' ? (s.probable < hoy ? 'peligro' : 'acento') : s.resultado === 'parida' ? 'exito' : 'oscuro'}
                texto={RESULTADO[s.resultado]}
                detalle={`Servicio ${fechaCorta(s.servicio)} · ${s.parto ? `parto ${fechaCorta(s.parto)}` : `probable ${fechaCorta(s.probable)}`}${s.toro ? ` · toro ${s.toro}` : s.metodo === 'inseminacion' ? ' · inseminación' : ''}`}
                onPress={s.resultado === 'pendiente' ? () => router.push({ pathname: '/parto', params: { servicio: s.id } }) : undefined}
              />
            )),
            'Sin servicios registrados.',
          )}
          {d.crias.length ? (
            <Text className="px-[8px] pt-[4px] text-[13px] text-gris dark:text-noche-gris">Crías: {d.crias.map((c) => c.arete).join(', ')}</Text>
          ) : null}
        </>
      ) : null}
      {p === 'historial'
        ? lista(
            [...d.historial].sort((a, b) => b.fecha.localeCompare(a.fecha)).slice(0, 30).map((e) => (
              <OpcionHoja key={e.id} icono="time" variante="oscuro" texto={e.titulo} detalle={[fechaCorta(e.fecha), e.detalle].filter(Boolean).join(' · ')} />
            )),
            'Sin movimientos todavía.',
          )
        : null}
      {p === 'dinero' ? (
        <>
          {d.venta ? <OpcionHoja icono="cash" variante="exito" texto={`Venta: ${formatearMonto(d.venta.monto)}`} detalle={[fechaCorta(d.venta.fecha), d.venta.comprador, d.venta.peso_kg ? formatearPeso(d.venta.peso_kg) : null].filter(Boolean).join(' · ')} /> : null}
          {lista(
            d.costos.map((c) => <OpcionHoja key={c.id} icono="receipt" variante="acento" texto={formatearMonto(c.monto)} detalle={[fechaCorta(c.fecha), textoCostoCategoria(c.categoria), c.concepto].filter(Boolean).join(' · ')} />),
            'Sin costos propios. Los costos del lote se reparten en el margen del lote.',
          )}
        </>
      ) : null}
    </Hoja>
  );
}
