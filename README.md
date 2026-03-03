# 🍸 AlliesBar Web — Frontend

> Sistema de gestión integral para bares: inventario, punto de venta, estaciones, cocktails, sensores, etiquetas, roles y más.

<p>
  <img src="https://img.shields.io/badge/React-19.1-61DAFB?style=for-the-badge&logo=react&logoColor=white" />
  <img src="https://img.shields.io/badge/TypeScript-5.8-3178C6?style=for-the-badge&logo=typescript&logoColor=white" />
  <img src="https://img.shields.io/badge/Vite-6.3-646CFF?style=for-the-badge&logo=vite&logoColor=white" />
  <img src="https://img.shields.io/badge/Tailwind_CSS-4.1-06B6D4?style=for-the-badge&logo=tailwindcss&logoColor=white" />
  <img src="https://img.shields.io/badge/Axios-1.10-5A29E4?style=for-the-badge&logo=axios&logoColor=white" />
  <img src="https://img.shields.io/badge/React_Router-7.6-CA4245?style=for-the-badge&logo=reactrouter&logoColor=white" />
  <img src="https://img.shields.io/badge/Zod-3.25-3E67B1?style=for-the-badge&logo=zod&logoColor=white" />
  <img src="https://img.shields.io/badge/Stripe-Integration-635BFF?style=for-the-badge&logo=stripe&logoColor=white" />
  <img src="https://img.shields.io/badge/Node.js-≥20-339933?style=for-the-badge&logo=nodedotjs&logoColor=white" />
  <img src="https://img.shields.io/badge/ESLint-9-4B32C3?style=for-the-badge&logo=eslint&logoColor=white" />
</p>

---

## 📑 Tabla de Contenidos

- [⚙️ Requisitos Técnicos](#requisitos-técnicos)
- [🚀 Levantar el Proyecto](#levantar-el-proyecto)
- [🔑 Variables de Entorno](#variables-de-entorno)
- [📜 Scripts Disponibles](#scripts-disponibles)
- [🗂️ Estructura del Proyecto](#estructura-del-proyecto)
- [🔌 Integraciones Externas](#integraciones-externas)
- [🔐 Autenticación y Sesión](#autenticación-y-sesión)
- [🛡️ Sistema de Permisos (RBAC)](#sistema-de-permisos-rbac)
- [🎛️ Feature Flags — LayeredProviders](#feature-flags--layeredproviders)
- [⏱️ Procesos Automatizados](#procesos-automatizados)
- [📦 Build y Despliegue](#build-y-despliegue)
- [📝 Notas Adicionales](#notas-adicionales)

---

## ⚙️ Requisitos Técnicos

| Herramienta | Versión mínima | Notas |
|-------------|---------------|-------|
| <img src="https://img.shields.io/badge/-Node.js-339933?logo=nodedotjs&logoColor=white&style=flat-square" /> | >= 20.x LTS | Proyecto usa ES2020 target. Probado con v24.x |
| <img src="https://img.shields.io/badge/-npm-CB3837?logo=npm&logoColor=white&style=flat-square" /> | >= 10.x | Incluido con Node.js |
| <img src="https://img.shields.io/badge/-Git-F05032?logo=git&logoColor=white&style=flat-square" /> | >= 2.x | Control de versiones |
| 🌐 **Navegador** | Chrome/Edge/Firefox modernos | WebAuthn requiere navegador compatible |

> **No se requiere Python, Docker ni base de datos en el frontend.** El backend se consume como API REST externa.

---

## 🚀 Levantar el Proyecto

### 1. Clonar el repositorio

```bash
git clone <url-del-repositorio>
cd AlliesBarWeb
```

### 2. Instalar dependencias

```bash
npm install
```

### 3. Configurar variables de entorno

Crear un archivo `.env` en la raíz del proyecto:

```bash
cp .env.example .env   # si existe el template
# O crear manualmente:
touch .env
```

Agregar las variables requeridas (ver sección [Variables de Entorno](#variables-de-entorno)).

### 4. Iniciar el servidor de desarrollo

```bash
npm run dev
```

La aplicación estará disponible en `http://localhost:5173` (Vite escucha en todas las interfaces gracias al flag `--host`).

### 5. (Opcional) Verificar tipos y lint

```bash
npm run lint        # Ejecutar ESLint
npm run build       # Compila TypeScript + build de producción
```

---

## 🔑 Variables de Entorno

Crear un archivo `.env` en la raíz del proyecto. **Todas las variables del frontend deben tener el prefijo `VITE_`** para que Vite las exponga al bundle.

| Variable | Obligatoria | Descripción | Ejemplo |
|----------|:-----------:|-------------|---------|
| `VITE_API_URL` | ✅ | URL base de la API principal (backend NestJS) | `https://api.alliesbar.com` |
| `VITE_PROCESS_SERVICE_URL` | ✅ | URL del microservicio de procesamiento de imágenes/sensores | `https://sensor.alliesbar.com` |

### Ejemplo de `.env`

```env
VITE_API_URL=https://api.alliesbar.com
VITE_PROCESS_SERVICE_URL=https://sensor.alliesbar.com
```

### Dónde se usan

| Variable | Archivo de configuración | Descripción |
|----------|-------------------------|-------------|
| `VITE_API_URL` | `src/services/config/apiConfig.ts` | Instancia Axios principal — todas las llamadas REST al backend |
| `VITE_PROCESS_SERVICE_URL` | `src/services/config/processServiceConfig.ts` | Instancia Axios para el microservicio de detección de nivel de líquido |

> ⚠️ **El archivo `.env` está en `.gitignore` y NO debe subirse al repositorio.**

---

## 📜 Scripts Disponibles

| Script | Comando | Descripción |
|--------|---------|-------------|
| `dev` | `npm run dev` | Inicia Vite en modo desarrollo con HMR (`--host` habilitado) |
| `build` | `npm run build` | Compila TypeScript (`tsc -b`) y genera el bundle de producción en `dist/` |
| `preview` | `npm run preview` | Sirve el build de `dist/` para previsualización local |
| `lint` | `npm run lint` | Ejecuta ESLint con las reglas configuradas |

---

## 🗂️ Estructura del Proyecto

```
AlliesBarWeb/
├── public/                     # Assets estáticos (favicon, imágenes públicas)
├── src/
│   ├── main.tsx                # Punto de entrada — BrowserRouter + StrictMode
│   ├── App.tsx                 # Definición de rutas y composición de providers
│   ├── vite-env.d.ts           # Tipos de Vite
│   │
│   ├── components/             # Componentes reutilizables organizados por dominio
│   │   ├── ui/                 #   Cards, modales, loaders, botones genéricos
│   │   ├── charts/             #   Gráficos (Recharts): PAR Analysis, Inventory Status, Station
│   │   ├── inventory/          #   Componentes de inventario
│   │   ├── bottles/            #   Gestión de botellas
│   │   ├── chatbot/            #   Widget de chatbot
│   │   ├── cocktail/           #   Gestión de cocteles
│   │   ├── point-sale/         #   Punto de venta
│   │   ├── payment/            #   Componentes de pago (Stripe)
│   │   ├── exports/            #   Exportación a Excel/PDF
│   │   ├── sensor/             #   Lectura de sensores
│   │   ├── stations/           #   Estaciones
│   │   ├── labels/             #   Etiquetas de botellas e inventario
│   │   ├── management/         #   Check-in/Check-out rápido
│   │   ├── client/             #   Gestión de clientes (superAdmin)
│   │   ├── pqr/                #   Solicitudes de registro / PQRs
│   │   ├── roles/              #   Gestión de roles y permisos
│   │   ├── users/              #   Gestión de usuarios
│   │   ├── suppliers/          #   Proveedores
│   │   ├── supplies/           #   Insumos
│   │   ├── event/              #   Eventos
│   │   ├── settings/           #   Configuración
│   │   ├── profile/            #   Perfil de usuario
│   │   └── icons/              #   Iconos custom
│   │
│   ├── context/                # React Contexts (estado global por dominio)
│   │   ├── LayeredProviders.tsx #   Sistema de Feature Flags para providers
│   │   ├── AuthContext.tsx      #   Autenticación, login, WebAuthn
│   │   ├── InventoryContext.tsx #   Inventario + Dashboard
│   │   ├── PointSaleContext.tsx #   Punto de venta
│   │   └── ...                  #   Un context por cada dominio
│   │
│   ├── core/models/            # Interfaces/tipos TypeScript de dominio
│   │
│   ├── hooks/                  # Custom hooks
│   │   ├── useUser.ts          #   Decodifica JWT, expone permisos del usuario
│   │   ├── useUserData.ts      #   Datos ligeros del usuario para navbar
│   │   ├── usePayment.ts       #   Integración con Stripe
│   │   ├── useWebAuth.ts       #   Registro biométrico (WebAuthn)
│   │   ├── useDebounce.ts      #   Debounce genérico
│   │   ├── useInfiniteScroll.ts#   Scroll infinito
│   │   └── ...                  #   Hooks específicos por dominio
│   │
│   ├── lib/
│   │   ├── constants/          #   Constantes (ViewType: grid/list)
│   │   ├── hooks/              #   Hooks utilitarios
│   │   └── utils/              #   Utilidades (paginación, formateo)
│   │
│   ├── middleware/src/middleware/
│   │   ├── ProtectedRoute.tsx      # Guard: redirige si no está autenticado
│   │   ├── RoleProtectedRoute.tsx  # Guard: verifica permisos RBAC
│   │   └── RedirectIfAuthenticated.tsx # Guard: redirige si ya está autenticado
│   │
│   ├── pages/                  # Páginas (1 carpeta por ruta)
│   │   ├── auth/               #   Login, ForgotPassword
│   │   ├── dashboard/          #   Dashboard principal
│   │   ├── inventory/          #   Inventario + Inventario físico
│   │   ├── point-sale/         #   Punto de venta
│   │   ├── payments/           #   Página de pago (Stripe)
│   │   ├── reactivate/         #   Reactivación de suscripción
│   │   └── ...                  #   Demás módulos
│   │
│   ├── services/               # Capa de servicios (llamadas HTTP)
│   │   ├── config/
│   │   │   ├── apiConfig.ts        # Axios principal (VITE_API_URL)
│   │   │   └── processServiceConfig.ts # Axios microservicio (VITE_PROCESS_SERVICE_URL)
│   │   ├── auth.ts             #   Login, registro, WebAuthn, OTP
│   │   ├── inventory.ts        #   CRUD inventario + dashboard
│   │   ├── chatBotService.ts   #   Chatbot API
│   │   ├── sensorService.ts    #   Detección de nivel de líquido
│   │   └── ...                  #   Un servicio por dominio
│   │
│   ├── styles/                 # Estilos globales
│   │   ├── index.css           #   Tailwind CSS v4 imports + custom animations
│   │   └── App.css             #   Estilos adicionales
│   │
│   └── data/                   # Datos estáticos
│       └── countries.ts        #   Lista de países
│
├── .env                        # Variables de entorno (NO versionado)
├── .gitignore
├── eslint.config.js            # ESLint v9 flat config
├── index.html                  # Entry HTML (SPA)
├── package.json
├── tsconfig.json               # TypeScript — project references
├── tsconfig.app.json           # TypeScript — app config (ES2020, strict)
├── tsconfig.node.json          # TypeScript — node/tooling config
└── vite.config.ts              # Vite — plugins, alias @/, allowedHosts
```

---

## 🔌 Integraciones Externas

### 1. 💳 Stripe — Pagos y Suscripciones

| Aspecto | Detalle |
|---------|---------|
| **Tipo** | Checkout de suscripción con redirección a Stripe |
| **Hook** | `src/hooks/usePayment.ts` |
| **Página** | `src/pages/payments/Payment.tsx` |
| **Reactivación** | `src/pages/reactivate/Reactivate.tsx` |

**Flujo:**
1. Frontend llama `POST /payments/checkout` → backend crea una Stripe Checkout Session → devuelve `checkoutUrl`
2. Usuario es redirigido a la página de pago de Stripe
3. Stripe redirige de vuelta con `session_id` como query param
4. Frontend llama al backend para confirmar el pago

**Endpoints del backend utilizados:**
- `POST /payments/checkout` — Crear sesión de checkout
- `GET /payments/confirm?session_id=xxx` — Confirmar pago
- `DELETE /payments/subscription/cancel` — Cancelar suscripción
- `POST /payments/subscription/reactivate` — Reactivar suscripción

> ⚠️ **Las claves de Stripe (secret key, webhook secret) se configuran en el BACKEND, no en este proyecto frontend.**

---

### 2. 🔐 WebAuthn — Autenticación Biométrica

| Aspecto | Detalle |
|---------|---------|
| **Librería** | `@simplewebauthn/browser` v13.1.0 |
| **Hook de registro** | `src/hooks/useWebAuth.ts` |
| **Servicio** | `src/services/auth.ts` |

**Flujo:**
1. `POST /auth/login-key/start` → obtiene challenge del servidor
2. Navegador ejecuta `startAuthentication()` con opciones WebAuthn
3. `POST /auth/login-key/verify` → envía credenciales biométricas → recibe JWT

> Requiere HTTPS en producción y un navegador compatible con WebAuthn.

---

### 3. 📷 Microservicio de Sensores / Procesamiento de Imágenes

| Aspecto | Detalle |
|---------|---------|
| **Servicio** | `src/services/sensorService.ts` |
| **Config** | `src/services/config/processServiceConfig.ts` |
| **Variable** | `VITE_PROCESS_SERVICE_URL` |

**Endpoint:** `POST /api/v1/detect-liquid-level-base64`
- Envía imagen en base64 de una botella
- Recibe detección del nivel de líquido (probablemente ML/Computer Vision)
- Usa una instancia Axios separada con su propia URL base

---

### 4. 🤖 Chatbot

| Aspecto | Detalle |
|---------|---------|
| **Servicio** | `src/services/chatBotService.ts` |
| **Componente** | `src/components/chatbot/` |

**Endpoint:** `POST /chat-bot` — Envía mensajes al backend que probablemente hace proxy a un servicio LLM/IA.

---

### 5. 📊 Barcode / QR Code

| Aspecto | Detalle |
|---------|---------|
| **Escaneo de barcode** | `@zxing/browser` + `@zxing/library` — escaneo de UPC desde cámara |
| **Generación QR** | `qrcode` v1.5.4 — genera QR codes client-side |
| **Lookup UPC** | `GET /bottles/upc/:barcode` — busca info de botella por barcode |

---

### 6. 📤 Exportación de Datos

| Aspecto | Detalle |
|---------|---------|
| **Excel** | `exceljs` + `xlsx` — generación de archivos .xlsx client-side |
| **PDF** | `jspdf` + `jspdf-autotable` — generación de reportes PDF |
| **Servicios** | `src/services/export/` + `src/hooks/export/` |

---

## 🔐 Autenticación y Sesión

### Flujo de Login

```
Usuario → Email/Password o WebAuthn → Backend devuelve JWT → localStorage("token")
```

### Gestión del Token

| Aspecto | Implementación |
|---------|---------------|
| **Almacenamiento** | `localStorage` bajo la key `"token"` |
| **Formato** | JWT (decodificado con `jwt-decode`) |
| **Inyección** | Interceptor de Axios añade `Authorization: Bearer <token>` a cada request |
| **Validación** | Server-side vía `POST /auth/validate-token`; client-side via decodificación |
| **Auto-logout** | Interceptor de respuesta: en HTTP 401 → borra token → redirige a `/` |
| **Sincronización entre tabs** | Escucha `storage` event en `localStorage` + evento custom `"tokenChanged"` |
| **Timeout API** | 900,000 ms (15 minutos) |

### Datos decodificados del JWT

El hook `useUser()` extrae del token: `id`, `email`, `name`, `lastName`, `clientId`, `role` (con permisos), `isSuperAdmin`, `subscriptionStatus`, `subscriptionPlan`.

### Respuesta HTTP 402

Si el backend responde 402, el frontend redirige automáticamente a `/reactivate-subscription` con datos del cliente guardados en `localStorage`.

---

## 🛡️ Sistema de Permisos (RBAC)

### Dos niveles de protección

1. **`ProtectedRoute`** — Verifica que el usuario esté autenticado (token válido). Redirige a `/` si no.
2. **`RoleProtectedRoute`** — Verifica permisos específicos del formato `{ action, resource }`. SuperAdmin tiene acceso total.

### Modelo de permisos

```typescript
interface Permission {
  action: string;   // "read" | "create" | "update" | "delete" | "checkout" | "checkin" | ...
  resource: string; // "inventory" | "bottle" | "station" | "user" | "role" | "pqr" | "client" | "analytics" | ...
}
```

### Roles del sistema

| Rol | Descripción |
|-----|-------------|
| `USER` | Usuario regular con permisos asignados |
| `SUPER_ADMIN` | Administrador del sistema (acceso completo) |
| `SUPER_UNIVERSAL` | Super administrador universal |

---

## 🎛️ Feature Flags — LayeredProviders

El sistema usa **composición dinámica de contextos** en lugar de anidar todos los providers globalmente. Cada página declara los Features que necesita:

```tsx
<LayeredProviders features={[Feature.INVENTORY, Feature.STATION]}>
  <Inventory />
</LayeredProviders>
```

### Features disponibles (19)

| Feature | Contexto que activa |
|---------|-------------------|
| `AUTH` | `AuthProvider` |
| `INVENTORY` | `InventoriesProvider` |
| `STATION` | `StationProvider` |
| `CATALOG` | `BottlesCatalogProvider` |
| `BOTTLES_CLIENT` | `BottleClientProvider` |
| `SENSOR` | `SensorProvider` |
| `NOTIFICATION` | `NotificationProvider` |
| `INVENTORY_LABEL` | `InventoryLabelProvider` |
| `PQR` | `PqrProvider` |
| `USER` | `UserProvider` |
| `ROLE` | `RoleProvider` |
| `CLIENT` | `ClientProvider` |
| `EVENT` | `EventProvider` |
| `CONFIGURATION` | `ConfigurationProvider` |
| `SUPPLIERS` | `SupplierProvider` |
| `SUPPLIES` | `SuppliesProvider` |
| `COCKTAIL` | `CocktailProvider` |
| `POINT_SALE` | `PointSaleProvider` |
| `PHYSICAL_INVENTORY` | `PhysicalInventoryProvider` |

---

## ⏱️ Procesos Automatizados

### ❌ No hay Cron Jobs ni Webhooks en el Frontend

Este es un proyecto frontend (SPA). Los cron jobs, webhooks de Stripe y tareas programadas se ejecutan en el **backend**.

### ⏱️ Polling Client-Side

Existen procesos de polling (consulta periódica) para operaciones de larga duración:

| Proceso | Intervalo | Propósito | Timeout máximo |
|---------|-----------|-----------|---------------|
| Sincronización de botellas | 2,000 ms | Consulta estado del job de sincronización | 10 minutos |
| Importación CSV | 3,000 ms | Consulta estado del job de importación | 15 minutos |
| Progreso genérico de jobs | 7,000 ms | UI de progreso para jobs en background | Variable |

Todos siguen el patrón: `setInterval` → poll endpoint → `COMPLETED`/`FAILED` → `clearInterval`.

### 🔄 Detección de errores del servidor

El interceptor de Axios en `apiConfig.ts` rastrea errores HTTP 500+ consecutivos. Si se superan 2 errores seguidos, está preparado para mostrar un banner de estado del servidor (actualmente comentado).

---

## 📦 Build y Despliegue

### Build de producción

```bash
npm run build
```

Genera la carpeta `dist/` con:
- HTML, JS y CSS minificados
- Assets con hash para cache-busting
- Totalmente estático — puede servirse desde cualquier CDN o servidor estático

### Previsualización local del build

```bash
npm run preview
```

### Hosts permitidos en desarrollo

Configurados en `vite.config.ts`:
- `alliesbar.com`
- `www.alliesbar.com`
- `dev.alliesbar.com`
- `x1j61sm2-5173.use2.devtunnels.ms` (Dev Tunnels de VS Code)

### Alias de paths

`@/` apunta a `./src/` — configurado en `vite.config.ts` y `tsconfig.app.json`.

---

## 📝 Notas Adicionales

### 📦 Dependencias principales

| Paquete | Versión | Uso |
|---------|---------|-----|
| <img src="https://img.shields.io/badge/-React-61DAFB?logo=react&logoColor=black&style=flat-square" /> | 19.1 | UI framework |
| <img src="https://img.shields.io/badge/-React_Router-CA4245?logo=reactrouter&logoColor=white&style=flat-square" /> | 7.6 | Routing SPA |
| <img src="https://img.shields.io/badge/-Tailwind_CSS-06B6D4?logo=tailwindcss&logoColor=white&style=flat-square" /> | 4.1 | Utilidades CSS (v4, nueva sintaxis `@import`) |
| <img src="https://img.shields.io/badge/-Axios-5A29E4?logo=axios&logoColor=white&style=flat-square" /> | 1.10 | HTTP client |
| <img src="https://img.shields.io/badge/-Recharts-22B5BF?logo=data:image/svg+xml;base64,&style=flat-square" /> | 3.1 | Gráficos (dashboard, PAR analysis) |
| <img src="https://img.shields.io/badge/-React_Hook_Form-EC5990?logo=reacthookform&logoColor=white&style=flat-square" /> + <img src="https://img.shields.io/badge/-Zod-3E67B1?logo=zod&logoColor=white&style=flat-square" /> | 7.58 / 3.25 | Formularios con validación |
| <img src="https://img.shields.io/badge/-Framer_Motion-0055FF?logo=framer&logoColor=white&style=flat-square" /> | 12.23 | Animaciones |
| 📊 ExcelJS / jsPDF | 4.4 / 3.0 | Exportación de reportes |
| 🔐 `@simplewebauthn/browser` | 13.1 | Autenticación biométrica |
| 📷 `@zxing/browser` | 0.1 | Escaneo de barcodes |

### <img src="https://img.shields.io/badge/-TypeScript-3178C6?logo=typescript&logoColor=white&style=flat-square" /> Configuración de TypeScript

- **Target:** ES2020
- **Strict mode:** habilitado
- **No unused locals/parameters:** habilitado
- **Module resolution:** bundler (Vite)
- **Path alias:** `@/*` → `./src/*`

### <img src="https://img.shields.io/badge/-ESLint-4B32C3?logo=eslint&logoColor=white&style=flat-square" /> ESLint

- ESLint v9 con flat config
- Plugins: `react-hooks`, `react-refresh`
- TypeScript-ESLint recommended rules
