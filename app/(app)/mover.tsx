import { useRouter } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useState } from 'react';

import { CampoFecha, ElegirAnimales, Restringido, Selector } from '../../src/components/campo';
import { Aparece, BotonDegradado, Campo, Cargando, Chips, EncabezadoApp, Hoja, Pantalla, TituloSeccion, useDialogos } from '../../src/components/ui';
import { moverAnimales } from '../../src/db/animales';
import { useGrupoAnimales } from '../../src/hooks/useGrupoAnimales';
import { hoyISO } from '../../src/lib/fechas';
import { volver } from '../../src/lib/navegacion';
import { fecha } from '../../src/lib/validacion';
import { espacios } from '../../src/ui/tokens';

type Que = 'potrero' | 'lote' | 'ambos';

/** HU-01: rotar animales de potrero o cambiarlos de lote; cada uno guarda su movimiento con desde y hacia. */
export default function Mover() {
  return (
    <Restringido accion="registrarCampo" titulo="Mover">
      <Formulario />
    </Restringido>
  );
}

function Formulario() {
  const db = useSQLiteContext();
  const router = useRouter();
  const dialogos = useDialogos();
  const hoy = hoyISO();
  const g = useGrupoAnimales();
  const [que, setQue] = useState<Que>('potrero');
  const [potrero, setPotrero] = useState<number | null>(null);
  const [lote, setLote] = useState<number | null>(null);
  const [dia, setDia] = useState(hoy);
  const [nota, setNota] = useState('');
  const [error, setError] = useState<string>();
  const [guardando, setGuardando] = useState(false);

  async function guardar() {
    const e = fecha(dia, hoy, { obligatoria: true });
    setError(e);
    if (e) return;
    if (!g.lista.length) return dialogos.avisar({ titulo: 'Elige los animales', mensaje: 'Marca el lote o los animales que vas a mover.', tipo: 'aviso' });
    if (que !== 'lote' && potrero === null && que === 'potrero') return dialogos.avisar({ titulo: 'Falta el destino', mensaje: 'Elige el potrero al que van.', tipo: 'aviso' });
    setGuardando(true);
    try {
      const destino = { ...(que !== 'lote' ? { potrero_id: potrero } : {}), ...(que !== 'potrero' ? { lote_id: lote } : {}) };
      const n = await moverAnimales(db, g.lista.map((a) => a.id), destino, dia, nota.trim() || null);
      dialogos.toast(n ? `${n} ${n === 1 ? 'animal movido' : 'animales movidos'}` : 'Ya estaban en ese lugar', { tipo: n ? 'exito' : 'info' });
      volver(router);
    } catch {
      dialogos.avisar({ titulo: 'No se pudo guardar', mensaje: 'Inténtalo de nuevo.', tipo: 'error' });
    } finally {
      setGuardando(false);
    }
  }

  return (
    <Pantalla
      encabezado={<EncabezadoApp titulo="Mover animales" subtitulo="Rotación de potrero o cambio de lote" onAtras={() => volver(router)} />}
      pie={<BotonDegradado texto={g.lista.length ? `Mover ${g.lista.length} ${g.lista.length === 1 ? 'animal' : 'animales'}` : 'Mover'} icono="swap-horizontal" onPress={guardar} cargando={guardando} />}
    >
      {!g.datos ? (
        <Cargando />
      ) : (
        <>
          <Aparece>
            <Hoja relleno={espacios.xl} style={{ gap: espacios.l }}>
              <TituloSeccion titulo="A dónde van" icono="navigate" />
              <Chips<Que> etiqueta="Qué cambia" valor={que} onCambiar={setQue} opciones={[{ valor: 'potrero', texto: 'De potrero', icono: 'leaf' }, { valor: 'lote', texto: 'De lote', icono: 'albums' }, { valor: 'ambos', texto: 'Los dos', icono: 'git-compare' }]} />
              {que !== 'lote' ? <Selector etiqueta="Potrero de destino" icono="leaf" vacio="Sin potrero" valor={potrero} onCambiar={setPotrero} opciones={g.datos.potreros.map((p) => ({ valor: p.id, texto: p.nombre, detalle: `${p.animales} animales${p.hectareas ? ` · ${p.hectareas} ha` : ''}` }))} /> : null}
              {que !== 'potrero' ? <Selector etiqueta="Lote de destino" icono="albums" vacio="Sin lote" valor={lote} onCambiar={setLote} opciones={g.datos.lotes.map((l) => ({ valor: l.id, texto: l.nombre, detalle: `${l.activos} en el campo` }))} /> : null}
              <CampoFecha etiqueta="Fecha" valor={dia} onCambiar={setDia} maximo={hoy} error={error} />
              <Campo etiqueta="Motivo (opcional)" icono="document-text-outline" placeholder="Ej.: rotación, destete" value={nota} onChangeText={setNota} />
            </Hoja>
          </Aparece>
          <Aparece indice={1}>
            <ElegirAnimales g={g} />
          </Aparece>
        </>
      )}
    </Pantalla>
  );
}
