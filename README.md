<div align="center">
  <img src="docs/assets/logo.svg" width="96" alt="Logo de GanadoCuenta" />
  <h1>GanadoCuenta</h1>
  <p><b>Costo y ganancia por animal o lote, con alertas sanitarias y de partos.</b></p>
  <img src="https://img.shields.io/badge/estado-0.1.0-65A30D?style=for-the-badge" alt="Estado: en desarrollo" />
  <img src="https://img.shields.io/badge/Expo-000020?style=for-the-badge&logo=expo" alt="Expo" />
  <img src="https://img.shields.io/badge/React_Native-20232A?style=for-the-badge&logo=react" alt="React_Native" />
  <img src="https://img.shields.io/badge/TypeScript-3178C6?style=for-the-badge&logo=typescript" alt="TypeScript" />
  <img src="https://img.shields.io/badge/SQLite-003B57?style=for-the-badge&logo=sqlite" alt="SQLite" />
  <img src="https://img.shields.io/badge/Licencia-MIT-green?style=for-the-badge" alt="Licencia-MIT" />
  <img src="https://img.shields.io/github/last-commit/Luiss2080/GanadoCuenta" alt="Último commit" />
  <img src="https://img.shields.io/badge/PRs-bienvenidos-brightgreen.svg" alt="PRs bienvenidos" />
  <p>
    <a href="#-inicio-rápido">Inicio rápido</a> ·
    <a href="#-características">Características</a> ·
    <a href="#️-arquitectura">Arquitectura</a> ·
    <a href="#-pruebas">Pruebas</a> ·
    <a href="#-lo-que-todavía-no-existe">Limitaciones</a> ·
    <a href="#-contribuir">Contribuir</a>
  </p>
</div>

**GanadoCuenta** es una app móvil para Android e iOS que funciona sin conexión: los datos quedan en el teléfono.

**Para:** Ganaderos · **Estado:** en desarrollo (base programada y ejecutada en versión web, sin probar en teléfono). Hecha con Expo 58, React Native 0.88 y TypeScript; la base SQLite vive en el dispositivo y **no hay servidor**.

## 🎬 Vista rápida

<p align="center">
  <img src="docs/capturas/tablet/tablet-inicio-light.png" width="85%" alt="Inicio de GanadoCuenta en pantalla ancha: saludo al dueño, 26 animales en el campo, alertas atrasadas y por parir, accesos a pesar, vacunar, partos, mover, contar y lotes, y existencias por categoría" />
</p>

<sub>Capturas reales de la versión web de Expo (`npm run web`) con la estancia de demostración, Chromium headless: vista ancha a 820×1180 y vista de celular a 390×844 (escala 2). La app es para teléfono; la versión web solo sirve para verla y probarla.</sub>

| Inicio de sesión | Animales |
|---|---|
| <img src="docs/capturas/tablet/tablet-login-light.png" alt="Inicio de sesión con usuario, contraseña, acceso rápido de prueba por rol y el dibujo de un potrero con vacas" /> | <img src="docs/capturas/tablet/tablet-animales.png" alt="Listado de 26 animales en el campo con buscador, filtros por estado y por categoría, y caravana, raza, potrero y último peso de cada uno" /> |
| **Ficha del animal** | **Campo: potreros y lotes** |
| <img src="docs/capturas/tablet/tablet-ficha.png" alt="Ficha de la vaca BO-1001 con edad, potrero, lote, último peso 446 kg, ganancia diaria y gráfico de pesajes" /> | <img src="docs/capturas/tablet/tablet-campo.png" alt="Campo con cuatro potreros y su carga en UA por hectárea, y tres lotes con sus animales" /> |
| **Partos** | **Estadísticas** |
| <img src="docs/capturas/tablet/tablet-partos.png" alt="Calendario de partos por mes con atrasados y fecha probable a 283 días del servicio" /> | <img src="docs/capturas/tablet/tablet-estadisticas.png" alt="Estadísticas del rodeo con existencias por categoría, preñez y engorde, nacimientos y muertes, y ventas por mes" /> |

**Versión móvil (390×844)**

| Inicio | Ficha del animal | Alertas |
|---|---|---|
| <img src="docs/capturas/celular/movil-inicio.png" width="260" alt="Inicio en celular con 26 animales en el campo, alertas y los accesos rápidos para pesar, vacunar, partos, mover, contar y lotes" /> | <img src="docs/capturas/celular/movil-ficha.png" width="260" alt="Ficha en celular de la vaca BO-1001 con sus datos, último peso y botones Pesar y Servicio" /> | <img src="docs/capturas/celular/movil-alertas.png" width="260" alt="Alertas en celular: atrasadas, de esta semana y más adelante, con partos, vacunas y recordatorios" /> |

<sub>Hay más capturas (modo oscuro y otras pantallas) en <code>docs/capturas/</code>. Las cuentas de demostración están en <a href="docs/CREDENCIALES.md">CREDENCIALES.md</a>.</sub>

```text
Inicio → Registrar (pesar, vacunar, parto, mover, contar, vender…) → ficha del animal → lote y margen
```

## ✨ Características

| Característica | Detalle |
|---|---|
| Animales | Caravana o marca (no se repite), categoría calculada (ternero, vaquillona, vaca, torito, toro, novillo), ficha con historial |
| Potreros y lotes | Carga en UA/ha, movimientos de potrero y de lote, conteo por categoría con diferencias |
| Sanidad y pesajes | Uno o todo el lote en la manga, ganancia diaria, alerta del refuerzo |
| Partos | Servicio solo en hembras, parto probable a 283 días, calendario, alta de la cría, vacía o aborto |
| Dinero (dueño) | Costos en el lote o en el animal sin contarse dos veces, ventas repartidas por peso, margen por lote y CSV |
| Alertas | Refuerzos, partos y recordatorios, con aviso local; una baja cancela sus alertas |
| Equipo | Dueño, capataz y peón con permisos distintos |
| Todo lo demás | Inicio con existencias, estadísticas, historial con filtros, favoritos, ayuda y reclamos, preferencias (tema, texto), respaldo y restauración, sin señal |

### 📝 Cómo se usa

1. Entra con una cuenta de [CREDENCIALES.md](docs/CREDENCIALES.md) (en desarrollo, la fila «Acceso rápido de prueba» rellena los datos).
2. Toca **Registrar** en el centro de la barra para pesar, vacunar, registrar un parto, mover, contar o vender.
3. En **Campo** ves los potreros con su carga y los lotes con su margen.

## 🏗️ Arquitectura

```mermaid
flowchart LR
    P["Pantallas<br/>app/ (Expo Router)"] --> C["Componentes y reglas<br/>src/components y src/lib"]
    C --> D["Consultas<br/>src/db"]
    D --> S[("SQLite<br/>en el dispositivo")]
```

| Capa | Tecnología |
|---|---|
| App | React Native + Expo (TypeScript) |
| Navegación | Expo Router |
| Datos | SQLite local (expo-sqlite) |
| Pruebas | Jest |

<details>
<summary>Estructura de carpetas</summary>

```text
GanadoCuenta/
├── app/        # Pantallas y rutas (Expo Router): login, recuperar, registro y (app)/ con pestañas
├── src/        # db/ (SQLite), lib/ (reglas y pruebas), components/, ui/, hooks/, config/
├── android/    # Proyecto nativo de Android
├── docs/       # Propuesta, planes, estado, credenciales de prueba y capturas
└── .github/    # CI y plantillas
```

</details>

## 🚀 Inicio rápido

| Requisito | Versión |
|---|---|
| Node.js | 20 o superior |
| Teléfono o emulador | Expo Go, o la versión web |

```bash
git clone https://github.com/Luiss2080/GanadoCuenta.git
cd GanadoCuenta
npm install
npm run web        # http://localhost:8095
npx expo start     # Expo Go en el teléfono
```

No necesita `.env` ni claves (`.env.example` solo lo aclara). En desarrollo el login muestra el acceso rápido por rol; en una exportación web se activa con `EXPO_PUBLIC_DEMO=1`. Hay además `npm run build:apk` (EAS, build local de Android).

## 🧪 Pruebas

```bash
npm test           # reglas RP-01 a RP-06, categorías, fechas, cuentas, tema
npm run typecheck
npm run lint
```

Verificado el 01/01/2027: `npm test` → **48 pruebas en 9 archivos, todas pasan** (Jest con `jest-expo`); `tsc --noEmit` y `expo lint` terminan sin errores. No hay pruebas de las pantallas ni en teléfono real.

## 🔒 Seguridad

- Los datos viven solo en el teléfono (SQLite local, una base por estancia). No hay servidor.
- Las contraseñas se guardan con SHA-256 y sal; hay código de recuperación y límite de intentos.
- Respaldo y restauración desde **Ajustes › Respaldo**.
- Los problemas de seguridad se informan según la [política de seguridad](SECURITY.md).

## 🚧 Lo que todavía no existe

- Prueba en un teléfono Android real, APK publicado y piloto con clientes: solo se ejecutó la versión web.
- Sincronización entre teléfonos o copia en la nube: los datos son locales; el respaldo es un archivo que se guarda a mano.
- Pruebas de pantallas (solo hay de reglas y lógica).

📋 [Propuesta](docs/PROPUESTA.md) · [Especificación](docs/SPEC.md) · [Plan](docs/PLAN.md) · [Planning](docs/PLANNING.md) · [Roadmap](docs/ROADMAP.md) · [Backlog](docs/BACKLOG.md) · [Estado](docs/ESTADO.md) · [Auditoría](docs/AUDITORIA.md)

## 🤝 Contribuir

Leé la [guía de contribución](CONTRIBUTING.md) y el [código de conducta](CODE_OF_CONDUCT.md). Seguridad: [SECURITY.md](SECURITY.md). Ayuda: [SUPPORT.md](SUPPORT.md).

## 📄 Licencia

Licencia MIT. Ver [LICENSE](LICENSE).

<div align="center">
  <sub>Hecho por Luiss2080 · Costo y ganancia por animal o lote, con alertas sanitarias y de partos</sub>
</div>
