import { useLocalSearchParams } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useEffect, useMemo, useState } from 'react';

import { listarAnimales } from '../db/animales';
import { listarLotes, listarPotreros } from '../db/lotes';
import type { Animal } from '../db/tipos';
import { useDatos } from './useDatos';

/**
 * Estado común de las pantallas de trabajo en la manga (pesar, vacunar, mover, vender):
 * animales activos, filtro por lote y los elegidos. Si llega `?animal=` o `?lote=`, arranca con eso elegido.
 */
export function useGrupoAnimales(filtro?: (a: Animal) => boolean) {
  const db = useSQLiteContext();
  const params = useLocalSearchParams<{ animal?: string; lote?: string }>();
  const [lote, setLote] = useState<number | null>(params.lote ? Number(params.lote) : null);
  const [elegidos, setElegidos] = useState<Set<number>>(new Set(params.animal ? [Number(params.animal)] : []));
  const { datos, error, recargar } = useDatos(async () => {
    const [animales, lotes, potreros] = await Promise.all([listarAnimales(db), listarLotes(db), listarPotreros(db)]);
    return { animales: filtro ? animales.filter(filtro) : animales, lotes: lotes.filter((l) => !l.cerrado), potreros };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [db]);

  // Al elegir un lote por parámetro se marcan todos sus animales.
  const [inicial, setInicial] = useState(!!params.lote);
  useEffect(() => {
    if (!inicial || !datos) return;
    setElegidos(new Set(datos.animales.filter((a) => a.lote_id === lote).map((a) => a.id)));
    setInicial(false);
  }, [inicial, datos, lote]);

  const visibles = useMemo(() => (datos?.animales ?? []).filter((a) => lote === null || a.lote_id === lote), [datos, lote]);
  const lista = useMemo(() => (datos?.animales ?? []).filter((a) => elegidos.has(a.id)), [datos, elegidos]);

  function alternar(id: number) {
    setElegidos((s) => {
      const n = new Set(s);
      if (n.has(id)) n.delete(id);
      else n.add(id);
      return n;
    });
  }

  function elegirLote(id: number | null) {
    setLote(id);
    if (id !== null && datos) setElegidos(new Set(datos.animales.filter((a) => a.lote_id === id).map((a) => a.id)));
  }

  const todos = () => setElegidos(new Set(visibles.map((a) => a.id)));
  const ninguno = () => setElegidos(new Set());

  return { datos, error, recargar, lote, elegirLote, visibles, elegidos, lista, alternar, todos, ninguno, setElegidos };
}

export type GrupoAnimales = ReturnType<typeof useGrupoAnimales>;
