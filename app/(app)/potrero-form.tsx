import { useLocalSearchParams, useRouter } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useEffect, useState } from 'react';

import { Restringido } from '../../src/components/campo';
import { Aparece, BotonDegradado, Campo, Chips, EncabezadoApp, FilaCampos, Hoja, Pantalla, useDialogos } from '../../src/components/ui';
import { ErrorRegla } from '../../src/db/animales';
import { guardarPotrero, obtenerPotrero } from '../../src/db/lotes';
import { volver } from '../../src/lib/navegacion';
import { hectareas, leerNumero, validarNombreYDetalle } from '../../src/lib/validacion';
import { espacios } from '../../src/ui/tokens';

const PASTOS = ['Brachiaria', 'Tanzania', 'Natural', 'Mombaza', 'Estrella'];

/** F2: crear o editar un potrero con superficie, pasto y aguada. */
export default function PotreroForm() {
  return (
    <Restringido accion="gestionarPotreros" titulo="Potrero">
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
  const [nombre, setNombre] = useState('');
  const [ha, setHa] = useState('');
  const [pasto, setPasto] = useState('');
  const [aguada, setAguada] = useState(true);
  const [notas, setNotas] = useState('');
  const [errores, setErrores] = useState<{ nombre?: string; ha?: string; notas?: string }>({});
  const [guardando, setGuardando] = useState(false);
  useEffect(() => {
    if (!editando) return;
    obtenerPotrero(db, editando).then((p) => {
      if (!p) return;
      setNombre(p.nombre);
      setHa(p.hectareas ? String(p.hectareas).replace('.', ',') : '');
      setPasto(p.pasto ?? '');
      setAguada(!!p.aguada);
      setNotas(p.notas ?? '');
    });
  }, [db, editando]);

  async function guardar() {
    const base = validarNombreYDetalle({ nombre, detalle: notas });
    const e = { nombre: base.nombre, notas: base.detalle, ha: hectareas(ha) };
    setErrores(e);
    if (Object.values(e).some(Boolean)) return;
    setGuardando(true);
    try {
      const nuevo = await guardarPotrero(db, { id: editando ?? undefined, nombre, hectareas: leerNumero(ha), pasto: pasto.trim() || null, aguada, notas: notas.trim() || null });
      dialogos.toast(editando ? 'Potrero guardado' : `Potrero «${nombre.trim()}» creado`, { tipo: 'exito' });
      if (editando) volver(router);
      else router.replace({ pathname: '/potrero/[id]', params: { id: nuevo } });
    } catch (err) {
      if (err instanceof ErrorRegla) setErrores({ nombre: err.message });
      else dialogos.avisar({ titulo: 'No se pudo guardar', mensaje: 'Inténtalo de nuevo.', tipo: 'error' });
    } finally {
      setGuardando(false);
    }
  }

  return (
    <Pantalla
      encabezado={<EncabezadoApp titulo={editando ? 'Editar potrero' : 'Nuevo potrero'} subtitulo="Con la superficie se calcula la carga" onAtras={() => volver(router)} />}
      pie={<BotonDegradado texto="Guardar potrero" icono="checkmark-circle-outline" onPress={guardar} cargando={guardando} />}
    >
      <Aparece>
        <Hoja relleno={espacios.xl} style={{ gap: espacios.l }}>
          <FilaCampos>
            <Campo etiqueta="Nombre" icono="leaf-outline" placeholder="Ej.: Norte" value={nombre} onChangeText={setNombre} error={errores.nombre} />
            <Campo etiqueta="Hectáreas (opcional)" icono="resize-outline" keyboardType="decimal-pad" placeholder="Ej.: 45" value={ha} onChangeText={setHa} error={errores.ha} />
          </FilaCampos>
          <Campo etiqueta="Pasto (opcional)" icono="nutrition-outline" placeholder="Ej.: Brachiaria" value={pasto} onChangeText={setPasto} />
          <Chips<string> etiqueta="Pastos frecuentes" valor={PASTOS.includes(pasto) ? pasto : null} onCambiar={setPasto} opciones={PASTOS.map((p) => ({ valor: p, texto: p }))} />
          <Chips<string> etiqueta="Aguada" valor={aguada ? 'si' : 'no'} onCambiar={(v) => setAguada(v === 'si')} opciones={[{ valor: 'si', texto: 'Tiene aguada', icono: 'water' }, { valor: 'no', texto: 'Sin aguada', icono: 'close-circle' }]} />
          <Campo etiqueta="Notas (opcional)" icono="document-text-outline" placeholder="Estado del alambrado, sombra…" value={notas} onChangeText={setNotas} error={errores.notas} multiline />
        </Hoja>
      </Aparece>
    </Pantalla>
  );
}
