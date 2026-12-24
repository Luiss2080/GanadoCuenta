import { useLocalSearchParams, useRouter } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useState } from 'react';

import { CampoFecha, Restringido, Selector } from '../../src/components/campo';
import { Aparece, BotonDegradado, Campo, Cargando, Chips, EncabezadoApp, FilaCampos, Hoja, Pantalla, TituloSeccion, useDialogos } from '../../src/components/ui';
import { Text } from '../../src/components/ui/Texto';
import { listarAnimales } from '../../src/db/animales';
import { CATEGORIAS_COSTO, registrarCosto } from '../../src/db/dinero';
import { listarLotes } from '../../src/db/lotes';
import { useDatos } from '../../src/hooks/useDatos';
import { hoyISO } from '../../src/lib/fechas';
import { volver } from '../../src/lib/navegacion';
import { leerNumero, validarCosto, type Errores, type FormCosto } from '../../src/lib/validacion';
import { espacios } from '../../src/ui/tokens';

type Donde = 'lote' | 'animal';

/** HU-04 + RP-06: un costo se guarda en el lote (se reparte) o en un animal, nunca en los dos. */
export default function Costo() {
  return (
    <Restringido accion="verDinero" titulo="Costo">
      <Formulario />
    </Restringido>
  );
}

function Formulario() {
  const params = useLocalSearchParams<{ lote?: string; animal?: string }>();
  const db = useSQLiteContext();
  const router = useRouter();
  const dialogos = useDialogos();
  const hoy = hoyISO();
  const [donde, setDonde] = useState<Donde>(params.animal ? 'animal' : 'lote');
  const [lote, setLote] = useState<number | null>(params.lote ? Number(params.lote) : null);
  const [animal, setAnimal] = useState<number | null>(params.animal ? Number(params.animal) : null);
  const [f, setF] = useState<FormCosto>({ categoria: 'alimento', concepto: '', fecha: hoy, monto: '' });
  const [errores, setErrores] = useState<Errores<FormCosto> & { destino?: string }>({});
  const [guardando, setGuardando] = useState(false);
  const { datos } = useDatos(async () => ({ lotes: await listarLotes(db), animales: await listarAnimales(db) }), [db]);
  const set = (k: keyof FormCosto) => (v: string) => {
    setF((x) => ({ ...x, [k]: v }));
    if (errores[k]) setErrores((e) => ({ ...e, [k]: undefined }));
  };

  async function guardar() {
    const e: Errores<FormCosto> & { destino?: string } = validarCosto(f, hoy);
    if (donde === 'lote' ? lote === null : animal === null) e.destino = donde === 'lote' ? 'Elige el lote' : 'Elige el animal';
    setErrores(e);
    if (Object.values(e).some(Boolean)) return;
    setGuardando(true);
    try {
      await registrarCosto(db, { lote_id: donde === 'lote' ? lote : null, animal_id: donde === 'animal' ? animal : null, fecha: f.fecha, categoria: f.categoria, concepto: f.concepto.trim() || null, monto: leerNumero(f.monto)! });
      dialogos.toast('Costo guardado', { tipo: 'exito' });
      volver(router);
    } catch {
      dialogos.avisar({ titulo: 'No se pudo guardar', mensaje: 'Inténtalo de nuevo.', tipo: 'error' });
    } finally {
      setGuardando(false);
    }
  }

  return (
    <Pantalla
      encabezado={<EncabezadoApp titulo="Agregar costo" subtitulo="Se cuenta una sola vez en el margen" onAtras={() => volver(router)} />}
      pie={<BotonDegradado texto="Guardar costo" icono="checkmark-circle-outline" onPress={guardar} cargando={guardando} />}
    >
      {!datos ? (
        <Cargando />
      ) : (
        <Aparece>
          <Hoja relleno={espacios.xl} style={{ gap: espacios.l }}>
            <TituloSeccion titulo="A quién se carga" icono="git-branch" />
            <Chips<Donde> etiqueta="Dónde se guarda" valor={donde} onCambiar={setDonde} opciones={[{ valor: 'lote', texto: 'A un lote', icono: 'albums' }, { valor: 'animal', texto: 'A un animal', icono: 'paw' }]} />
            {donde === 'lote' ? (
              <Selector etiqueta="Lote" icono="albums" valor={lote} onCambiar={setLote} error={errores.destino} opciones={datos.lotes.map((l) => ({ valor: l.id, texto: l.nombre, detalle: `${l.animales} animales` }))} />
            ) : (
              <Selector etiqueta="Animal" icono="paw" valor={animal} onCambiar={setAnimal} error={errores.destino} opciones={datos.animales.map((a) => ({ valor: a.id, texto: a.arete, detalle: a.lote ?? undefined }))} />
            )}
            <Text className="text-[12.5px] text-gris dark:text-noche-gris -mt-[6px]">
              {donde === 'lote' ? 'El costo del lote se reparte en partes iguales entre sus animales al calcular el margen.' : 'Úsalo para gastos de un solo animal (un tratamiento, la compra de ese toro).'}
            </Text>
            <TituloSeccion titulo="El gasto" icono="receipt" />
            <Chips<string> etiqueta="Categoría" valor={f.categoria} onCambiar={set('categoria')} opciones={CATEGORIAS_COSTO.map((c) => ({ valor: c.valor, texto: c.texto, icono: c.icono }))} />
            <Campo etiqueta="Concepto (opcional)" icono="document-text-outline" placeholder="Ej.: 40 bolsas de sal mineral" value={f.concepto} onChangeText={set('concepto')} error={errores.concepto} />
            <FilaCampos>
              <Campo etiqueta="Monto en Bs" icono="cash-outline" keyboardType="decimal-pad" placeholder="Ej.: 1200" value={f.monto} onChangeText={set('monto')} error={errores.monto} />
              <CampoFecha etiqueta="Fecha" valor={f.fecha} onCambiar={set('fecha')} maximo={hoy} error={errores.fecha} />
            </FilaCampos>
          </Hoja>
        </Aparece>
      )}
    </Pantalla>
  );
}
