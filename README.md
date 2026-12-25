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

**Para:** Ganaderos · **Estado:** en desarrollo (base programada y ejecutada en versión web, sin probar en teléfono)

## 🎬 Vista rápida

<table>
  <tr>
    <td align="center" width="25%"><img src="docs/capturas/celular/todo-login-light.png" width="100%" alt="Login" /><br /><sub>Login</sub></td>
    <td align="center" width="25%"><img src="docs/capturas/celular/todo-inicio-light.png" width="100%" alt="Inicio" /><br /><sub>Inicio</sub></td>
    <td align="center" width="25%"><img src="docs/capturas/celular/todo-ficha.png" width="100%" alt="Ficha del animal" /><br /><sub>Ficha</sub></td>
    <td align="center" width="25%"><img src="docs/capturas/celular/todo-campo.png" width="100%" alt="Campo" /><br /><sub>Potreros</sub></td>
  </tr>
</table>

Capturas de la versión web a tamaño de celular (412×915); hay más en `docs/capturas/` (también tablet 820×1180 y modo oscuro). Las ilustraciones son provisionales hasta generar las definitivas con Codex.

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
├── app/        # Pantallas y rutas
├── src/        # Base de datos, componentes y lógica
├── docs/       # Propuesta, planes y estado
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

## 🧪 Pruebas

```bash
npm test           # reglas RP-01 a RP-06, categorías, fechas, cuentas, tema
npx tsc --noEmit
npx expo lint
```

## 🔒 Seguridad

- Los datos viven solo en el teléfono (SQLite local, una base por estancia). No hay servidor.
- Las contraseñas se guardan con SHA-256 y sal; hay código de recuperación y límite de intentos.
- Respaldo y restauración desde **Ajustes › Respaldo**.
- Los problemas de seguridad se informan según la [política de seguridad](SECURITY.md).

## 🚧 Lo que todavía no existe

- Ilustraciones definitivas (las actuales son provisionales).
- Prueba en un teléfono Android real, APK y piloto con clientes.

📋 [Propuesta](docs/PROPUESTA.md) · [Especificación](docs/SPEC.md) · [Plan](docs/PLAN.md) · [Planning](docs/PLANNING.md) · [Roadmap](docs/ROADMAP.md) · [Backlog](docs/BACKLOG.md) · [Estado](docs/ESTADO.md) · [Auditoría](docs/AUDITORIA.md)

## 🤝 Contribuir

Leé la [guía de contribución](CONTRIBUTING.md) y el [código de conducta](CODE_OF_CONDUCT.md). Seguridad: [SECURITY.md](SECURITY.md). Ayuda: [SUPPORT.md](SUPPORT.md).

## 📄 Licencia

Licencia MIT. Ver [LICENSE](LICENSE).

<div align="center">
  <sub>Hecho por Luiss2080 · Costo y ganancia por animal o lote, con alertas sanitarias y de partos</sub>
</div>
