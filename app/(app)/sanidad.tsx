import { useRouter } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useState } from 'react';

import { CampoFecha, ElegirAnimales, Restringido, SelectorImagen } from '../../src/components/campo';
import { Aparece, BotonDegradado, Campo, Cargando, Chips, EncabezadoApp, FilaCampos, Hoja, Pantalla, TituloSeccion, useDialogos } from '../../src/components/ui';
import { aplicarSanidad, productosUsados, TIPOS_SANIDAD, type TipoSanidad } from '../../src/db/campo';
import { useDatos } from '../../src/hooks/useDatos';
import { useGrupoAnimales } from '../../src/hooks/useGrupoAnimales';
import { hoyISO, sumarDias } from '../../src/lib/fechas';
import { formatearMonto } from '../../src/lib/format';
import { volver } from '../../src/lib/navegacion';
import { usePermiso } from '../../src/lib/sesion';
import { leerNumero, validarSanidad, type Errores, type FormSanidad } from '../../src/lib/validacion';
import { imagenSanidad } from '../../src/ui/imagenes';
import { espacios } from '../../src/ui/tokens';

const REFUERZOS = [{ valor: '0', texto: 'Sin refuerzo' }, { valor: '21', texto: '21 días' }, { valor: '30', texto: '30 días' }, { valor: '90', texto: '3 meses' }, { valor: '180', texto: '6 meses' }];

/** HU-02: vacuna, antiparasitario o tratamiento a uno o a todo el lote, con alerta del refuerzo y el costo guardado una sola vez. */
export default function Sanidad() {
  return (
    <Restringido accion="registrarCampo" titulo="Sanidad">
      <Formulario />
    </Restringido>
  );
}

function Formulario() {
  const db = useSQLiteContext();
  const router = useRouter();
  const dialogos = useDialogos();
  const dinero = usePermiso('verDinero');
  const hoy = hoyISO();
  const g = useGrupoAnimales();
  const [f, setF] = useState<FormSanidad>({ tipo: 'vacuna', producto: '', dosis: '', fecha: hoy, proxima: '', costo: '' });
  const [errores, setErrores] = useState<Errores<FormSanidad>>({});
  const [guardando, setGuardando] = useState(false);
  const { datos: usados } = useDatos(() => productosUsados(db), [db]);
  const set = (k: keyof FormSanidad) => (v: string) => {
    setF((x) => ({ ...x, [k]: v }));
    if (errores[k]) setErrores((e) => ({ ...e, [k]: undefined }));
  };

  async function guardar() {
    const e = validarSanidad(f, hoy);
    setErrores(e);
    if (Object.values(e).some(Boolean)) return;
    if (!g.lista.length) return dialogos.avisar({ titulo: 'Elige los animales', mensaje: 'Marca el lote o los animales que vas a tratar.', tipo: 'aviso' });
    setGuardando(true);
    try {
      const n = await aplicarSanidad(
        db,
        g.lista.map((a) => a.id),
        { tipo: f.tipo as TipoSanidad, producto: f.producto.trim(), dosis: f.dosis.trim() || null, fecha: f.fecha, proxima: f.proxima.trim() || null, costo: leerNumero(f.costo) ?? 0, nota: null },
        g.lote,
      );
      dialogos.toast(`${n} ${n === 1 ? 'animal tratado' : 'animales tratados'}${f.proxima ? ' · alerta del refuerzo creada' : ''}`, { tipo: 'exito' });
      volver(router);
    } catch {
      dialogos.avisar({ titulo: 'No se pudo guardar', mensaje: 'Inténtalo de nuevo.', tipo: 'error' });
    } finally {
      setGuardando(false);
    }
  }

  const dias = f.proxima ? String(Math.max(0, Math.round((Date.parse(f.proxima) - Date.parse(f.fecha)) / 86_400_000))) : '0';
  const costo = leerNumero(f.costo) ?? 0;
  return (
    <Pantalla
      encabezado={<EncabezadoApp titulo="Vacunar o tratar" subtitulo="Uno o todo el lote, con alerta del refuerzo" onAtras={() => volver(router)} />}
      pie={<BotonDegradado texto={g.lista.length ? `Aplicar a ${g.lista.length} ${g.lista.length === 1 ? 'animal' : 'animales'}` : 'Aplicar'} icono="shield-checkmark-outline" onPress={guardar} cargando={guardando} />}
    >
      {!g.datos ? (
        <Cargando />
      ) : (
        <>
          <Aparece>
            <Hoja relleno={espacios.xl} style={{ gap: espacios.l }}>
              <TituloSeccion titulo="Qué se aplica" icono="shield-checkmark" />
              <SelectorImagen
                etiqueta="Tipo"
                valor={f.tipo}
                onCambiar={set('tipo')}
                opciones={TIPOS_SANIDAD.map((t) => ({ valor: t.valor, texto: t.texto, imagen: imagenSanidad(t.valor) }))}
              />
              <Campo etiqueta="Producto" icono="flask-outline" placeholder="Ej.: Aftosa bivalente" value={f.producto} onChangeText={set('producto')} error={errores.producto} />
              {usados?.length ? <Chips<string> etiqueta="Usados antes" valor={usados.includes(f.producto) ? f.producto : null} onCambiar={set('producto')} opciones={usados.slice(0, 6).map((p) => ({ valor: p, texto: p }))} /> : null}
              <FilaCampos>
                <Campo etiqueta="Dosis (opcional)" icono="eyedrop-outline" placeholder="Ej.: 2 ml" value={f.dosis} onChangeText={set('dosis')} error={errores.dosis} />
                <CampoFecha etiqueta="Fecha de aplicación" valor={f.fecha} onCambiar={set('fecha')} maximo={hoy} error={errores.fecha} />
              </FilaCampos>
              <Chips<string> etiqueta="Refuerzo" valor={REFUERZOS.some((r) => r.valor === dias) ? dias : null} onCambiar={(d) => set('proxima')(d === '0' ? '' : sumarDias(f.fecha || hoy, Number(d)))} opciones={REFUERZOS} />
              <CampoFecha etiqueta="Fecha del refuerzo (opcional)" valor={f.proxima} onCambiar={set('proxima')} minimo={f.fecha} opcional error={errores.proxima} ayuda="Se crea una alerta para ese día" />
              {dinero ? (
                <Campo
                  etiqueta="Costo total (opcional)"
                  icono="cash-outline"
                  keyboardType="decimal-pad"
                  placeholder="Ej.: 650"
                  value={f.costo}
                  onChangeText={set('costo')}
                  error={errores.costo}
                  ayuda={costo && g.lista.length > 1 ? `${g.lote ? 'Se guarda una vez en el lote' : 'Se reparte'}: ${formatearMonto(costo / g.lista.length)} por animal` : 'Se guarda una sola vez, sin contarlo doble'}
                />
              ) : null}
            </Hoja>
          </Aparece>
          <Aparece indice={1}>
            <ElegirAnimales g={g} />
          </Aparece>
        </>
      )}
    </Pantalla>
  );
}
