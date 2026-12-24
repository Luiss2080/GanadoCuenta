import { useLocalSearchParams, useRouter } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useEffect, useState } from 'react';

import { Restringido } from '../../src/components/campo';
import { Aparece, BotonDegradado, Campo, EncabezadoApp, Hoja, Pantalla, useDialogos } from '../../src/components/ui';
import { ErrorRegla } from '../../src/db/animales';
import { guardarLote, obtenerLote } from '../../src/db/lotes';
import { volver } from '../../src/lib/navegacion';
import { validarNombreYDetalle, type Errores, type FormNombre } from '../../src/lib/validacion';
import { espacios } from '../../src/ui/tokens';

/** F2: crear o editar un lote de manejo (cría, recría, engorde). */
export default function LoteForm() {
  return (
    <Restringido accion="gestionarPotreros" titulo="Lote">
      <Formulario />
    </Restringido>
  );
}

function Formulario() {
  const { id } = useLocalSearchParams<{ id?: string }>();
  const editando = id ? Number(id) : null;
  const db = useSQLiteContext();
  const router = useRouter();
  const dialogos = useDialogos();
  const [f, setF] = useState<FormNombre>({ nombre: '', detalle: '' });
  const [errores, setErrores] = useState<Errores<FormNombre>>({});
  const [guardando, setGuardando] = useState(false);
  useEffect(() => {
    if (editando) obtenerLote(db, editando).then((l) => l && setF({ nombre: l.nombre, detalle: l.descripcion ?? '' }));
  }, [db, editando]);

  async function guardar() {
    const e = validarNombreYDetalle(f);
    setErrores(e);
    if (Object.values(e).some(Boolean)) return;
    setGuardando(true);
    try {
      const nuevo = await guardarLote(db, { id: editando ?? undefined, nombre: f.nombre, descripcion: f.detalle.trim() || null });
      dialogos.toast(editando ? 'Lote guardado' : `Lote «${f.nombre.trim()}» creado`, { tipo: 'exito' });
      if (editando) volver(router);
      else router.replace({ pathname: '/lote/[id]', params: { id: nuevo } });
    } catch (err) {
      if (err instanceof ErrorRegla) setErrores({ nombre: err.message });
      else dialogos.avisar({ titulo: 'No se pudo guardar', mensaje: 'Inténtalo de nuevo.', tipo: 'error' });
    } finally {
      setGuardando(false);
    }
  }

  return (
    <Pantalla
      encabezado={<EncabezadoApp titulo={editando ? 'Editar lote' : 'Nuevo lote'} subtitulo="Un grupo de animales que se manejan juntos" onAtras={() => volver(router)} />}
      pie={<BotonDegradado texto="Guardar lote" icono="checkmark-circle-outline" onPress={guardar} cargando={guardando} />}
    >
      <Aparece>
        <Hoja relleno={espacios.xl} style={{ gap: espacios.l }}>
          <Campo etiqueta="Nombre" icono="albums-outline" placeholder="Ej.: Engorde novillos 2027" value={f.nombre} onChangeText={(v) => (setF((x) => ({ ...x, nombre: v })), setErrores({}))} error={errores.nombre} />
          <Campo etiqueta="Descripción (opcional)" icono="document-text-outline" placeholder="Ej.: comprados en Montero, terminan en el Norte" value={f.detalle} onChangeText={(v) => setF((x) => ({ ...x, detalle: v }))} error={errores.detalle} multiline />
        </Hoja>
      </Aparece>
    </Pantalla>
  );
}
