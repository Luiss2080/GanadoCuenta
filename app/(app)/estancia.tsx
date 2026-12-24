import { useRouter } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useEffect, useState } from 'react';

import { Restringido } from '../../src/components/campo';
import { Aparece, BotonDegradado, Campo, Chips, EncabezadoApp, Hoja, Pantalla, TituloSeccion, useDialogos } from '../../src/components/ui';
import { datosEstancia, guardarDatosEstancia } from '../../src/db/ajustes';
import { volver } from '../../src/lib/navegacion';
import { reprogramarAvisos } from '../../src/lib/notificaciones';
import { validarEstancia, type Errores, type FormEstancia } from '../../src/lib/validacion';
import { espacios } from '../../src/ui/tokens';

/** Datos de la estancia: nombre, teléfono para WhatsApp, ubicación y avisos del teléfono. */
export default function Estancia() {
  return (
    <Restringido accion="datosEstancia" titulo="Datos de la estancia">
      <Formulario />
    </Restringido>
  );
}

function Formulario() {
  const db = useSQLiteContext();
  const router = useRouter();
  const dialogos = useDialogos();
  const [f, setF] = useState<FormEstancia>({ nombre: '', telefono: '', ubicacion: '' });
  const [avisos, setAvisos] = useState(true);
  const [errores, setErrores] = useState<Errores<FormEstancia>>({});
  const [guardando, setGuardando] = useState(false);
  useEffect(() => {
    datosEstancia(db).then((d) => (setF({ nombre: d.nombre, telefono: d.telefono, ubicacion: d.ubicacion }), setAvisos(d.avisos)));
  }, [db]);
  const set = (k: keyof FormEstancia) => (v: string) => (setF((x) => ({ ...x, [k]: v })), setErrores((e) => ({ ...e, [k]: undefined })));

  async function guardar() {
    const e = validarEstancia(f);
    setErrores(e);
    if (Object.values(e).some(Boolean)) return;
    setGuardando(true);
    try {
      await guardarDatosEstancia(db, { ...f, avisos });
      await reprogramarAvisos(db, avisos).catch(() => 0);
      dialogos.toast('Guardado correctamente.', { tipo: 'exito' });
      volver(router);
    } finally {
      setGuardando(false);
    }
  }

  return (
    <Pantalla
      encabezado={<EncabezadoApp titulo="Datos de la estancia" subtitulo="Aparecen en Inicio, Ayuda y los respaldos" onAtras={() => volver(router)} />}
      pie={<BotonDegradado texto="Guardar" icono="checkmark-circle-outline" onPress={guardar} cargando={guardando} />}
    >
      <Aparece>
        <Hoja relleno={espacios.xl} style={{ gap: espacios.l }}>
          <TituloSeccion titulo="La estancia" icono="business" />
          <Campo etiqueta="Nombre" icono="business-outline" placeholder="Ej.: Estancia La Querencia" value={f.nombre} onChangeText={set('nombre')} error={errores.nombre} />
          <Campo etiqueta="Teléfono o WhatsApp (opcional)" icono="call-outline" keyboardType="phone-pad" placeholder="Ej.: 71234567" value={f.telefono} onChangeText={set('telefono')} error={errores.telefono} />
          <Campo etiqueta="Ubicación (opcional)" icono="location-outline" placeholder="Ej.: San Julián, Santa Cruz" value={f.ubicacion} onChangeText={set('ubicacion')} error={errores.ubicacion} />
          <Chips<string> etiqueta="Avisos en el teléfono" valor={avisos ? 'si' : 'no'} onCambiar={(v) => setAvisos(v === 'si')} opciones={[{ valor: 'si', texto: 'Avisarme el día antes', icono: 'notifications' }, { valor: 'no', texto: 'Sin avisos', icono: 'notifications-off' }]} />
        </Hoja>
      </Aparece>
    </Pantalla>
  );
}
