import { View } from 'react-native';

import type { DatosFicha } from '../../db/ficha';
import { edad, fechaCorta, hoyISO } from '../../lib/fechas';
import { formatearPeso } from '../../lib/format';
import { gananciaDiaria, gananciaReciente, MENSAJE_UN_PESAJE, textoCategoria } from '../../lib/ganado';
import { espacios } from '../../ui/tokens';
import { GraficoBarras } from '../graficos';
import { ChipEstado, Miniatura } from '../campo';
import { Chip, FilaDato, Hoja } from '../ui';
import { Text } from '../ui/Texto';

const ORIGEN = { propio: 'Del rodeo', nacido: 'Nacido en la estancia', comprado: 'Comprado' } as const;

/** Cabecera de la ficha: ilustración, identificación, datos y la evolución del peso con su ganancia diaria (RP-02). */
export function ResumenAnimal({ d }: { d: DatosFicha }) {
  const a = d.animal;
  const hoy = hoyISO();
  const g = gananciaDiaria(d.pesajes);
  const reciente = gananciaReciente(d.pesajes);
  const barras = [...d.pesajes].reverse().slice(-6).map((p) => ({ clave: String(p.id), etiqueta: fechaCorta(p.fecha).slice(0, 5), valor: p.peso_kg }));
  return (
    <>
      <Hoja acento relleno={espacios.xl} style={{ gap: espacios.m }}>
        <View className="flex-row items-center gap-[14px]">
          <Miniatura categoria={a.categoria} tamano={76} />
          <View className="flex-1 min-w-[0px] gap-[4px]">
            <Text className="text-[12px] font-extrabold uppercase tracking-[0.5px] text-gris dark:text-noche-gris">{a.ident_tipo === 'marca' ? 'Marca a fuego' : 'Caravana'}</Text>
            <Text className="text-[24px] font-black text-tinta dark:text-noche-tinta" numberOfLines={1}>
              {a.arete}
            </Text>
            {a.nombre ? <Text className="text-[14px] text-gris dark:text-noche-gris">«{a.nombre}»</Text> : null}
          </View>
        </View>
        <View className="flex-row flex-wrap gap-[6px]">
          <ChipEstado estado={a.estado} />
          <Chip texto={textoCategoria(a.categoria)} tono="info" icono="paw" />
          <Chip texto={a.sexo === 'H' ? 'Hembra' : a.castrado ? 'Macho castrado' : 'Macho'} tono="neutro" icono={a.sexo === 'H' ? 'female' : 'male'} />
          {d.alertasPendientes ? <Chip texto={`${d.alertasPendientes} alertas`} tono="aviso" icono="notifications" /> : null}
        </View>
        <View>
          <FilaDato etiqueta="Edad" valor={a.nacimiento ? `${edad(a.nacimiento, hoy)} (${fechaCorta(a.nacimiento)})` : 'Sin fecha de nacimiento'} />
          <FilaDato etiqueta="Potrero" valor={a.potrero ?? 'Sin potrero'} />
          <FilaDato etiqueta="Lote" valor={a.lote ?? 'Sin lote'} />
          <FilaDato etiqueta="Raza y color" valor={[a.raza, a.color].filter(Boolean).join(' · ') || 'Sin dato'} />
          {a.madre ? <FilaDato etiqueta="Madre" valor={a.madre} /> : null}
          {a.sexo === 'H' ? <FilaDato etiqueta="Partos" valor={String(a.partos)} /> : null}
          <FilaDato etiqueta="Origen" valor={`${ORIGEN[a.origen] ?? a.origen}${a.alta ? ` · alta ${fechaCorta(a.alta)}` : ''}`} separador={!!a.baja || !!a.notas} />
          {a.baja ? <FilaDato etiqueta={a.estado === 'vendido' ? 'Vendido el' : 'Baja'} valor={fechaCorta(a.baja)} separador={!!a.notas} /> : null}
          {a.notas ? <Text className="pt-[10px] text-[13.5px] text-gris dark:text-noche-gris">{a.notas}</Text> : null}
        </View>
      </Hoja>

      <Hoja relleno={espacios.xl} style={{ gap: espacios.m }}>
        <View className="flex-row gap-[12px]">
          <Dato titulo="Último peso" valor={formatearPeso(a.ultimo_peso)} detalle={a.ultimo_pesaje ? fechaCorta(a.ultimo_pesaje) : 'Sin pesajes'} />
          <Dato titulo="Ganancia diaria" valor={g ? `${String(g.kgDia).replace('.', ',')} kg/día` : '—'} detalle={g ? `${g.kg > 0 ? '+' : ''}${String(g.kg).replace('.', ',')} kg en ${g.dias} días` : 'Faltan pesajes'} />
        </View>
        {g ? (
          reciente && reciente.dias !== g.dias ? <Text className="text-[13px] text-gris dark:text-noche-gris">Entre los dos últimos pesajes: {String(reciente.kgDia).replace('.', ',')} kg/día.</Text> : null
        ) : (
          <Text className="text-[13px] text-gris dark:text-noche-gris">{d.pesajes.length === 1 ? MENSAJE_UN_PESAJE : 'Pésalo dos veces en fechas distintas para ver cuánto engorda por día.'}</Text>
        )}
        {barras.length > 1 ? <GraficoBarras datos={barras} alto={150} descripcion="Pesos de los últimos pesajes en kilos" /> : null}
      </Hoja>
    </>
  );
}

function Dato({ titulo, valor, detalle }: { titulo: string; valor: string; detalle: string }) {
  return (
    <View className="flex-1 rounded-[18px] bg-marca-suave dark:bg-noche-suave p-[12px] gap-[2px]">
      <Text className="text-[12px] text-gris dark:text-noche-gris font-bold">{titulo}</Text>
      <Text className="text-[19px] font-black text-tinta dark:text-noche-tinta">{valor}</Text>
      <Text className="text-[12px] text-gris dark:text-noche-gris">{detalle}</Text>
    </View>
  );
}
