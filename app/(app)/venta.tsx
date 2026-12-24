import { useRouter } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useState } from 'react';

import { CampoFecha, ElegirAnimales, Restringido } from '../../src/components/campo';
import { Aparece, BotonDegradado, Campo, Cargando, EncabezadoApp, FilaCampos, Hoja, Pantalla, TituloSeccion, useDialogos } from '../../src/components/ui';
import { ErrorRegla } from '../../src/db/animales';
import { venderAnimales } from '../../src/db/dinero';
import { useGrupoAnimales } from '../../src/hooks/useGrupoAnimales';
import { hoyISO } from '../../src/lib/fechas';
import { formatearMonto } from '../../src/lib/format';
import { volver } from '../../src/lib/navegacion';
import { leerNumero, peso, validarVenta, type Errores, type FormVenta } from '../../src/lib/validacion';
import { espacios } from '../../src/ui/tokens';

/** HU-04 + RP-04: venta de uno o varios animales; el monto se reparte por peso (o en partes iguales) y no se vende dos veces. */
export default function Venta() {
  return (
    <Restringido accion="vender" titulo="Vender">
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
  const [f, setF] = useState<FormVenta>({ fecha: hoy, comprador: '', monto: '', peso: '' });
  const [pesos, setPesos] = useState<Record<number, string>>({});
  const [errores, setErrores] = useState<Errores<FormVenta> & Record<number, string | undefined>>({});
  const [guardando, setGuardando] = useState(false);
  const set = (k: keyof FormVenta) => (v: string) => {
    setF((x) => ({ ...x, [k]: v }));
    if (errores[k]) setErrores((e) => ({ ...e, [k]: undefined }));
  };

  async function guardar() {
    const e: Errores<FormVenta> & Record<number, string | undefined> = validarVenta(f, hoy);
    for (const a of g.lista) if ((pesos[a.id] ?? '').trim()) e[a.id] = peso(pesos[a.id]);
    setErrores(e);
    if (Object.values(e).some(Boolean)) return;
    if (!g.lista.length) return dialogos.avisar({ titulo: 'Elige los animales', mensaje: 'Marca qué animales se venden.', tipo: 'aviso' });
    const total = leerNumero(f.monto)!;
    const ok = await dialogos.confirmar({ titulo: `¿Vender ${g.lista.length} ${g.lista.length === 1 ? 'animal' : 'animales'}?`, mensaje: `A ${f.comprador.trim()} por ${formatearMonto(total)}. Salen del campo y se cancelan sus alertas.`, textoAceptar: 'Vender', icono: 'cash-outline' });
    if (!ok) return;
    setGuardando(true);
    try {
      await venderAnimales(db, g.lista.map((a) => a.id), { fecha: f.fecha, comprador: f.comprador.trim(), montoTotal: total, pesos: Object.fromEntries(g.lista.map((a) => [a.id, leerNumero(pesos[a.id] ?? '')])) });
      dialogos.toast('Venta registrada', { tipo: 'exito' });
      volver(router);
    } catch (err) {
      dialogos.avisar({ titulo: 'No se pudo vender', mensaje: err instanceof ErrorRegla ? err.message : 'Inténtalo de nuevo.', tipo: 'error' });
    } finally {
      setGuardando(false);
    }
  }

  const total = leerNumero(f.monto) ?? 0;
  const todosPesados = g.lista.length > 0 && g.lista.every((a) => (leerNumero(pesos[a.id] ?? '') ?? 0) > 0);
  return (
    <Pantalla
      encabezado={<EncabezadoApp titulo="Vender" subtitulo="Uno o varios animales a un comprador" onAtras={() => volver(router)} />}
      pie={<BotonDegradado texto={total && g.lista.length ? `Vender por ${formatearMonto(total)}` : 'Registrar venta'} icono="cash-outline" onPress={guardar} cargando={guardando} />}
    >
      {!g.datos ? (
        <Cargando />
      ) : (
        <>
          <Aparece>
            <Hoja relleno={espacios.xl} style={{ gap: espacios.l }}>
              <TituloSeccion titulo="Datos de la venta" icono="cash" />
              <FilaCampos>
                <Campo etiqueta="Comprador" icono="person-outline" placeholder="Ej.: frigorífico o acopiador" value={f.comprador} onChangeText={set('comprador')} error={errores.comprador} autoCapitalize="words" />
                <CampoFecha etiqueta="Fecha" valor={f.fecha} onCambiar={set('fecha')} maximo={hoy} error={errores.fecha} />
              </FilaCampos>
              <Campo
                etiqueta="Monto total en Bs"
                icono="cash-outline"
                keyboardType="decimal-pad"
                placeholder="Ej.: 9800"
                value={f.monto}
                onChangeText={set('monto')}
                error={errores.monto}
                ayuda={total && g.lista.length > 1 ? (todosPesados ? 'Se reparte según el peso de cada animal' : `Se reparte en partes iguales: ${formatearMonto(total / g.lista.length)} cada uno`) : undefined}
              />
            </Hoja>
          </Aparece>
          <Aparece indice={1}>
            <ElegirAnimales g={g} />
          </Aparece>
          {g.lista.length ? (
            <Aparece indice={2}>
              <Hoja relleno={espacios.xl} style={{ gap: espacios.m }}>
                <TituloSeccion titulo="Peso de venta (opcional)" subtitulo="Si pesas a todos, el monto se reparte por kilo" icono="scale" />
                {g.lista.map((a) => (
                  <Campo key={a.id} etiqueta={a.arete} icono="scale-outline" keyboardType="decimal-pad" placeholder={a.ultimo_peso ? `Último: ${Math.round(a.ultimo_peso)} kg` : 'Ej.: 420'} value={pesos[a.id] ?? ''} onChangeText={(t) => setPesos((p) => ({ ...p, [a.id]: t }))} error={errores[a.id]} />
                ))}
              </Hoja>
            </Aparece>
          ) : null}
        </>
      )}
    </Pantalla>
  );
}
