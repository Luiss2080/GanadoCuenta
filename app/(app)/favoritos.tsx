import { useRouter } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { View } from 'react-native';

import { AccionesFila, Aparece, Aviso, Deslizable, EncabezadoApp, EsqueletoLista, Hoja, Pantalla, Rejilla, useDialogos } from '../../src/components/ui';
import { FilaAnimal } from '../../src/components/campo';
import { alternarFavorito, idsFavoritos } from '../../src/db/favoritos';
import { listarAnimales } from '../../src/db/animales';
import { useDatos } from '../../src/hooks/useDatos';
import { volver } from '../../src/lib/navegacion';
import { useSesion } from '../../src/lib/sesion';
import { vacios } from '../../src/ui/imagenes';
import { colores, espacios } from '../../src/ui/tokens';

export default function Favoritos() {
  const db = useSQLiteContext();
  const router = useRouter();
  const dialogos = useDialogos();
  const sesion = useSesion();
  const cuenta = sesion?.cuentaId ?? 0;
  const { datos, error, recargar } = useDatos(async () => {
    const [lista, ids] = await Promise.all([listarAnimales(db, { estado: 'todos' }), idsFavoritos(db, cuenta)]);
    return lista.filter((m) => ids.has(m.id));
  }, [db, cuenta]);

  async function quitar(id: number, nombre: string) {
    await alternarFavorito(db, cuenta, id);
    recargar();
    dialogos.toast(`${nombre} salió de favoritos`, {
      accion: 'Deshacer',
      onAccion: async () => {
        await alternarFavorito(db, cuenta, id);
        recargar();
      },
    });
  }

  return (
    <Pantalla
      encabezado={
        <EncabezadoApp
          titulo="Favoritos"
          subtitulo={datos ? `${datos.length} ${datos.length === 1 ? 'animal marcado' : 'animales marcados'} con estrella` : 'Cargando…'}
          onAtras={() => volver(router)}
        />
      }
    >
      {error ? (
        <Aviso imagen={vacios.error} titulo="No se pudo cargar" mensaje="Inténtalo de nuevo." accion="Reintentar" iconoAccion="refresh" onAccion={recargar} />
      ) : !datos ? (
        <EsqueletoLista />
      ) : datos.length === 0 ? (
        <Aparece>
          <Aviso
            imagen={vacios.favoritos}
            titulo="Sin favoritos"
            mensaje="Toca la estrella en la ficha de un animal (la vaca que vigilas, el toro padre) para tenerlo siempre a mano aquí y en el inicio."
            accion="Ver animales"
            iconoAccion="paw-outline"
            onAccion={() => router.push('/animales')}
          />
        </Aparece>
      ) : (
        <Rejilla maximo={2} separacion={espacios.m}>
          {datos.map((m, i) => (
            <Aparece key={m.id} indice={i}>
              <Hoja relleno={espacios.s}>
                <Deslizable derecha={{ icono: 'star-outline', texto: 'Quitar', color: colores.acento, onPress: () => quitar(m.id, m.arete) }}>
                  <View style={{ flexDirection: 'row', alignItems: 'center', paddingHorizontal: espacios.s }}>
                    <View style={{ flex: 1 }}>
                      <FilaAnimal a={m} onPress={() => router.push({ pathname: '/animal/[id]', params: { id: m.id } })} />
                    </View>
                    <AccionesFila acciones={[{ icono: 'star', texto: `Quitar ${m.arete} de favoritos`, color: colores.acento, onPress: () => quitar(m.id, m.arete) }]} />
                  </View>
                </Deslizable>
              </Hoja>
            </Aparece>
          ))}
        </Rejilla>
      )}
    </Pantalla>
  );
}
