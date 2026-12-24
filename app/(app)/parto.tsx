import { useLocalSearchParams, useRouter } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useState } from 'react';

import { CampoFecha, Restringido } from '../../src/components/campo';
import { Aparece, Aviso, BotonContorno, BotonDegradado, Campo, Cargando, Chips, EncabezadoApp, FilaCampos, FilaDato, Hoja, Pantalla, TituloSeccion, useDialogos } from '../../src/components/ui';
import { ErrorRegla } from '../../src/db/animales';
import { cerrarSinParto, obtenerServicio, registrarParto } from '../../src/db/reproduccion';
import { useDatos } from '../../src/hooks/useDatos';
import { fechaCorta, hoyISO, relativo } from '../../src/lib/fechas';
import { MENSAJE_ARETE_REPETIDO } from '../../src/lib/ganado';
import { volver } from '../../src/lib/navegacion';
import { fecha, FALTA, leerNumero, peso } from '../../src/lib/validacion';
import { vacios } from '../../src/ui/imagenes';
import { espacios } from '../../src/ui/tokens';

type Resultado = 'parida' | 'vacia' | 'aborto';

/** HU-03: cerrar un servicio: parto con alta de la cría, o tacto vacío / aborto. */
export default function Parto() {
  return (
    <Restringido accion="registrarCampo" titulo="Parto">
      <Formulario />
    </Restringido>
  );
}

function Formulario() {
  const { servicio } = useLocalSearchParams<{ servicio: string }>();
  const id = Number(servicio);
  const db = useSQLiteContext();
  const router = useRouter();
  const dialogos = useDialogos();
  const hoy = hoyISO();
  const [resultado, setResultado] = useState<Resultado>('parida');
  const [dia, setDia] = useState(hoy);
  const [conCria, setConCria] = useState(true);
  const [arete, setArete] = useState('');
  const [sexo, setSexo] = useState<'M' | 'H'>('H');
  const [kg, setKg] = useState('');
  const [nota, setNota] = useState('');
  const [errores, setErrores] = useState<{ fecha?: string; arete?: string; kg?: string }>({});
  const [guardando, setGuardando] = useState(false);
  const { datos: s } = useDatos(() => obtenerServicio(db, id), [db, id]);

  async function guardar() {
    const cria = resultado === 'parida' && conCria;
    const e = { fecha: fecha(dia, hoy, { obligatoria: true }), arete: cria && !arete.trim() ? FALTA : undefined, kg: cria && kg.trim() ? peso(kg) : undefined };
    setErrores(e);
    if (e.fecha || e.arete || e.kg) return;
    setGuardando(true);
    try {
      if (resultado === 'parida') {
        const criaId = await registrarParto(db, id, { fecha: dia, cria: cria ? { arete, sexo, peso: leerNumero(kg) } : null, nota: nota.trim() || null });
        dialogos.toast(criaId ? `Parto registrado · ${arete.toUpperCase()} ya está en el rodeo` : 'Parto registrado', { tipo: 'exito' });
        if (criaId) return router.replace({ pathname: '/animal/[id]', params: { id: criaId } });
      } else {
        await cerrarSinParto(db, id, resultado, dia);
        dialogos.toast(resultado === 'vacia' ? 'Quedó como vacía' : 'Aborto registrado', { tipo: 'info' });
      }
      volver(router);
    } catch (err) {
      if (err instanceof ErrorRegla && err.message === MENSAJE_ARETE_REPETIDO) setErrores((x) => ({ ...x, arete: err.message }));
      else dialogos.avisar({ titulo: 'No se pudo guardar', mensaje: err instanceof ErrorRegla ? err.message : 'Inténtalo de nuevo.', tipo: 'error' });
    } finally {
      setGuardando(false);
    }
  }

  if (s === null) {
    return (
      <Pantalla encabezado={<EncabezadoApp titulo="Parto" onAtras={() => volver(router)} />}>
        <Aviso imagen={vacios.partos} titulo="No encontramos el servicio" mensaje="Puede que se haya borrado." accion="Ver partos" iconoAccion="heart-outline" onAccion={() => router.replace('/partos')} />
      </Pantalla>
    );
  }
  return (
    <Pantalla
      encabezado={<EncabezadoApp titulo={s ? `Parto de ${s.arete}` : 'Parto'} subtitulo="Cierra el servicio con lo que pasó" onAtras={() => volver(router)} />}
      pie={<BotonDegradado texto={resultado === 'parida' ? 'Registrar parto' : 'Cerrar servicio'} icono="checkmark-circle-outline" onPress={guardar} cargando={guardando} />}
    >
      {!s ? (
        <Cargando />
      ) : (
        <>
          <Aparece>
            <Hoja acento relleno={espacios.xl}>
              <FilaDato etiqueta="Servicio" valor={`${fechaCorta(s.servicio)}${s.toro ? ` · toro ${s.toro}` : s.metodo === 'inseminacion' ? ' · inseminación' : ''}`} />
              <FilaDato etiqueta="Parto probable" valor={`${fechaCorta(s.probable)} (${relativo(s.probable, hoy).toLowerCase()})`} separador={false} />
            </Hoja>
          </Aparece>
          {s.resultado !== 'pendiente' ? (
            <Aviso plano imagen={vacios.partos} mensaje="Este servicio ya está cerrado." />
          ) : (
            <Aparece indice={1}>
              <Hoja relleno={espacios.xl} style={{ gap: espacios.l }}>
                <TituloSeccion titulo="Qué pasó" icono="heart" />
                <Chips<Resultado> etiqueta="Resultado" valor={resultado} onCambiar={setResultado} opciones={[{ valor: 'parida', texto: 'Parió', icono: 'checkmark-circle' }, { valor: 'vacia', texto: 'Tacto vacía', icono: 'close-circle' }, { valor: 'aborto', texto: 'Aborto', icono: 'alert-circle' }]} />
                <CampoFecha etiqueta={resultado === 'parida' ? 'Fecha del parto' : 'Fecha'} valor={dia} onCambiar={setDia} maximo={hoy} error={errores.fecha} />
                {resultado === 'parida' ? (
                  <>
                    <Chips<string> etiqueta="La cría" valor={conCria ? 'si' : 'no'} onCambiar={(v) => setConCria(v === 'si')} opciones={[{ valor: 'si', texto: 'Dar de alta la cría', icono: 'add-circle' }, { valor: 'no', texto: 'Sin registrar', icono: 'remove-circle' }]} />
                    {conCria ? (
                      <>
                        <FilaCampos>
                          <Campo etiqueta="Caravana de la cría" icono="pricetag-outline" placeholder="Ej.: BO-2010" value={arete} onChangeText={setArete} autoCapitalize="characters" error={errores.arete} />
                          <Campo etiqueta="Peso al nacer (opcional)" icono="scale-outline" keyboardType="decimal-pad" placeholder="Ej.: 32" value={kg} onChangeText={setKg} error={errores.kg} />
                        </FilaCampos>
                        <Chips<'M' | 'H'> etiqueta="Sexo de la cría" valor={sexo} onCambiar={setSexo} opciones={[{ valor: 'H', texto: 'Ternera', icono: 'female' }, { valor: 'M', texto: 'Ternero', icono: 'male' }]} />
                      </>
                    ) : null}
                  </>
                ) : null}
                <Campo etiqueta="Nota (opcional)" icono="document-text-outline" value={nota} onChangeText={setNota} />
                <BotonContorno texto="Ver la ficha de la madre" icono="paw-outline" onPress={() => router.push({ pathname: '/animal/[id]', params: { id: s.animal_id } })} />
              </Hoja>
            </Aparece>
          )}
        </>
      )}
    </Pantalla>
  );
}
