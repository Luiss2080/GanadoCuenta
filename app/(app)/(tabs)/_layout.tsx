import type { Ionicons } from '@expo/vector-icons';
import { Tabs, useRouter } from 'expo-router';

import { BarraInferior, useDialogos, useReducirMovimiento, type Pestana } from '../../../src/components/ui';
import { ACCIONES_RAPIDAS } from '../../../src/lib/acciones';
import { puede } from '../../../src/lib/roles';
import { useSesion } from '../../../src/lib/sesion';

const PESTANAS: Record<string, Pestana> = {
  index: { icono: 'home-outline', iconoActivo: 'home', titulo: 'Inicio' },
  animales: { icono: 'paw-outline', iconoActivo: 'paw', titulo: 'Animales' },
  accion: { icono: 'add', iconoActivo: 'add', titulo: 'Registrar' },
  campo: { icono: 'leaf-outline', iconoActivo: 'leaf', titulo: 'Campo' },
  ajustes: { icono: 'settings-outline', iconoActivo: 'settings', titulo: 'Ajustes' },
};

export default function TabsLayout() {
  const router = useRouter();
  const dialogos = useDialogos();
  const sesion = useSesion();
  const reducir = useReducirMovimiento();

  /** El botón central abre la hoja con lo que se registra en el campo (según el rol). */
  function registrar() {
    const rol = sesion?.rol ?? 'peon';
    dialogos.opciones(
      '¿Qué registras?',
      ACCIONES_RAPIDAS.filter((a) => puede(rol, a.permiso)).map((a) => ({
        icono: a.icono as keyof typeof Ionicons.glyphMap,
        texto: a.texto,
        detalle: a.detalle,
        variante: a.variante,
        peligro: a.variante === 'peligro',
        onPress: () => router.push(a.ruta as never),
      })),
    );
  }

  return (
    <Tabs
      // Transición entre pestañas: las pantallas se deslizan apenas al cambiar (sin movimiento si se pidió reducirlo).
      screenOptions={{ headerShown: false, animation: reducir ? 'none' : 'shift' }}
      tabBar={(props) => <BarraInferior {...props} pestanas={PESTANAS} central="accion" onCentral={registrar} />}
    >
      <Tabs.Screen name="index" />
      <Tabs.Screen name="animales" />
      <Tabs.Screen name="accion" />
      <Tabs.Screen name="campo" />
      <Tabs.Screen name="ajustes" />
    </Tabs>
  );
}
