import { useRouter } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useState } from 'react';
import { Image, Pressable, RefreshControl, View } from 'react-native';

import { FilaAlerta, Miniatura } from '../../../src/components/campo';
import { cargarInicio } from '../../../src/components/inicio/cargarInicio';
import { estilosInicio as estilos } from '../../../src/components/inicio/estilos';
import { Pastilla } from '../../../src/components/inicio/Pastilla';
import { AccesoRapido, Aparece, Avatar, Aviso, BotonRedondo, Cargando, Contador, EncabezadoApp, Hoja, OpcionHoja, Pantalla, Separador, TituloSeccion, useDialogos } from '../../../src/components/ui';
import { Text } from '../../../src/components/ui/Texto';
import { useDatos } from '../../../src/hooks/useDatos';
import { useFotoPerfil } from '../../../src/hooks/useFotoPerfil';
import { fechaConDia, fechaCorta, hoyISO, relativo } from '../../../src/lib/fechas';
import { saludoPorHora } from '../../../src/lib/format';
import { CATEGORIAS } from '../../../src/lib/ganado';
import { etiquetaRol } from '../../../src/lib/roles';
import { cerrarSesion, usePermiso, useSesion } from '../../../src/lib/sesion';
import { marca, vacios } from '../../../src/ui/imagenes';
import { colores, espacios } from '../../../src/ui/tokens';

export default function Inicio() {
  const db = useSQLiteContext();
  const router = useRouter();
  const dialogos = useDialogos();
  const sesion = useSesion();
  const alta = usePermiso('gestionarAnimales');
  const dinero = usePermiso('verDinero');
  const hoy = hoyISO();
  const foto = useFotoPerfil();
  const [refrescando, setRefrescando] = useState(false);
  const { datos, error, recargar } = useDatos(() => cargarInicio(db, hoy, sesion), [db, hoy, sesion]);

  async function salir() {
    const ok = await dialogos.confirmar({ titulo: '¿Cerrar sesión?', mensaje: 'Los datos quedan guardados en este teléfono.', icono: 'log-out-outline' });
    if (ok) await cerrarSesion();
  }

  const nombre = sesion?.nombre ?? '';
  const vacio = datos !== null && datos.animales.length === 0;

  return (
    <Pantalla
      conBarraInferior
      solape={36}
      refreshControl={
        <RefreshControl
          refreshing={refrescando}
          tintColor={colores.secundario}
          colors={[colores.secundario]}
          onRefresh={async () => {
            setRefrescando(true);
            await recargar();
            setRefrescando(false);
          }}
        />
      }
      encabezado={
        <EncabezadoApp
          solape={36}
          izquierda={
            <Pressable onPress={() => router.push('/perfil')} accessibilityRole="button" accessibilityLabel="Mi perfil">
              <Avatar nombre={nombre || '?'} foto={foto} tamano={52} claro />
            </Pressable>
          }
          antetitulo={`${saludoPorHora(new Date().getHours())} · @${sesion?.usuario ?? ''}`}
          titulo={nombre}
          subtitulo={sesion ? `${etiquetaRol(sesion.rol)} · ${datos?.estancia.nombre ?? ''}` : undefined}
          acciones={
            <>
              <BotonRedondo icono="notifications-outline" etiqueta="Avisos" contador={datos?.noLeidos} onPress={() => router.push('/notificaciones')} />
              <BotonRedondo icono="log-out-outline" etiqueta="Cerrar sesión" onPress={salir} />
            </>
          }
        />
      }
    >
      {error ? (
        <Aviso imagen={vacios.error} titulo="No se pudo cargar" mensaje="Revisa el espacio del teléfono e inténtalo de nuevo." accion="Reintentar" iconoAccion="refresh" onAccion={recargar} />
      ) : !datos ? (
        <Cargando />
      ) : (
        <>
          <Aparece>
            <Hoja acento relleno={espacios.xl} style={{ gap: espacios.m }}>
              <View className="flex-row items-center gap-[12px]">
                <Image source={marca.icono} style={estilos.logo} accessibilityIgnoresInvertColors />
                <View style={{ flex: 1 }}>
                  <Text className="text-[20px] font-black text-tinta dark:text-noche-tinta" numberOfLines={1}>
                    {datos.estancia.nombre}
                  </Text>
                  <Text className="text-[13.5px] text-gris dark:text-noche-gris">{fechaConDia(hoy).replace(/^./, (c) => c.toUpperCase())}</Text>
                </View>
              </View>
              <View className="flex-row items-center gap-[12px]">
                <Contador valor={datos.animales.length} style={estilos.numero} accessibilityLabel={`${datos.animales.length} animales en el campo`} />
                <Text className="text-[15px] font-bold text-gris dark:text-noche-gris leading-[20px]">
                  animales{'\n'}en el campo
                </Text>
              </View>
              <View className="flex-row gap-[8px] flex-wrap">
                <Pastilla icono="alert-circle" color={colores.peligro} etiqueta="Atrasadas" valor={datos.cuenta.vencidas} onPress={() => router.push('/alertas')} />
                <Pastilla icono="time" color={colores.aviso} etiqueta="7 días" valor={datos.cuenta.proximas} onPress={() => router.push('/alertas')} />
                <Pastilla icono="heart" color={colores.acento} etiqueta="Partos 30 días" valor={datos.partos.length} onPress={() => router.push('/partos')} />
              </View>
            </Hoja>
          </Aparece>

          <Aparece indice={1} className="flex-row gap-[12px]">
            <AccesoRapido icono="scale" titulo="Pesar" subtitulo="uno o el lote" onPress={() => router.push('/pesaje')} />
            <AccesoRapido icono="shield-checkmark" titulo="Vacunar" subtitulo="o tratar" onPress={() => router.push('/sanidad')} />
            <AccesoRapido icono="heart" titulo="Partos" subtitulo="calendario" variante="acento" onPress={() => router.push('/partos')} />
          </Aparece>
          <Aparece indice={2} className="flex-row gap-[12px]">
            <AccesoRapido icono="swap-horizontal" titulo="Mover" subtitulo="potrero o lote" variante="oscuro" onPress={() => router.push('/mover')} />
            <AccesoRapido icono="calculator" titulo="Contar" subtitulo="por categoría" variante="oscuro" onPress={() => router.push('/conteo')} />
            {dinero ? (
              <AccesoRapido icono="albums" titulo="Lotes" subtitulo="y margen" variante="oscuro" onPress={() => router.push('/lotes')} />
            ) : (
              <AccesoRapido icono="notifications" titulo="Alertas" subtitulo="del campo" variante="oscuro" onPress={() => router.push('/alertas')} />
            )}
          </Aparece>
          <Aparece indice={2} className="flex-row gap-[12px]">
            <AccesoRapido icono="bar-chart" titulo="Estadísticas" subtitulo="con gráficos" onPress={() => router.push('/estadisticas')} />
            <AccesoRapido icono="time" titulo="Historial" subtitulo="del rodeo" onPress={() => router.push('/historial')} />
            <AccesoRapido icono="help-buoy" titulo="Ayuda" subtitulo="y reclamos" variante="acento" onPress={() => router.push('/ayuda')} />
          </Aparece>

          {vacio ? (
            <Aparece indice={3}>
              <Aviso
                imagen={vacios.animales}
                titulo="¡Bienvenido a GanadoCuenta!"
                mensaje={alta ? 'Empieza cargando tus potreros y el primer animal con su caravana o su marca. Todo se guarda en el teléfono, sin señal.' : 'Todavía no hay animales cargados en esta estancia. El dueño o el capataz los dan de alta.'}
                accion={alta ? 'Dar de alta mi primer animal' : undefined}
                iconoAccion="add-circle-outline"
                onAccion={alta ? () => router.push('/animal-form') : undefined}
              />
            </Aparece>
          ) : (
            <>
              <Aparece indice={3}>
                <TituloSeccion titulo="Existencias" subtitulo="Conteo por categoría en el campo" icono="pie-chart" accion="Animales" onAccion={() => router.push('/animales')} />
              </Aparece>
              <Aparece indice={4}>
                <Hoja relleno={espacios.m}>
                  <View className="flex-row flex-wrap">
                    {CATEGORIAS.map((c) => (
                      <Pressable
                        key={c.valor}
                        accessibilityRole="button"
                        accessibilityLabel={`${c.plural}: ${datos.porCategoria[c.valor]}`}
                        onPress={() => router.push({ pathname: '/animales', params: { categoria: c.valor } })}
                        className="items-center py-[8px] gap-[4px]"
                        style={{ width: '25%', minWidth: 76 }}
                      >
                        <Miniatura categoria={c.valor} tamano={46} />
                        <Text className="text-[18px] font-black text-tinta dark:text-noche-tinta">{datos.porCategoria[c.valor]}</Text>
                        <Text className="text-[11.5px] text-gris dark:text-noche-gris" numberOfLines={1}>{c.plural}</Text>
                      </Pressable>
                    ))}
                  </View>
                </Hoja>
              </Aparece>

              <Aparece indice={5}>
                <TituloSeccion titulo="Alertas" subtitulo="Atrasadas y de los próximos 7 días" icono="notifications" accion="Ver todas" onAccion={() => router.push('/alertas')} />
              </Aparece>
              <Aparece indice={6}>
                <Hoja relleno={espacios.m}>
                  {datos.alertas.length === 0 ? (
                    <Aviso plano imagen={vacios.alertas} titulo="Todo al día" mensaje="No hay vacunas, partos ni recordatorios para esta semana." />
                  ) : (
                    datos.alertas.slice(0, 5).map((g, i) => (
                      <View key={g.clave}>
                        {i > 0 ? <Separador /> : null}
                        <FilaAlerta g={g} hoy={hoy} onPress={() => (g.animales.length === 1 ? router.push({ pathname: '/animal/[id]', params: { id: g.animales[0].id } }) : router.push('/alertas'))} />
                      </View>
                    ))
                  )}
                </Hoja>
              </Aparece>

              {datos.partos.length ? (
                <>
                  <Aparece indice={7}>
                    <TituloSeccion titulo="Partos que se vienen" subtitulo="Próximos 30 días" icono="heart" accion="Calendario" onAccion={() => router.push('/partos')} />
                  </Aparece>
                  <Aparece indice={8}>
                    <Hoja relleno={espacios.m}>
                      {datos.partos.slice(0, 4).map((p, i) => (
                        <View key={p.id}>
                          {i > 0 ? <Separador /> : null}
                          <OpcionHoja icono="heart" variante={p.probable < hoy ? 'peligro' : 'acento'} texto={`${p.arete}${p.nombre ? ` · ${p.nombre}` : ''}`} detalle={`Probable ${fechaCorta(p.probable)} · ${relativo(p.probable, hoy).toLowerCase()}`} onPress={() => router.push({ pathname: '/parto', params: { servicio: p.id } })} />
                        </View>
                      ))}
                    </Hoja>
                  </Aparece>
                </>
              ) : null}

              {datos.favoritos.length ? (
                <>
                  <Aparece indice={9}>
                    <TituloSeccion titulo="Favoritos" subtitulo="Tus animales con estrella" icono="star" accion="Ver todos" onAccion={() => router.push('/favoritos')} />
                  </Aparece>
                  <Aparece indice={9}>
                    <Hoja relleno={espacios.m}>
                      {datos.favoritos.slice(0, 4).map((a, i) => (
                        <View key={a.id}>
                          {i > 0 ? <Separador /> : null}
                          <OpcionHoja icono="star" variante="acento" texto={a.arete} detalle={[a.nombre, a.potrero ? `Potrero ${a.potrero}` : null].filter(Boolean).join(' · ') || undefined} onPress={() => router.push({ pathname: '/animal/[id]', params: { id: a.id } })} />
                        </View>
                      ))}
                    </Hoja>
                  </Aparece>
                </>
              ) : null}
            </>
          )}
        </>
      )}
    </Pantalla>
  );
}
