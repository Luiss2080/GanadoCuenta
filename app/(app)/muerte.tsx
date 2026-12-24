import { useRouter } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useState } from 'react';

import { CampoFecha, ElegirAnimales, Restringido } from '../../src/components/campo';
import { Aparece, BotonDegradado, Campo, Cargando, Chips, EncabezadoApp, Hoja, Pantalla, TituloSeccion, useDialogos } from '../../src/components/ui';
import { ErrorRegla, registrarMuerte } from '../../src/db/animales';
import { useGrupoAnimales } from '../../src/hooks/useGrupoAnimales';
import { hoyISO } from '../../src/lib/fechas';
import { volver } from '../../src/lib/navegacion';
import { fecha, FALTA } from '../../src/lib/validacion';
import { espacios } from '../../src/ui/tokens';

const CAUSAS = ['Enfermedad', 'Parto', 'Accidente', 'Mordedura de víbora', 'Sequía o frío', 'Desconocida'];

/** HU-01: baja por muerte con causa; el animal sale del conteo y se cancelan sus alertas (RP-05). */
export default function Muerte() {
  return (
    <Restringido accion="registrarCampo" titulo="Registrar muerte">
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
  const [dia, setDia] = useState(hoy);
  const [causa, setCausa] = useState('');
  const [nota, setNota] = useState('');
  const [errores, setErrores] = useState<{ fecha?: string; causa?: string }>({});
  const [guardando, setGuardando] = useState(false);
  const animal = g.lista[0];

  async function guardar() {
    const e = { fecha: fecha(dia, hoy, { obligatoria: true }), causa: causa.trim() ? undefined : FALTA };
    setErrores(e);
    if (e.fecha || e.causa) return;
    if (!animal) return dialogos.avisar({ titulo: 'Elige el animal', mensaje: 'Marca qué animal murió.', tipo: 'aviso' });
    const ok = await dialogos.confirmar({ titulo: `¿Registrar la muerte de ${animal.arete}?`, mensaje: 'Sale del campo y se cancelan sus alertas. Su historial queda guardado.', peligro: true, textoAceptar: 'Registrar' });
    if (!ok) return;
    setGuardando(true);
    try {
      const n = await registrarMuerte(db, animal.id, { fecha: dia, causa: causa.trim(), nota: nota.trim() || null });
      dialogos.toast(`Baja de ${animal.arete} registrada${n ? ` · ${n} ${n === 1 ? 'alerta cancelada' : 'alertas canceladas'}` : ''}`, { tipo: 'info' });
      volver(router);
    } catch (err) {
      dialogos.avisar({ titulo: 'No se pudo guardar', mensaje: err instanceof ErrorRegla ? err.message : 'Inténtalo de nuevo.', tipo: 'error' });
    } finally {
      setGuardando(false);
    }
  }

  return (
    <Pantalla
      encabezado={<EncabezadoApp titulo="Registrar muerte" subtitulo="Baja del animal con su causa" onAtras={() => volver(router)} />}
      pie={<BotonDegradado texto={animal ? `Dar de baja a ${animal.arete}` : 'Dar de baja'} icono="remove-circle-outline" onPress={guardar} cargando={guardando} />}
    >
      {!g.datos ? (
        <Cargando />
      ) : (
        <>
          <Aparece>
            <Hoja relleno={espacios.xl} style={{ gap: espacios.l }}>
              <TituloSeccion titulo="Qué pasó" icono="document-text" />
              <CampoFecha etiqueta="Fecha" valor={dia} onCambiar={setDia} maximo={hoy} error={errores.fecha} />
              <Chips<string> etiqueta="Causa" valor={CAUSAS.includes(causa) ? causa : null} onCambiar={(c) => (setCausa(c), setErrores((e) => ({ ...e, causa: undefined })))} opciones={CAUSAS.map((c) => ({ valor: c, texto: c }))} />
              <Campo etiqueta="Causa" icono="alert-circle-outline" placeholder="Elige arriba o escribe" value={causa} onChangeText={setCausa} error={errores.causa} />
              <Campo etiqueta="Nota (opcional)" icono="document-text-outline" placeholder="Dónde se encontró, síntomas…" value={nota} onChangeText={setNota} multiline />
            </Hoja>
          </Aparece>
          <Aparece indice={1}>
            <ElegirAnimales g={g} titulo="Animal" unico />
          </Aparece>
        </>
      )}
    </Pantalla>
  );
}
