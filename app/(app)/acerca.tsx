import Constants from 'expo-constants';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { Image, StyleSheet, View } from 'react-native';

import { Aparece, Chips, EncabezadoApp, FilaDato, Hoja, Pantalla, TituloSeccion } from '../../src/components/ui';
import { volver } from '../../src/lib/navegacion';
import { marca } from '../../src/ui/imagenes';
import { espacios } from '../../src/ui/tokens';
import { Text } from '../../src/components/ui/Texto';

type Pestana = 'acerca' | 'terminos' | 'privacidad';

const TERMINOS = [
  ['Uso', 'GanadoCuenta ayuda a la estancia a llevar su rodeo: animales, potreros, sanidad, pesajes, partos, ventas y costos. La estancia es responsable de los datos que carga.'],
  ['Cuentas', 'Cada estancia crea su cuenta de dueño y las de su capataz y peones. Las contraseñas se guardan cifradas y nadie más que la persona las conoce.'],
  ['Datos del campo', 'La fecha probable de parto y la categoría son cálculos de ayuda: el criterio del ganadero y del veterinario manda siempre.'],
  ['Respaldo', 'Los datos viven en este teléfono. Hacer respaldos periódicos es responsabilidad de la estancia.'],
] as const;

const PRIVACIDAD = [
  ['Qué guardamos', 'Nombres de usuario, fichas de los animales, potreros, lotes, pesajes, sanidad, partos, ventas, costos, reclamos y la foto de perfil que elijas. Nada más.'],
  ['Dónde', 'Solo en este teléfono, en una base local. GanadoCuenta no tiene servidor ni envía datos a terceros.'],
  ['Cuándo salen', 'Únicamente cuando tú compartes un carnet, un resumen o un mensaje de WhatsApp, o exportas un respaldo.'],
  ['Borrar', 'Puedes borrar cualquier animal, potrero o lote desde la app; borrar un animal borra también sus pesajes, vacunas, partos, costos y alertas.'],
] as const;

export default function Acerca() {
  const router = useRouter();
  const [pestana, setPestana] = useState<Pestana>('acerca');
  const version = Constants.expoConfig?.version ?? '1.0.0';

  return (
    <Pantalla encabezado={<EncabezadoApp titulo="Acerca de GanadoCuenta" subtitulo={`Versión ${version}`} onAtras={() => volver(router)} />}>
      <Aparece>
        <Hoja>
          <Chips<Pestana>
            etiqueta="Sección"
            valor={pestana}
            onCambiar={setPestana}
            opciones={[
              { valor: 'acerca', texto: 'La app', icono: 'information-circle' },
              { valor: 'terminos', texto: 'Términos', icono: 'document-text' },
              { valor: 'privacidad', texto: 'Privacidad', icono: 'lock-closed' },
            ]}
          />
        </Hoja>
      </Aparece>

      {pestana === 'acerca' ? (
        <Aparece key="a" indice={1}>
          <Hoja relleno={espacios.xl} style={{ alignItems: 'center', gap: espacios.s }}>
            <Image source={marca.icono} style={estilos.logo} accessibilityIgnoresInvertColors />
            <Text className="text-[22px] font-black text-tinta dark:text-noche-tinta">GanadoCuenta</Text>
            <Text className="text-[14px] text-gris dark:text-noche-gris text-center leading-[20px]">Registro de ganado sin señal: caravana o marca, potreros, sanidad, pesajes, partos, ventas y margen por lote.</Text>
            <View style={{ alignSelf: 'stretch', marginTop: espacios.m }}>
              <FilaDato etiqueta="Versión" valor={version} />
              <FilaDato etiqueta="Funciona sin internet" valor="Sí" />
              <FilaDato etiqueta="Datos" valor="Guardados en este teléfono" />
              <FilaDato etiqueta="Licencia" valor="MIT" separador={false} />
            </View>
          </Hoja>
        </Aparece>
      ) : (
        <Aparece key={pestana} indice={1}>
          <Hoja relleno={espacios.xl} style={{ gap: espacios.l }}>
            <TituloSeccion titulo={pestana === 'terminos' ? 'Términos de uso' : 'Política de privacidad'} icono={pestana === 'terminos' ? 'document-text' : 'lock-closed'} />
            {(pestana === 'terminos' ? TERMINOS : PRIVACIDAD).map(([t, d]) => (
              <View key={t} style={{ gap: 4 }}>
                <Text className="text-[15px] font-extrabold text-tinta dark:text-noche-tinta">{t}</Text>
                <Text className="text-[14px] text-gris dark:text-noche-gris leading-[21px]">{d}</Text>
              </View>
            ))}
          </Hoja>
        </Aparece>
      )}
    </Pantalla>
  );
}

const estilos = StyleSheet.create({
  logo: { width: 84, height: 84, borderRadius: 22 },
});
