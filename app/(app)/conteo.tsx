import { useLocalSearchParams, useRouter } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useState } from 'react';
import { View } from 'react-native';

import { ContadorCategoria, Restringido, Selector } from '../../src/components/campo';
import { Aparece, BotonDegradado, Campo, Cargando, EncabezadoApp, Hoja, Pantalla, Separador, TituloSeccion, useDialogos } from '../../src/components/ui';
import { esperadoEn, guardarConteo } from '../../src/db/conteos';
import { listarPotreros } from '../../src/db/lotes';
import { useDatos } from '../../src/hooks/useDatos';
import { hoyISO } from '../../src/lib/fechas';
import { CATEGORIAS, pluralCategoria, type Categoria } from '../../src/lib/ganado';
import { volver } from '../../src/lib/navegacion';
import { useSesion } from '../../src/lib/sesion';
import { espacios } from '../../src/ui/tokens';

/** HU-05: conteo por categoría en el potrero, comparado con lo registrado. */
export default function Conteo() {
  return (
    <Restringido accion="registrarCampo" titulo="Conteo">
      <Formulario />
    </Restringido>
  );
}

function Formulario() {
  const params = useLocalSearchParams<{ potrero?: string }>();
  const db = useSQLiteContext();
  const router = useRouter();
  const dialogos = useDialogos();
  const sesion = useSesion();
  const [potrero, setPotrero] = useState<number | null>(params.potrero ? Number(params.potrero) : null);
  const [contado, setContado] = useState<Partial<Record<Categoria, number>>>({});
  const [nota, setNota] = useState('');
  const [guardando, setGuardando] = useState(false);
  const { datos } = useDatos(async () => ({ potreros: await listarPotreros(db), esperado: await esperadoEn(db, potrero) }), [db, potrero]);

  async function guardar() {
    const total = Object.values(contado).reduce((s, n) => s + (n ?? 0), 0);
    if (!total && !(await dialogos.confirmar({ titulo: '¿No contaste ningún animal?', mensaje: 'Se guarda el conteo en cero y todo lo registrado figura como faltante.', textoAceptar: 'Guardar igual' }))) return;
    setGuardando(true);
    try {
      const r = await guardarConteo(db, { fecha: hoyISO(), potrero_id: potrero, contado, nota: nota.trim() || null, hecho_por: sesion?.nombre ?? '' });
      const malas = r.diferencias.filter((d) => d.diferencia !== 0);
      await dialogos.avisar({
        titulo: malas.length ? 'Hay diferencias' : 'El conteo coincide',
        mensaje: malas.length ? malas.map((d) => `${pluralCategoria(d.categoria)}: ${d.diferencia > 0 ? `sobran ${d.diferencia}` : `faltan ${-d.diferencia}`}`).join('\n') + '\n\nQuedó anotado para revisarlo.' : 'Contaste lo mismo que dice la app.',
        tipo: malas.length ? 'aviso' : 'exito',
      });
      volver(router);
    } catch {
      dialogos.avisar({ titulo: 'No se pudo guardar', mensaje: 'Inténtalo de nuevo.', tipo: 'error' });
    } finally {
      setGuardando(false);
    }
  }

  const total = Object.values(contado).reduce((s, n) => s + (n ?? 0), 0);
  const esperadoTotal = datos ? Object.values(datos.esperado).reduce((s, n) => s + n, 0) : 0;
  return (
    <Pantalla
      encabezado={<EncabezadoApp titulo="Contar en el campo" subtitulo="Por categoría, sin señal" onAtras={() => volver(router)} />}
      pie={<BotonDegradado texto={`Guardar conteo · ${total} de ${esperadoTotal}`} icono="checkmark-circle-outline" onPress={guardar} cargando={guardando} />}
    >
      {!datos ? (
        <Cargando />
      ) : (
        <>
          <Aparece>
            <Hoja relleno={espacios.xl} style={{ gap: espacios.l }}>
              <Selector etiqueta="Dónde cuentas" icono="leaf" vacio="Todo el campo" valor={potrero} onCambiar={setPotrero} opciones={datos.potreros.map((p) => ({ valor: p.id, texto: p.nombre, detalle: `${p.animales} registrados` }))} />
              <Campo etiqueta="Nota (opcional)" icono="document-text-outline" placeholder="Ej.: el alambrado del fondo está cortado" value={nota} onChangeText={setNota} />
            </Hoja>
          </Aparece>
          <Aparece indice={1}>
            <Hoja relleno={espacios.xl}>
              <TituloSeccion titulo="Cuenta lo que ves" subtitulo="Toca + por cada animal" icono="calculator" />
              {CATEGORIAS.map((c, i) => (
                <View key={c.valor}>
                  {i > 0 ? <Separador /> : null}
                  <ContadorCategoria texto={c.plural} esperado={datos.esperado[c.valor] ?? 0} valor={contado[c.valor] ?? 0} onCambiar={(n) => setContado((x) => ({ ...x, [c.valor]: n }))} />
                </View>
              ))}
            </Hoja>
          </Aparece>
        </>
      )}
    </Pantalla>
  );
}
