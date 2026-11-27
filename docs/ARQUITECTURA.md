# Arquitectura — Tienda Online Secret Sweet Maid (Web React)

> Modelo C4 (Contexto → Contenedores → Componentes) de la parte **web** del proyecto.
> Estado de cada pieza: ✅ implementado y probado · 🟡 implementado, falta verificar contra AWS/backend · ⬜ pendiente.

---

## C1 — Contexto del sistema

¿Quién usa el sistema y con qué servicios externos conversa?

```mermaid
flowchart LR
    cliente([👤 Cliente<br/>compra merch, ve maids y eventos])
    admin([👩‍💼 Administradora<br/>mantiene productos y responde mensajes])
    sistema[[🛍️ Tienda Online<br/>Secret Sweet Maid]]
    cognito[(AWS Cognito<br/>identidad y grupos)]
    supabase[(Supabase<br/>PostgreSQL)]
    ntfy[(ntfy<br/>aviso de mensajes nuevos)]

    cliente -- navega, se registra, compra --> sistema
    admin -- administra catálogo y mensajes --> sistema
    sistema -- registra / valida usuarios --> cognito
    sistema -- guarda productos, pedidos, perfiles, mensajes --> supabase
    sistema -- notifica contacto --> ntfy
```

| Actor / sistema | Qué hace | Estado |
|---|---|---|
| Cliente (rol `Cliente`) | Ve la comunidad (historia, maids, eventos), el catálogo y el detalle; usa el carrito; se registra, inicia sesión, compra y revisa "Mi cuenta". | ✅ |
| Administradora (grupo Cognito `Admin`) | Entra a `/admin`: mantenedor de productos y de mensajes de contacto. | 🟡 |
| AWS Cognito | User Pool con login por correo; el grupo `Admin` define el rol. | 🟡 |
| Supabase | Base PostgreSQL donde el backend guarda productos, pedidos, perfiles y mensajes. | 🟡 |
| ntfy | El backend avisa al equipo cuando llega un mensaje de contacto. | 🟡 |

> **Roles:** la pauta propone Estudiante/Docente/Voluntario/Administrador para la app móvil.
> En la tienda web se decidió **mantener `Cliente` y `Admin`** porque corresponden al dominio de una tienda.

---

## C2 — Contenedores

Cómo viaja una petición desde el navegador hasta la base de datos.

```mermaid
flowchart LR
    web["🌐 Web React (SPA)<br/>TypeScript + Vite + Wouter + Tailwind<br/>(Vercel / S3)"]
    gw["API Gateway<br/>(opcional) enruta /api/*<br/>y valida JWT con autorizador Cognito"]
    cognito[(AWS Cognito<br/>User Pool)]
    api["⚙️ API REST fs2-api<br/>Spring Boot (Java 21)<br/>AWS EC2 :8080"]
    db[(Supabase<br/>PostgreSQL)]

    web -- "HTTPS JSON + Authorization: Bearer JWT" --> gw
    gw -- "valida el token" --> cognito
    gw -- "reenvía" --> api
    api -- "InitiateAuth / SignUp / grupos" --> cognito
    api -- "JDBC (JPA)" --> db
```

### Flujo de datos

1. **Navegador → API Gateway**: la SPA llama a `VITE_API_URL` (ej. `https://xxxx.execute-api.us-east-1.amazonaws.com/api`). Todas las llamadas salen de `src/clients/http.ts`, que agrega `Authorization: Bearer <accessToken>`.
2. **API Gateway → Cognito**: el autorizador revisa que el JWT esté firmado por el User Pool y no esté vencido. Rutas públicas (`GET /productos`, `POST /auth/*`, `POST /contacto`, `GET /health`) no exigen token.
3. **API Gateway → EC2**: reenvía la petición al Spring Boot (puerto 8080, grupo de seguridad abierto solo a lo necesario).
4. **Spring Boot → Cognito**: el login y el registro los hace el backend en nombre del usuario (`/auth/login`, `/auth/registro`, verificación por código, clave temporal, recuperación de clave). El navegador **no** guarda credenciales de AWS.
5. **Spring Boot → Supabase**: lee/escribe productos, pedidos (descuenta stock y recalcula el total), perfiles y mensajes.
6. **Respuesta**: siempre con el envoltorio `{ success, data, message }` (tipo `ApiResponse<T>` en `src/clients/types.ts`).

### Contenedores

| Contenedor | Tecnología | Dónde vive | Estado |
|---|---|---|---|
| Web React | React 19, TypeScript, Vite, Wouter, Tailwind 4 | este repositorio | ✅ |
| API Gateway | AWS API Gateway (HTTP API) `fs2-api-gateway` | AWS us-east-1 | ✅ |
| API REST | Spring Boot (`fs2-api`, rama `feature/api`) | AWS EC2 `fs2-api` (t3.small) | ✅ |
| Identidad | AWS Cognito (User Pool `secret-sweet-maid-usuarios` + grupos `Admin`, `CLIENTE`, `VENDEDOR`) | AWS us-east-1 | ✅ |
| Base de datos | Supabase (PostgreSQL) proyecto `secret-sweet-maid` | Supabase us-east-1 | ✅ |

### Infraestructura desplegada (Prueba 3)

| Pieza | Dato | Notas |
|---|---|---|
| Web | https://proyecto-fullstack-ii-react-5rbp.vercel.app | Vercel publica la rama `prueba3-nina` |
| `VITE_API_URL` | `https://sryo2aykke.execute-api.us-east-1.amazonaws.com/api` | variable de entorno en Vercel |
| API Gateway | HTTP API `fs2-api-gateway`, ruta `ANY /api/{proxy+}` | reenvía a `http://<IP elástica>:8080/api/{proxy}` |
| EC2 | Amazon Linux 2023, t3.small, IP elástica, rol `LabInstanceProfile` | servicio systemd `fs2-api` (Java 21) en el puerto 8080 |
| Cognito | User Pool `us-east-1_WGai4zjkT`, cliente `secret-sweet-maid-web` (sin secret, `ALLOW_USER_PASSWORD_AUTH`) | grupos `Admin`, `CLIENTE`, `VENDEDOR` |
| Supabase | proyecto `secret-sweet-maid`, conexión *Session pooler* (IPv4) | Hibernate crea las tablas; el backend siembra los 29 productos |

> Los secretos (contraseña de la base de datos) **no** están en el repositorio: viven solo en el `.env` del servidor EC2.
> En AWS Academy el laboratorio se apaga a las 4 horas: al volver a encenderlo, el EC2 arranca y el servicio `fs2-api` se levanta solo; la IP elástica no cambia.

**Modo sin backend:** si `VITE_API_URL` no está definida, la web funciona en modo demostración (catálogo local en `src/data/productos.ts`, sesión y carrito en LocalStorage). Así se puede revisar la UI sin AWS.

---

## C3 — Componentes de la Web React (arquitectura en capas)

```mermaid
flowchart TB
    subgraph Vista
        pages["pages/<br/>Home, Productos, ProductoDetalle, Carrito,<br/>Login, Register, Contacto, Cuenta, Admin…"]
        templates["components/templates/<br/>LayoutPrincipal, RutaProtegida, RequiereAdmin"]
        organisms["components/organisms/<br/>Menu, Footer"]
        molecules["components/molecules/<br/>ProductoCard, Field, CantidadInput,<br/>CatalogoEstado, MaidCard, Redes, EstadoServidor"]
        atoms["components/atoms/<br/>Boton, Insignia, Photo, PageTitle, Mensaje"]
    end
    subgraph Estado
        contexts["contexts/<br/>SesionProvider, CatalogoProvider, CarritoProvider"]
        hooks["hooks/<br/>useSesion, useProductos,<br/>useSesionContext, useCatalogo, useCarrito"]
    end
    subgraph Datos
        clients["clients/<br/>http.ts (único fetch), types.ts (Request/Response)<br/>api.ts, productos.ts, pedidos.ts, contacto.ts, admin.ts"]
        utils["utils/<br/>carrito, validators, run, storage, auth, cognito, formato"]
        config["config/entorno.ts<br/>(variables VITE_*)"]
    end

    pages --> templates --> organisms --> molecules --> atoms
    pages --> hooks
    organisms --> hooks
    templates --> hooks
    hooks --> contexts
    contexts --> hooks
    hooks --> clients
    contexts --> utils
    clients --> config
    clients -- HTTP --> backend[(fs2-api)]
```

### Responsabilidad de cada capa

| Capa | Carpeta | Responsabilidad | Ejemplo |
|---|---|---|---|
| Páginas | `src/pages` | Una vista por ruta de Wouter; arma la pantalla con componentes y lee el estado con hooks. | `Carrito.tsx` usa `useCarrito()` y `useSesionContext()` |
| Componentes (Atomic Design) | `src/components/{atoms,molecules,organisms,templates}` | UI reutilizable. Los átomos no conocen el negocio; los templates arman la estructura y protegen rutas. | `ProductoCard` = `Photo` + `Boton` |
| Contexts | `src/contexts` | Estado compartido sin prop drilling: sesión, catálogo y carrito. | `CarritoProvider` persiste en LocalStorage |
| Hooks | `src/hooks` | Lógica reutilizable con estado y acceso a los Contexts. | `useProductos` (API o local), `useCarrito` |
| Clients | `src/clients` | Comunicación HTTP tipada. `http.ts` centraliza fetch, token y errores; `types.ts` define cada Request/Response. | `crearPedido(items: ItemPedidoRequest[]): Promise<PedidoResponse>` |
| Utils | `src/utils` | Funciones puras (sin React) fáciles de probar. | `agregarItem`, `validarRun`, `validarCorreo` |
| Config | `src/config` | Lee las variables `VITE_*` en un solo lugar. | `entorno.apiUrl` |

### Rutas (Wouter) y seguridad

| Ruta | Página | Acceso |
|---|---|---|
| `/`, `/historia`, `/maids`, `/eventos` | Comunidad | pública |
| `/productos`, `/productos/:codigo` | Catálogo y detalle | pública |
| `/carrito` | Carrito | pública (finalizar compra exige sesión) |
| `/login`, `/register`, `/contacto` | Formularios | pública |
| `/cuenta` | Mi cuenta | 🔒 `RutaProtegida`: sin sesión redirige a `/login` y vuelve después de entrar |
| `/admin`, `/admin/productos`, `/admin/mensajes` | Mantenedores | 🔒 `RequiereAdmin`: sesión + rol `Admin` |

> La protección en el navegador es solo de experiencia de usuario. La seguridad real la aplica el backend/API Gateway validando el JWT y el grupo `Admin` en cada endpoint.

### Flujo de autenticación (web)

```mermaid
sequenceDiagram
    actor U as Usuario
    participant L as Login.tsx
    participant C as clients/api.ts
    participant B as fs2-api (EC2)
    participant K as Cognito
    participant S as SesionContext

    U->>L: correo + contraseña
    L->>C: api.login({email, password})
    C->>B: POST /auth/login
    B->>K: InitiateAuth (USER_PASSWORD_AUTH)
    K-->>B: accessToken + idToken (o desafío NEW_PASSWORD_REQUIRED)
    B-->>C: { success, data: LoginResponse }
    C->>C: guarda tokens (LocalStorage)
    L->>S: iniciarLocal(sesion con rol desde cognito:groups)
    S-->>U: Menú muestra "Hola, nombre" y, si es Admin, "Mantenedores"
```
