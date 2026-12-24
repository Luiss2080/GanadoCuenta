import { useLocalSearchParams, useRouter } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useState } from 'react';

import { CampoFecha, Restringido, Selector } from '../../src/components/campo';
import { Aparece, BotonDegradado, Campo, Cargando, Chips, EncabezadoApp, Hoja, Pantalla, TituloSeccion, useDialogos } from '../../src/components/ui';
import { Text } from '../../src/components/ui/Texto';
import { ErrorRegla, listarHembras } from '../../src/db/animales';
import { registrarServicio } from '../../src/db/reproduccion';
import { useDatos } from '../../src/hooks/useDatos';
import { fechaConDia, hoyISO } from '../../src/lib/fechas';
import { fechaProbableParto } from '../../src/lib/ganado';
import { volver } from '../../src/lib/navegacion';
import { fecha } from '../../src/lib/validacion';
import { espacios } from '../../src/ui/tokens';

type Metodo = 'natural' | 'inseminacion';

/** HU-03 + RP-03: servicio de una hembra; la app calcula el parto probable y deja la alerta. */
export default function PantallaServicio() {
  return (
    <Restringido accion="registrarCampo" titulo="Servicio">
      <Formulario />
    </Restringido>
  );
}

function Formulario() {
  const params = useLocalSearchParams<{ animal?: string }>();
  const db = useSQLiteContext();
  const router = useRouter();
  const dialogos = useDialogos();
  const hoy = hoyISO();
  const [hembra, setHembra] = useState<number | null>(params.animal ? Number(params.animal) : null);
  const [dia, setDia] = useState(hoy);
  const [metodo, setMetodo] = useState<Metodo>('natural');
  const [toro, setToro] = useState('');
  const [nota, setNota] = useState('');
  const [errores, setErrores] = useState<{ hembra?: string; fecha?: string }>({});
  const [guardando, setGuardando] = useState(false);
  const { datos } = useDatos(() => listarHembras(db), [db]);

  async function guardar() {
    const e = { hembra: hembra === null ? 'Elige la hembra' : undefined, fecha: fecha(dia, hoy, { obligatoria: true }) };
    setErrores(e);
    if (e.hembra || e.fecha) return;
    setGuardando(true);
    try {
      const probable = await registrarServicio(db, hembra!, { servicio: dia, metodo, toro: metodo === 'natural' ? toro.trim() || null : null, nota: nota.trim() || null });
      dialogos.toast(`Parto probable: ${fechaConDia(probable)}`, { tipo: 'exito' });
      volver(router);
    } catch (err) {
      dialogos.avisar({ titulo: 'No se pudo guardar', mensaje: err instanceof ErrorRegla ? err.message : 'Inténtalo de nuevo.', tipo: 'error' });
    } finally {
      setGuardando(false);
    }
  }

  return (
    <Pantalla
      encabezado={<EncabezadoApp titulo="Registrar servicio" subtitulo="Monta natural o inseminación" onAtras={() => volver(router)} />}
      pie={<BotonDegradado texto="Guardar servicio" icono="heart-outline" onPress={guardar} cargando={guardando} />}
    >
      {!datos ? (
        <Cargando />
      ) : (
        <Aparece>
          <Hoja relleno={espacios.xl} style={{ gap: espacios.l }}>
            <TituloSeccion titulo="La hembra" icono="female" />
            <Selector etiqueta="Vaca o vaquillona" icono="female" valor={hembra} onCambiar={setHembra} error={errores.hembra} opciones={datos.map((h) => ({ valor: h.id, texto: h.arete, detalle: h.nombre ?? undefined }))} />
            <CampoFecha etiqueta="Fecha del servicio" valor={dia} onCambiar={setDia} maximo={hoy} error={errores.fecha} />
            <Chips<Metodo> etiqueta="Método" valor={metodo} onCambiar={setMetodo} opciones={[{ valor: 'natural', texto: 'Monta natural', icono: 'male' }, { valor: 'inseminacion', texto: 'Inseminación', icono: 'flask' }]} />
            {metodo === 'natural' ? <Campo etiqueta="Toro (opcional)" icono="male-outline" placeholder="Caravana o nombre del toro" value={toro} onChangeText={setToro} /> : null}
            <Campo etiqueta="Nota (opcional)" icono="document-text-outline" value={nota} onChangeText={setNota} />
            {dia && !errores.fecha ? (
              <Text className="text-[13.5px] text-profundo dark:text-noche-marca font-bold">Parto probable: {fechaConDia(fechaProbableParto(dia))} (283 días).</Text>
            ) : null}
          </Hoja>
        </Aparece>
      )}
    </Pantalla>
  );
}
