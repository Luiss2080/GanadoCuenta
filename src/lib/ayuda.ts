/** Preguntas frecuentes de la pantalla Ayuda, según quién las lee. */
export type Pregunta = { pregunta: string; respuesta: string; para: 'todos' | 'dueno' | 'campo' };

export const PREGUNTAS: Pregunta[] = [
  { para: 'todos', pregunta: '¿Necesito señal para usar GanadoCuenta?', respuesta: 'No. Todo se guarda en este teléfono y funciona en el campo sin señal. Solo necesitas conexión para escribir por WhatsApp o compartir archivos.' },
  { para: 'campo', pregunta: '¿Cómo peso todo el lote de una vez?', respuesta: 'En Registrar › Pesar elige el lote arriba: aparece la lista de sus animales y escribes el peso de cada uno a medida que pasan por la balanza. Se guardan todos juntos.' },
  { para: 'campo', pregunta: '¿Por qué no veo la ganancia diaria?', respuesta: 'Con un solo pesaje no se calcula ganancia. Pesa el animal otra vez en otra fecha y la app muestra cuántos kilos sube por día.' },
  { para: 'campo', pregunta: '¿Cómo se calcula la fecha probable de parto?', respuesta: 'Al registrar el servicio, la app suma 283 días (la gestación promedio de una vaca) y deja la alerta del parto. Solo se registra en hembras.' },
  { para: 'campo', pregunta: '¿Qué pasa cuando registro una muerte o una venta?', respuesta: 'El animal sale del campo, queda en su historial y se cancelan sus alertas y avisos pendientes.' },
  { para: 'campo', pregunta: '¿Para qué sirve el conteo?', respuesta: 'Cuentas por categoría lo que ves en el potrero y la app lo compara con lo registrado. Si falta o sobra alguno, queda anotado para revisarlo.' },
  { para: 'campo', pregunta: '¿Qué categoría tiene cada animal?', respuesta: 'Se calcula sola: ternero o ternera hasta el año; vaquillona hasta parir o cumplir 30 meses, después vaca; los machos son toritos hasta los 2 años y toros después; si está castrado, novillo.' },
  { para: 'dueno', pregunta: '¿Cómo se calcula el margen del lote?', respuesta: 'Margen = ventas − costos. Los costos se guardan una sola vez: en el lote (se reparten entre sus animales) o en un animal. Así nada se cuenta dos veces.' },
  { para: 'dueno', pregunta: '¿Cómo saco el resumen para el contador?', respuesta: 'Abre el lote y toca Exportar CSV: sale una planilla con cada animal, su costo, su parte del lote, la venta y el margen.' },
  { para: 'dueno', pregunta: '¿Cómo guardo una copia de los datos?', respuesta: 'En Ajustes › Respaldo y restauración exporta un archivo y guárdalo fuera del teléfono. Con ese archivo recuperas todo en un teléfono nuevo.' },
  { para: 'dueno', pregunta: '¿Cómo doy acceso al capataz o a un peón?', respuesta: 'En Ajustes › Equipo y accesos crea su usuario. El capataz maneja animales y potreros; el peón carga el trabajo de campo. Ninguno ve la plata.' },
  { para: 'todos', pregunta: '¿Cómo apago las animaciones o agrando el texto?', respuesta: 'En Ajustes › Preferencias. Ahí también eliges tema claro u oscuro y los avisos dentro de la app.' },
];

export function preguntasPara(rol: string): Pregunta[] {
  return PREGUNTAS.filter((p) => p.para === 'todos' || p.para === 'campo' || (rol === 'dueno' && p.para === 'dueno'));
}
