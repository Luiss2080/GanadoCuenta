import { useRouter } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useState } from 'react';
import { View } from 'react-native';

import { CampoFecha, ElegirAnimales, Restringido } from '../../src/components/campo';
import { Aparece, BotonDegradado, Campo, Cargando, EncabezadoApp, Hoja, Pantalla, TituloSeccion, useDialogos } from '../../src/components/ui';
import { Text } from '../../src/components/ui/Texto';
import { registrarPesajes } from '../../src/db/campo';
import { useGrupoAnimales } from '../../src/hooks/useGrupoAnimales';
import { hoyISO } from '../../src/lib/fechas';
import { volver } from '../../src/lib/navegacion';
import { fecha, leerNumero, peso } from '../../src/lib/validacion';
import { espacios } from '../../src/ui/tokens';

/** HU-02: pesar uno o todo el lote en la manga; cada animal con su peso y la diferencia con el anterior. */
export default function Pesaje() {
  return (
    <Restringido accion="registrarCampo" titulo="Pesar">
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
  const [nota, setNota] = useState('');
  const [pesos, setPesos] = useState<Record<number, string>>({});
  const [errores, setErrores] = useState<Partial<Record<number | "fecha", string>>>({});
  const [guardando, setGuardando] = useState(false);

  async function guardar() {
    const e: Partial<Record<number | "fecha", string>> = { fecha: fecha(dia, hoy, { obligatoria: true }) };
    const filas: { animal_id: number; kg: number }[] = [];
    for (const a of g.lista) {
      const t = pesos[a.id] ?? '';
      if (!t.trim()) continue;
      const err = peso(t);
      if (err) e[a.id] = err;
      else filas.push({ animal_id: a.id, kg: leerNumero(t)! });
    }
    setErrores(e);
    if (Object.values(e).some(Boolean)) return;
    if (!filas.length) return dialogos.avisar({ titulo: 'Falta el peso', mensaje: 'Escribe el peso de al menos un animal.', tipo: 'aviso' });
    setGuardando(true);
    try {
      const n = await registrarPesajes(db, dia, filas, nota.trim() || null);
      dialogos.toast(`${n} ${n === 1 ? 'pesaje guardado' : 'pesajes guardados'}`, { tipo: 'exito' });
      volver(router);
    } catch {
      dialogos.avisar({ titulo: 'No se pudo guardar', mensaje: 'Inténtalo de nuevo.', tipo: 'error' });
    } finally {
      setGuardando(false);
    }
  }

  const cargados = g.lista.filter((a) => (pesos[a.id] ?? '').trim()).length;
  return (
    <Pantalla
      encabezado={<EncabezadoApp titulo="Pesar" subtitulo="Uno o todo el lote, sin señal" onAtras={() => volver(router)} />}
      pie={<BotonDegradado texto={cargados ? `Guardar ${cargados} ${cargados === 1 ? 'pesaje' : 'pesajes'}` : 'Guardar pesajes'} icono="checkmark-circle-outline" onPress={guardar} cargando={guardando} />}
    >
      {!g.datos ? (
        <Cargando />
      ) : (
        <>
          <Aparece>
            <Hoja relleno={espacios.xl} style={{ gap: espacios.l }}>
              <CampoFecha etiqueta="Fecha del pesaje" valor={dia} onCambiar={setDia} maximo={hoy} error={errores.fecha} />
              <Campo etiqueta="Nota (opcional)" icono="document-text-outline" placeholder="Ej.: balanza de la manga" value={nota} onChangeText={setNota} />
            </Hoja>
          </Aparece>
          <Aparece indice={1}>
            <ElegirAnimales g={g} />
          </Aparece>
          {g.lista.length ? (
            <Aparece indice={2}>
              <Hoja relleno={espacios.xl} style={{ gap: espacios.m }}>
                <TituloSeccion titulo="Pesos en kilos" subtitulo="Deja vacío el que no pasó por la balanza" icono="scale" />
                {g.lista.map((a) => {
                  const kg = leerNumero(pesos[a.id] ?? '');
                  const dif = kg && a.ultimo_peso ? Math.round((kg - a.ultimo_peso) * 10) / 10 : null;
                  return (
                    <View key={a.id} style={{ gap: 2 }}>
                      <Campo
                        etiqueta={a.nombre ? `${a.arete} · ${a.nombre}` : a.arete}
                        icono="scale-outline"
                        keyboardType="decimal-pad"
                        placeholder={a.ultimo_peso ? `Antes: ${Math.round(a.ultimo_peso)} kg` : 'Ej.: 320'}
                        value={pesos[a.id] ?? ''}
                        onChangeText={(t) => {
                          setPesos((p) => ({ ...p, [a.id]: t }));
                          if (errores[a.id]) setErrores((x) => ({ ...x, [a.id]: undefined }));
                        }}
                        error={errores[a.id]}
                        ayuda={dif !== null ? `${dif >= 0 ? '+' : ''}${String(dif).replace('.', ',')} kg desde el último pesaje` : undefined}
                      />
                    </View>
                  );
                })}
              </Hoja>
            </Aparece>
          ) : (
            <Text className="text-center text-[13.5px] text-gris dark:text-noche-gris">Elige el lote o los animales que vas a pesar.</Text>
          )}
        </>
      )}
    </Pantalla>
  );
}
