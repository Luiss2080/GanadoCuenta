import { useMemo, useState } from 'react';
import { View } from 'react-native';

import type { GrupoAnimales } from '../../hooks/useGrupoAnimales';
import { textoCategoria } from '../../lib/ganado';
import { espacios } from '../../ui/tokens';
import { Buscador, Hoja, OpcionHoja, Separador, TituloSeccion } from '../ui';
import { Text } from '../ui/Texto';
import { Selector } from './Selector';

const sinTildes = (t: string) => t.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
const MAXIMO = 60;

/** Elegir uno o varios animales: por lote completo o uno por uno, con buscador por caravana o marca. */
export function ElegirAnimales({ g, titulo = 'Animales', unico = false }: { g: GrupoAnimales; titulo?: string; unico?: boolean }) {
  const [q, setQ] = useState('');
  const filtrados = useMemo(() => {
    const t = sinTildes(q.trim());
    return g.visibles.filter((a) => !t || sinTildes(`${a.arete} ${a.nombre ?? ''}`).includes(t));
  }, [g.visibles, q]);
  if (!g.datos) return null;
  return (
    <Hoja relleno={espacios.l} style={{ gap: espacios.m }}>
      <TituloSeccion
        titulo={titulo}
        subtitulo={`${g.elegidos.size} ${g.elegidos.size === 1 ? 'elegido' : 'elegidos'} de ${g.visibles.length}`}
        icono="paw"
        accion={unico ? undefined : g.elegidos.size === g.visibles.length && g.visibles.length ? 'Ninguno' : 'Todos'}
        onAccion={g.elegidos.size === g.visibles.length ? g.ninguno : g.todos}
      />
      {!unico ? (
        <Selector etiqueta="Por lote" icono="albums" vacio="Todos los lotes" valor={g.lote} onCambiar={g.elegirLote} opciones={g.datos.lotes.map((l) => ({ valor: l.id, texto: l.nombre, detalle: `${l.activos} en el campo` }))} />
      ) : null}
      {g.visibles.length > 8 ? <Buscador valor={q} onCambiar={setQ} placeholder="Buscar caravana o marca" /> : null}
      {filtrados.length === 0 ? (
        <Text className="text-[13.5px] text-gris dark:text-noche-gris text-center py-[8px]">No hay animales activos aquí.</Text>
      ) : (
        <View>
          {filtrados.slice(0, MAXIMO).map((a, i) => (
            <View key={a.id}>
              {i > 0 ? <Separador /> : null}
              <OpcionHoja
                icono={a.sexo === 'H' ? 'female' : 'male'}
                variante={g.elegidos.has(a.id) ? 'acento' : 'oscuro'}
                texto={a.nombre ? `${a.arete} · ${a.nombre}` : a.arete}
                detalle={[textoCategoria(a.categoria), a.potrero, a.ultimo_peso ? `${Math.round(a.ultimo_peso)} kg` : null].filter(Boolean).join(' · ')}
                marcada={g.elegidos.has(a.id)}
                onPress={() => (unico ? g.setElegidos(new Set([a.id])) : g.alternar(a.id))}
              />
            </View>
          ))}
          {filtrados.length > MAXIMO ? <Text className="text-[12.5px] text-gris dark:text-noche-gris text-center pt-[6px]">Hay {filtrados.length - MAXIMO} más: usa el buscador o elige el lote.</Text> : null}
        </View>
      )}
    </Hoja>
  );
}
