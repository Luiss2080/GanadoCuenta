import { useRouter } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useState } from 'react';
import { View } from 'react-native';

import { Aparece, BotonContorno, BotonDegradado, EncabezadoApp, FilaDato, Hoja, Pantalla, TituloSeccion, useDialogos } from '../../src/components/ui';
import { Restringido } from '../../src/components/campo';
import { datosEstancia } from '../../src/db/ajustes';
import { exportarBase, restaurarBase } from '../../src/db/respaldo';
import { useDatos } from '../../src/hooks/useDatos';
import { compartirTexto, elegirArchivoTexto } from '../../src/lib/archivos';
import { textoCategoria, type Categoria } from '../../src/lib/ganado';
import { listarAnimales } from '../../src/db/animales';
import { aCSV } from '../../src/lib/csv';
import { hoyISO } from '../../src/lib/fechas';
import { volver } from '../../src/lib/navegacion';
import { reprogramarAvisos } from '../../src/lib/notificaciones';
import { leerRespaldo, nombreArchivoRespaldo, resumenRespaldo } from '../../src/lib/respaldo';
import { espacios } from '../../src/ui/tokens';
import { Text } from '../../src/components/ui/Texto';

export default function PantallaRespaldo() {
  return (
    <Restringido accion="respaldo" titulo="Respaldo">
      <Respaldo />
    </Restringido>
  );
}

function Respaldo() {
  const db = useSQLiteContext();
  const router = useRouter();
  const dialogos = useDialogos();
  const [ocupado, setOcupado] = useState<'json' | 'csv' | 'restaurar' | null>(null);
  const { datos, recargar } = useDatos(() => exportarBase(db), [db]);

  async function exportar() {
    setOcupado('json');
    try {
      const r = await exportarBase(db);
      await compartirTexto(nombreArchivoRespaldo(), JSON.stringify(r), 'application/json');
    } catch (e) {
      dialogos.avisar({ titulo: 'No se pudo exportar', mensaje: e instanceof Error ? e.message : 'Inténtalo de nuevo.', tipo: 'error' });
    } finally {
      setOcupado(null);
    }
  }

  async function exportarCsv() {
    setOcupado('csv');
    try {
      const animales = await listarAnimales(db, { estado: 'todos' });
      const csv = aCSV(
        ['Identificación', 'Tipo', 'Nombre', 'Sexo', 'Categoría', 'Raza', 'Nacimiento', 'Potrero', 'Lote', 'Último peso (kg)', 'Último pesaje', 'Estado'],
        animales.map((a) => [a.arete, a.ident_tipo === 'marca' ? 'Marca' : 'Caravana', a.nombre, a.sexo === 'H' ? 'Hembra' : 'Macho', textoCategoria(a.categoria as Categoria), a.raza, a.nacimiento, a.potrero, a.lote, a.ultimo_peso, a.ultimo_pesaje, a.estado]),
      );
      await compartirTexto(`ganadocuenta-animales-${hoyISO()}.csv`, csv, 'text/csv');
    } catch (e) {
      dialogos.avisar({ titulo: 'No se pudo exportar', mensaje: e instanceof Error ? e.message : 'Inténtalo de nuevo.', tipo: 'error' });
    } finally {
      setOcupado(null);
    }
  }

  async function restaurar() {
    try {
      const archivo = await elegirArchivoTexto();
      if (!archivo) return;
      const leido = leerRespaldo(archivo.texto);
      if ('error' in leido) {
        dialogos.avisar({ titulo: 'Archivo no válido', mensaje: leido.error, tipo: 'error' });
        return;
      }
      const ok = await dialogos.confirmar({
        titulo: '¿Restaurar este respaldo?',
        mensaje: `«${archivo.nombre}» trae ${resumenRespaldo(leido.respaldo)}.\n\nSe reemplazan TODOS los datos actuales de la estancia. Esta acción no se puede deshacer.`,
        tipo: 'aviso',
        peligro: true,
        textoAceptar: 'Restaurar',
      });
      if (!ok) return;
      setOcupado('restaurar');
      await restaurarBase(db, leido.respaldo);
      const c = await datosEstancia(db);
      await reprogramarAvisos(db, c.avisos);
      await recargar();
      dialogos.avisar({ titulo: 'Respaldo restaurado', mensaje: 'Los datos de la estancia son los del archivo.', tipo: 'exito' });
    } catch (e) {
      console.error(e);
      dialogos.avisar({ titulo: 'No se pudo restaurar', mensaje: 'El archivo no se pudo leer. Los datos actuales no cambiaron.', tipo: 'error' });
    } finally {
      setOcupado(null);
    }
  }

  const n = (t: keyof NonNullable<typeof datos>['tablas']) => String(datos?.tablas[t].length ?? '…');

  return (
    <Pantalla encabezado={<EncabezadoApp titulo="Respaldo" subtitulo="Que un teléfono perdido no borre tu rodeo" onAtras={() => volver(router)} />}>
      <Aparece>
        <Hoja acento relleno={espacios.xl}>
          <TituloSeccion titulo="Lo que hay en este teléfono" icono="server" />
          <View style={{ marginTop: espacios.m }}>
            <FilaDato etiqueta="Animales" valor={n('animales')} />
            <FilaDato etiqueta="Potreros" valor={n('potreros')} />
            <FilaDato etiqueta="Lotes" valor={n('lotes')} />
            <FilaDato etiqueta="Pesajes" valor={n('pesajes')} />
            <FilaDato etiqueta="Vacunas y tratamientos" valor={n('sanidad')} />
            <FilaDato etiqueta="Ventas" valor={n('ventas')} separador={false} />
          </View>
        </Hoja>
      </Aparece>
      <Aparece indice={1}>
        <Hoja relleno={espacios.xl} style={{ gap: espacios.m }}>
          <TituloSeccion titulo="Guardar una copia" subtitulo="Un archivo con toda la estancia; guárdalo en tu nube o mándalo por correo" />
          <BotonDegradado texto="Exportar respaldo (JSON)" icono="cloud-download-outline" onPress={exportar} cargando={ocupado === 'json'} />
          <BotonContorno texto="Exportar animales para planilla (CSV)" icono="grid-outline" onPress={exportarCsv} deshabilitado={!!ocupado} />
        </Hoja>
      </Aparece>
      <Aparece indice={2}>
        <Hoja relleno={espacios.xl} style={{ gap: espacios.m }}>
          <TituloSeccion titulo="Recuperar" subtitulo="En un teléfono nuevo, entra con tu cuenta y elige el archivo" />
          <BotonContorno texto={ocupado === 'restaurar' ? 'Restaurando…' : 'Restaurar desde un archivo'} icono="cloud-upload-outline" peligro onPress={restaurar} deshabilitado={!!ocupado} />
          <Text className="text-[12.5px] text-gris dark:text-noche-gris leading-[18px]">Restaurar reemplaza los datos actuales. Antes, exporta una copia por si acaso.</Text>
        </Hoja>
      </Aparece>
    </Pantalla>
  );
}
