import { useLocalSearchParams, useRouter } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useEffect, useState } from 'react';

import { CampoFecha, Restringido, Selector } from '../../src/components/campo';
import { Aparece, BotonDegradado, Campo, Chips, EncabezadoApp, FilaCampos, Hoja, Pantalla, TituloSeccion, useDialogos } from '../../src/components/ui';
import { ErrorRegla, crearAnimal, editarAnimal, identificacionOcupada, listarHembras, obtenerAnimal } from '../../src/db/animales';
import { listarLotes, listarPotreros } from '../../src/db/lotes';
import { useDatos } from '../../src/hooks/useDatos';
import { hoyISO } from '../../src/lib/fechas';
import { MENSAJE_ARETE_REPETIDO, type Sexo, type TipoIdentificacion } from '../../src/lib/ganado';
import { volver } from '../../src/lib/navegacion';
import { validarAnimal, type Errores, type FormAnimal } from '../../src/lib/validacion';
import { Text } from '../../src/components/ui/Texto';
import { espacios } from '../../src/ui/tokens';

const RAZAS = ['Nelore', 'Brahman', 'Criollo', 'Gyr', 'Cruza'];
type Origen = 'propio' | 'nacido' | 'comprado';

/** HU-01 / F1-T4: alta y edición de un animal con su caravana o marca (RP-01: no se repite). */
export default function AnimalForm() {
  return (
    <Restringido accion="gestionarAnimales" titulo="Animal">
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
  const hoy = hoyISO();
  const [f, setF] = useState<FormAnimal>({ arete: '', nombre: '', sexo: '', raza: '', color: '', nacimiento: '', notas: '' });
  const [tipo, setTipo] = useState<TipoIdentificacion>('caravana');
  const [castrado, setCastrado] = useState(false);
  const [origen, setOrigen] = useState<Origen>('propio');
  const [lote, setLote] = useState<number | null>(null);
  const [potrero, setPotrero] = useState<number | null>(null);
  const [madre, setMadre] = useState<number | null>(null);
  const [errores, setErrores] = useState<Errores<FormAnimal>>({});
  const [guardando, setGuardando] = useState(false);
  const { datos } = useDatos(async () => {
    const [lotes, potreros, hembras, animal] = await Promise.all([listarLotes(db), listarPotreros(db), listarHembras(db), editando ? obtenerAnimal(db, editando) : Promise.resolve(null)]);
    return { lotes, potreros, hembras, animal };
  }, [db, editando]);

  // Al editar se rellena una sola vez con lo guardado.
  const [cargado, setCargado] = useState(false);
  useEffect(() => {
    const a = datos?.animal;
    if (!a || cargado) return;
    setF({ arete: a.arete, nombre: a.nombre ?? '', sexo: a.sexo, raza: a.raza ?? '', color: a.color ?? '', nacimiento: a.nacimiento ?? '', notas: a.notas ?? '' });
    setTipo(a.ident_tipo);
    setCastrado(!!a.castrado);
    setOrigen(a.origen);
    setLote(a.lote_id);
    setPotrero(a.potrero_id);
    setMadre(a.madre_id);
    setCargado(true);
  }, [datos, cargado]);

  const cambiar = (k: keyof FormAnimal) => (v: string) => {
    setF((x) => ({ ...x, [k]: v }));
    if (errores[k]) setErrores((e) => ({ ...e, [k]: undefined }));
  };

  async function guardar() {
    const e = validarAnimal(f, hoy);
    if (!e.arete && (await identificacionOcupada(db, f.arete, editando ?? undefined))) e.arete = MENSAJE_ARETE_REPETIDO;
    setErrores(e);
    if (Object.values(e).some(Boolean)) return;
    setGuardando(true);
    const datosAnimal = {
      arete: f.arete,
      ident_tipo: tipo,
      nombre: f.nombre.trim() || null,
      sexo: f.sexo as Sexo,
      raza: f.raza.trim() || null,
      color: f.color.trim() || null,
      nacimiento: f.nacimiento.trim() || null,
      castrado: f.sexo === 'M' && castrado,
      lote_id: lote,
      potrero_id: potrero,
      madre_id: madre,
      origen,
      notas: f.notas.trim() || null,
    };
    try {
      if (editando) {
        await editarAnimal(db, editando, datosAnimal);
        dialogos.toast('Guardado correctamente.', { tipo: 'exito' });
        volver(router);
      } else {
        const nuevo = await crearAnimal(db, datosAnimal);
        dialogos.toast(`${f.arete.toUpperCase()} quedó en el rodeo`, { tipo: 'exito' });
        router.replace({ pathname: '/animal/[id]', params: { id: nuevo } });
      }
    } catch (err) {
      if (err instanceof ErrorRegla) setErrores({ arete: err.message });
      else await dialogos.avisar({ titulo: 'No se pudo guardar', mensaje: 'Inténtalo de nuevo.', tipo: 'error' });
    } finally {
      setGuardando(false);
    }
  }

  return (
    <Pantalla
      encabezado={<EncabezadoApp titulo={editando ? 'Editar animal' : 'Alta de animal'} subtitulo="Caravana o marca, sexo y dónde está" onAtras={() => volver(router)} />}
      pie={<BotonDegradado texto={editando ? 'Guardar cambios' : 'Dar de alta'} icono="checkmark-circle-outline" onPress={guardar} cargando={guardando} />}
    >
      <Aparece>
        <Hoja relleno={espacios.xl} style={{ gap: espacios.l }}>
          <TituloSeccion titulo="Identificación" icono="pricetag" />
          <Chips<TipoIdentificacion> etiqueta="Cómo se identifica" valor={tipo} onCambiar={setTipo} opciones={[{ valor: 'caravana', texto: 'Caravana', icono: 'pricetag' }, { valor: 'marca', texto: 'Marca a fuego', icono: 'flame' }]} />
          <FilaCampos>
            <Campo etiqueta={tipo === 'marca' ? 'Marca o señal' : 'Número de caravana'} icono={tipo === 'marca' ? 'flame-outline' : 'pricetag-outline'} placeholder={tipo === 'marca' ? 'Ej.: M-RS 12' : 'Ej.: BO-1007'} value={f.arete} onChangeText={cambiar('arete')} autoCapitalize="characters" error={errores.arete} ayuda="No se puede repetir en la estancia" />
            <Campo etiqueta="Nombre o apodo (opcional)" icono="happy-outline" placeholder="Ej.: Pintada" value={f.nombre} onChangeText={cambiar('nombre')} error={errores.nombre} />
          </FilaCampos>
          <Chips<'M' | 'H'> etiqueta="Sexo" valor={f.sexo === 'M' || f.sexo === 'H' ? f.sexo : null} onCambiar={cambiar('sexo')} opciones={[{ valor: 'H', texto: 'Hembra', icono: 'female' }, { valor: 'M', texto: 'Macho', icono: 'male' }]} />
          {errores.sexo ? <Text className="-mt-[10px] ml-[12px] text-peligro dark:text-noche-peligro text-[12.5px] font-semibold">{errores.sexo}</Text> : null}
          {f.sexo === 'M' ? <Chips<'no' | 'si'> etiqueta="¿Está castrado? (novillo)" valor={castrado ? 'si' : 'no'} onCambiar={(v) => setCastrado(v === 'si')} opciones={[{ valor: 'no', texto: 'Entero' }, { valor: 'si', texto: 'Castrado' }]} /> : null}
        </Hoja>
      </Aparece>

      <Aparece indice={1}>
        <Hoja relleno={espacios.xl} style={{ gap: espacios.l }}>
          <TituloSeccion titulo="Datos" icono="paw" />
          <FilaCampos>
            <Campo etiqueta="Raza" icono="ribbon-outline" placeholder="Ej.: Nelore" value={f.raza} onChangeText={cambiar('raza')} error={errores.raza} />
            <Campo etiqueta="Color o pelaje" icono="color-palette-outline" placeholder="Ej.: Blanco" value={f.color} onChangeText={cambiar('color')} error={errores.color} />
          </FilaCampos>
          <Chips<string> valor={RAZAS.includes(f.raza) ? f.raza : null} onCambiar={cambiar('raza')} opciones={RAZAS.map((r) => ({ valor: r, texto: r }))} etiqueta="Razas frecuentes" />
          <CampoFecha etiqueta="Fecha de nacimiento (opcional)" valor={f.nacimiento} onCambiar={cambiar('nacimiento')} maximo={hoy} opcional error={errores.nacimiento} ayuda="Con la fecha la app calcula la categoría (ternero, vaquillona…)" />
          <Chips<Origen> etiqueta="Origen" valor={origen} onCambiar={setOrigen} opciones={[{ valor: 'propio', texto: 'Del rodeo', icono: 'home' }, { valor: 'nacido', texto: 'Nació aquí', icono: 'heart' }, { valor: 'comprado', texto: 'Comprado', icono: 'cart' }]} />
          {origen === 'nacido' ? (
            <Selector etiqueta="Madre (opcional)" icono="female" vacio="Sin madre registrada" valor={madre} onCambiar={setMadre} opciones={(datos?.hembras ?? []).filter((h) => h.id !== editando).map((h) => ({ valor: h.id, texto: h.arete, detalle: h.nombre ?? undefined }))} />
          ) : null}
        </Hoja>
      </Aparece>

      <Aparece indice={2}>
        <Hoja relleno={espacios.xl} style={{ gap: espacios.l }}>
          <TituloSeccion titulo="Dónde está" icono="leaf" />
          <FilaCampos>
            <Selector etiqueta="Potrero" icono="leaf" vacio="Sin potrero" valor={potrero} onCambiar={setPotrero} opciones={(datos?.potreros ?? []).map((p) => ({ valor: p.id, texto: p.nombre, detalle: `${p.animales} animales` }))} />
            <Selector etiqueta="Lote" icono="albums" vacio="Sin lote" valor={lote} onCambiar={setLote} opciones={(datos?.lotes ?? []).filter((l) => !l.cerrado || l.id === lote).map((l) => ({ valor: l.id, texto: l.nombre, detalle: `${l.activos} en el campo` }))} />
          </FilaCampos>
          <Campo etiqueta="Notas (opcional)" icono="document-text-outline" placeholder="Señas particulares, manejo…" value={f.notas} onChangeText={cambiar('notas')} multiline error={errores.notas} />
        </Hoja>
      </Aparece>
    </Pantalla>
  );
}
