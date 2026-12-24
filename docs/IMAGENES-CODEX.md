# Imágenes para generar con Codex — GanadoCuenta

> Objetivo: que GanadoCuenta tenga el mismo acabado visual que **CrucePass**: logo 3D con escena, cabecera de login
> con escena a la derecha y zona libre a la izquierda, pie de login con ola oscura, cabecera de inicio con curva,
> ilustraciones de bienvenida y de estados vacíos y un catálogo propio (categorías de ganado y tipos de sanidad).

## Cómo usar este archivo

1. Cada prompt (bloque de código) se pega tal cual en Codex, precedido del **estilo común** (sección 1) y seguido de
   las **restricciones comunes** (sección 2).
2. Se genera con el tamaño indicado y se redimensiona al **tamaño final** (Pillow, sin deformar).
3. Se guarda con el nombre exacto en `assets/images/<tipo>/` (una subcarpeta por tipo). Cada PNG pesa menos de 500 KB.
4. Se revisa la lista de control del final antes del commit (un commit por imagen: «Imagen: <nombre>»).
5. El código nunca usa `require` sueltos: todo pasa por el catálogo `src/ui/imagenes.ts`.

## 1. Estilo común (va al principio de cada prompt)

```
Ilustración para la app móvil "GanadoCuenta", registro de ganado sin señal en el campo del oriente boliviano
(llanos de Santa Cruz y del Beni). Estilo 3D semirrealista pulido, como un render publicitario premium, colores
limpios y luz de mañana. Ganado bovino cebuino (tipo Nelore y criollo: blanco, gris claro y colorado), pasto verde,
alambrados de madera, un atajado de agua, palmeras motacú y cielo despejado.
```

## 2. Restricciones comunes (van al final de cada prompt)

```
Restricciones: sin texto, sin letras, sin números, sin logos ni marcas reales (tampoco en caravanas, tractores,
camionetas, bolsas, frascos ni carteles: las caravanas son lisas de color amarillo sin números), sin rostros
realistas identificables (las personas, si aparecen, son pequeñas, de espaldas o con sombrero que tapa la cara), sin
sangre ni animales heridos, sin marcas de agua. Alta definición, bordes limpios.
```

## 3. Paleta (de `src/ui/tokens.ts`)

| Token | Hex | Uso en las imágenes |
|---|---|---|
| `primario` | `#65A30D` | Verde pasto: pasto, brillos, cinta de color |
| `secundario` | `#4D7C0F` | Verde monte: sombras del pasto, degradados |
| `claro` | `#A3E635` | Reflejos y filos brillantes |
| `marcaClaro` | `#ECFCCB` | Cielo claro y fondos suaves |
| `profundo` | `#1F3A0B` | Verde noche: olas oscuras y siluetas (equivale al petróleo de CrucePass) |
| `fondo` | `#F6F9EF` | Color al que se funden las curvas inferiores |
| `acento` | `#D97706` | Tierra y caravanas amarillas, pequeños destellos |

## 4. La fórmula CrucePass, adaptada

| Pieza en CrucePass | Equivalente en GanadoCuenta | Final |
|---|---|---|
| `logo.png` (bus 3D en cuadrado redondeado, arco verde) | `marca/app-icon.png`: cabeza de vaca Nelore con caravana amarilla y libreta, arco verde noche | 1024×1024 |
| `cabecera_login.png` | `cabeceras/cabecera-login.png` | 1536×977 |
| `pie_login.png` | `cabeceras/pie-login.png` | 1536×466 |
| `cabecera_estudiante.png` | `cabeceras/cabecera-inicio.png` | 1536×685 |
| Ilustraciones de bienvenida | `ilustraciones/onboarding-1..3.png` | 900×600 |
| Estados vacíos | `vacios/*` | 640×640 |
| Catálogo propio | `categorias/*` (ganado) y `sanidad/*` (tipos de aplicación) | 512×512 |

Las imágenes no llevan texto: el nombre y el lema los pone el código.

## 5. Marca

### 5.1 Ícono de la app — `marca/app-icon.png` (opaco, 1024×1024)

```
Ícono de aplicación móvil. Cuadrado con esquinas muy redondeadas (radio 22 %) que ocupa todo el lienzo. En primer
plano y centrada, la cabeza de una vaca Nelore blanca de frente, amable, con una caravana amarilla lisa en la oreja;
abajo a la derecha, una libreta verde #65A30D con un check blanco grueso. Fondo del cuadrado: degradado diagonal de
verde monte #4D7C0F a verde pasto #65A30D con un brillo claro arriba y un horizonte de pasto. Un arco grueso verde
noche #1F3A0B con filo brillante #A3E635 recorre el borde inferior izquierdo y sube por la derecha. Se tiene que
entender a 48 px.
```

### 5.2 Primer plano del ícono adaptable — `marca/adaptive-icon.png` (transparente, 1024×1024)

```
El mismo símbolo del ícono: la cabeza de vaca Nelore blanca con caravana amarilla lisa y la libreta verde con check,
estilo 3D brillante. Fondo completamente transparente (canal alfa real): sin cuadrado ni degradado. El símbolo
centrado ocupa como máximo el 60 % central del lienzo (zona segura de Android).
```

### 5.3 Pantalla de carga — `marca/splash.png` (opaco, 1284×2778)

```
Pantalla de carga vertical. Fondo en degradado de verde noche #1F3A0B (abajo) a verde monte #4D7C0F (arriba) con
ondas curvas sutiles. En el centro exacto, el ícono de la app (cuadrado redondeado con la cabeza de vaca y la
libreta) con un halo de luz #ECFCCB. En el tercio inferior, la silueta muy tenue de un alambrado, palmeras motacú y
ganado pastando en un verde más oscuro que el fondo. Minimalista y elegante.
```

### 5.4 Favicon — `marca/favicon.png` (48×48)

No se genera: se deriva del ícono con Pillow.

## 6. Cabeceras

### 6.1 Cabecera del login — `cabeceras/cabecera-login.png` (opaco, 1536×977)

```
Cabecera horizontal. Mitad derecha: un potrero verde con un grupo de vacas Nelore blancas y una colorada criolla
junto a un alambrado de madera, un atajado de agua y palmeras motacú al fondo; en primer plano, un poste con una
libreta verde abierta apoyada. Mitad izquierda: casi vacía, cielo en degradado de #ECFCCB a blanco con horizonte
tenue; reservada para el logo y el nombre (sin objetos). Parte inferior (25 %): una curva diagonal amplia blanca
#FFFFFF que sube de izquierda a derecha y tapa la base de la escena, con una franja fina #65A30D y otra #4D7C0F con
brillo sobre el borde.
```

### 6.2 Pie del login — `cabeceras/pie-login.png` (opaco, 1536×466)

```
Banda decorativa horizontal, estilo vectorial pulido con volumen suave. Arriba, color #FFFFFF liso. Desde la izquierda
nace una ola amplia que llena la parte inferior con un degradado de verde noche #1F3A0B (izquierda) a verde monte
#4D7C0F (derecha). Sobre el borde de la ola, dos líneas curvas finas y brillantes #65A30D y #A3E635. Dentro de la
ola, a la derecha, la silueta muy tenue de ganado pastando y palmeras al 20 % de opacidad. Centro de la zona oscura
liso y despejado.
```

### 6.3 Cabecera de Inicio y de las secciones — `cabeceras/cabecera-inicio.png` (opaco, 1536×685)

```
Banner horizontal. Lado derecho (40 %): un corral de madera con vacas Nelore y terneros, una manga y un brete, pasto
verde y luz cálida de mañana. Lado izquierdo y centro (60 %): fondo amplio y limpio en degradado de verde noche
#1F3A0B (arriba a la izquierda) a verde monte #4D7C0F, sin objetos, con contraste para texto blanco y botones
redondos oscuros. Borde inferior: una curva suave en #F6F9EF que sube hacia la derecha con una línea fina #A3E635.
```

## 7. Bienvenida guiada — `ilustraciones/onboarding-*.png` (transparente, 900×600)

```
onboarding-1: un peón de campo con sombrero, de espaldas, anota en un celular junto a una vaca Nelore con caravana
amarilla lisa; detrás, un alambrado. (Idea: cada animal con su caravana o su marca.)
onboarding-2: una balanza ganadera de corral con un novillo encima y, al lado, una jeringa veterinaria grande y un
frasco liso. (Idea: pesajes y vacunas sin señal.)
onboarding-3: una vaca con su ternero recién nacido en el pasto, un calendario de pared liso con un círculo verde y
una campanita dorada. (Idea: partos y alertas a tiempo.)
Fondo transparente, composición centrada con sombra suave en el piso.
```

## 8. Estados vacíos — `vacios/*.png` (transparente, 640×640)

Estilo común extra: objeto principal centrado sobre un círculo suave #ECFCCB, sombra corta, mucho aire alrededor.

```
vacio-animales: una caravana amarilla lisa grande y una cuerda de lazo enrollada sobre pasto.
vacio-potreros: un portón de madera de potrero abierto con un poste y alambre, pasto corto.
vacio-lotes: tres caravanas lisas de colores (amarilla, verde, naranja) agrupadas con un broche.
vacio-alertas: una campana dorada en reposo con un check verde: todo al día.
vacio-partos: un ternero dormido sobre pasto con un corazón suave flotando.
vacio-busqueda: una lupa sobre una huella de pezuña en la tierra.
vacio-error: un poste de alambrado caído con un cartel liso, tono amable.
vacio-notificaciones: un sobre cerrado con una campanita pequeña encima.
vacio-favoritos: una estrella dorada sobre una caravana amarilla lisa.
vacio-ayuda: un salvavidas verde y una libreta abierta con un signo de pregunta dibujado como garabato (sin letras).
vacio-equipo: dos sombreros de campo y un lazo sobre un banco de madera.
vacio-ventas: una camioneta ganadera genérica sin marcas con jaula de madera, vista lateral pequeña.
vacio-conteo: un corral visto desde arriba con caravanas en fila y un contador manual de botón (sin números).
vacio-historial: una libreta de campo abierta con hojas en blanco y un lápiz.
```

## 9. Catálogo propio — `categorias/*.png` y `sanidad/*.png` (transparente, 512×512)

Estilo común extra: un solo sujeto de cuerpo entero visto de tres cuartos, sobre un pequeño círculo de pasto, fondo
transparente, misma luz y escala en toda la serie.

```
categorias/vaca: vaca Nelore adulta blanca, con caravana amarilla lisa.
categorias/vaquillona: vaquillona joven gris clara, más esbelta.
categorias/ternero: ternero cebuino pequeño, blanco con manchas grises suaves.
categorias/toro: toro Nelore adulto con giba marcada, gris plata, porte firme.
categorias/novillo: novillo colorado criollo, robusto y tranquilo.
sanidad/vacuna: jeringa veterinaria de metal y vidrio con un frasco liso verde.
sanidad/antiparasitario: pistola dosificadora oral y un bidón liso naranja.
sanidad/tratamiento: maletín veterinario abierto con vendas y un frasco liso.
```

## 10. Lista de control (antes de cada commit)

- [ ] Tamaño final exacto y peso menor a 500 KB.
- [ ] Transparencia real (canal alfa) donde se pidió; sin fondo blanco ni cuadriculado; sin esquinas negras.
- [ ] Sin texto, números, marcas ni rostros identificables.
- [ ] Se lee bien sobre fondo claro y sobre el fondo oscuro de la app (#0B1406).

## 11. Inventario

| Archivo | Estado |
|---|---|
| marca/app-icon.png, adaptive-icon.png, splash.png, favicon.png | pendiente |
| cabeceras/cabecera-login.png, pie-login.png, cabecera-inicio.png | pendiente |
| ilustraciones/onboarding-1.png, onboarding-2.png, onboarding-3.png | pendiente |
| vacios/* (14) | pendiente |
| categorias/* (5) y sanidad/* (3) | pendiente |

## 10. Estado del inventario

Codex alcanzó su límite de uso (se renueva el 26/12/2026), así que **todas las imágenes de `assets/images/` son provisionales**: ilustraciones planas generadas con Pillow con la misma paleta, rutas y medidas finales, sin texto ni marcas. Para reemplazarlas basta con correr el prompt de este documento: las pantallas leen todo desde `src/ui/imagenes.ts` y no hay que tocar código.

| Grupo | Archivos | Estado |
| --- | --- | --- |
| Marca | app-icon, adaptive-icon, splash, favicon | Provisional |
| Cabeceras | cabecera-login, pie-login, cabecera-inicio | Provisional |
| Bienvenida | onboarding-1 a 3 | Provisional |
| Vacíos | 14 ilustraciones | Provisional |
| Categorías | vaca, vaquillona, ternero, toro, novillo | Provisional |
| Sanidad | vacuna, antiparasitario, tratamiento | Provisional |
