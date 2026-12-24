import { useState } from 'react';
import { View } from 'react-native';

import { hoyISO, sumarDias } from '../../lib/fechas';
import { validarAlerta, type Errores, type FormAlerta } from '../../lib/validacion';
import { BotonDegradado, Campo, HojaBase } from '../ui';
import { CampoFecha } from './CampoFecha';

/** Hoja inferior para crear un recordatorio a mano (revisar aguada, repasar alambrado…). */
export function HojaAlerta({ visible, onCerrar, onGuardar }: { visible: boolean; onCerrar: () => void; onGuardar: (f: FormAlerta) => Promise<void> }) {
  const hoy = hoyISO();
  const [f, setF] = useState<FormAlerta>({ titulo: '', fecha: sumarDias(hoy, 7), detalle: '' });
  const [errores, setErrores] = useState<Errores<FormAlerta>>({});
  const [guardando, setGuardando] = useState(false);
  const set = (k: keyof FormAlerta) => (v: string) => {
    setF((x) => ({ ...x, [k]: v }));
    if (errores[k]) setErrores((e) => ({ ...e, [k]: undefined }));
  };

  async function guardar() {
    const e = validarAlerta(f, hoy);
    setErrores(e);
    if (Object.values(e).some(Boolean)) return;
    setGuardando(true);
    await onGuardar(f);
    setGuardando(false);
    setF({ titulo: '', fecha: sumarDias(hoy, 7), detalle: '' });
  }

  return (
    <HojaBase visible={visible} titulo="Nueva alerta" onCerrar={onCerrar}>
      <View style={{ gap: 14 }}>
        <Campo etiqueta="Qué hay que hacer" icono="alarm-outline" placeholder="Ej.: revisar la aguada del Norte" value={f.titulo} onChangeText={set('titulo')} error={errores.titulo} />
        <CampoFecha etiqueta="Para cuándo" valor={f.fecha} onCambiar={set('fecha')} minimo={hoy} error={errores.fecha} />
        <Campo etiqueta="Detalle (opcional)" icono="document-text-outline" value={f.detalle} onChangeText={set('detalle')} error={errores.detalle} multiline />
        <BotonDegradado texto="Crear alerta" icono="add-circle-outline" onPress={guardar} cargando={guardando} />
      </View>
    </HojaBase>
  );
}
