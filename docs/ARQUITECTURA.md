# Arquitectura — Tienda Online Secret Sweet Maid (Web React)

> Modelo C4 (Contexto → Contenedores → Componentes) de la parte **web** del proyecto.
> Estado de cada pieza: ✅ implementado y probado contra AWS · 🟡 implementado con limitaciones · ⬜ pendiente.

---

## C1 — Contexto del sistema

¿Quién usa el sistema y con qué servicios externos conversa?

```mermaid
flowchart LR
    visitante([Visitante<br/>mira Inicio, Historia y Eventos])
    cliente([Cliente<br/>compra en todas las tiendas y paga])
    duena([Jefe/a de tienda<br/>administra SU tienda])
    admin([Admin<br/>dueña de la plataforma])
    sistema[[Tienda Online<br/>Secret Sweet Maid]]
    cognito[(AWS Cognito<br/>identidad y grupos)]
    supabase[(Supabase<br/>PostgreSQL)]
    s3[(AWS S3<br/>fotos de productos y perfiles)]

    visitante -- navega sin cuenta --> sistema
    cliente -- se registra, compra y paga --> sistema
    duena -- vende sus productos y revisa sus ventas --> sistema
    admin -- supervisa tiendas, usuarios y visitas --> sistema
    sistema -- registra / valida usuarios y roles --> cognito
    sistema -- guarda productos, pedidos, perfiles y mensajes --> supabase
    sistema -- guarda y entrega fotos --> s3
```

| Actor / sistema | Qué hace | Estado |
|---|---|---|
| Visitante (sin sesión) | Ve Inicio (hasta el video), Nuestra historia y Eventos; puede registrarse o iniciar sesión. Cada visita se cuenta. | ✅ |
| Cliente (grupo `CLIENTE`) | Ve la merch de todas las tiendas, compra, paga (simulado), revisa "Mis pedidos" y personaliza su perfil (foto y trato de maid café). | ✅ |
| Jefe/a de tienda (grupo `VENDEDOR`) | Dashboard de **su** tienda con predicción de ganancias; crea, edita y elimina **solo sus** productos; ve **sus** ventas. | ✅ |
| Admin (grupo `Admin`, creado en Cognito) | Dashboard general (tiendas, usuarios, ventas y visitas), lista de usuarios, productos y pedidos de todas las tiendas, mensajes. | ✅ |
| AWS Cognito | User Pool con login por correo y verificación por código; los grupos definen el rol. | ✅ |
| Supabase | Base PostgreSQL donde el backend guarda productos, pedidos, perfiles y mensajes. | ✅ |
| AWS S3 | Bucket privado con las fotos de productos y de perfil; el backend las sube y las entrega. | ✅ |

> **Roles:** la pauta propone Estudiante/Docente/Voluntario/Administrador para la app móvil.
> La web es una plataforma con varias tiendas (prototipo): `Cliente`, `Jefe/a de tienda` (grupo `VENDEDOR`, una tienda por persona) y `Admin` (dueña de la plataforma).

---

## C2 — Contenedores

Cómo viaja una petición desde el navegador hasta la base de datos.

```mermaid
flowchart LR
    web["Web React (SPA)<br/>TypeScript + Vite + Wouter + Tailwind<br/>(Vercel)"]
    gw["API Gateway (HTTP API)<br/>ANY /api/{proxy+}"]
    api["API REST fs2-api<br/>Spring Boot (Java 21)<br/>AWS EC2 :8080"]
    cognito[(AWS Cognito<br/>User Pool)]
    db[(Supabase<br/>PostgreSQL)]
    s3[(AWS S3<br/>fotos)]

    web -- "HTTPS JSON + Authorization: Bearer JWT" --> gw
    gw -- "reenvía" --> api
    api -- "SignUp / InitiateAuth / grupos<br/>y valida la firma del JWT" --> cognito
    api -- "JDBC (JPA)" --> db
    api -- "PutObject / GetObject" --> s3
```

### Flujo de datos

1. **Navegador → API Gateway**: la SPA llama a `VITE_API_URL` (`https://sryo2aykke.execute-api.us-east-1.amazonaws.com/api`). Todas las llamadas salen de `src/clients/http.ts`, que agrega `Authorization: Bearer <accessToken>`.
2. **API Gateway → EC2**: la ruta `ANY /api/{proxy+}` reenvía la petición tal cual al Spring Boot (puerto 8080). El Gateway no tiene autorizador: la validación del token la hace el backend.
3. **Spring Boot valida el JWT**: como *OAuth2 Resource Server*, revisa que el token esté firmado por el User Pool de Cognito y no esté vencido; el rol sale del claim `cognito:groups` y de la tabla `usuario_roles` (`UsuarioActual`). Rutas públicas: `/auth/**`, `GET /health`, `GET /productos/**`, `GET /imagenes/**`, `POST /contacto` y `POST /visitas`; el resto exige token. `/admin/**` exige además el rol `Admin`, y un jefe/a de tienda solo puede modificar productos con su `vendedor_id`. Los roles de la base se sincronizan con los grupos de Cognito en cada petición (Cognito manda).
4b. **Spring Boot → Cognito (admin):** desde el panel de usuarios la admin crea (`AdminCreateUser`, con contraseña temporal por correo), edita (grupos y nombre) y elimina (`AdminDeleteUser`) cuentas de clientes y jefes/as de tienda, usando el rol `LabInstanceProfile` del EC2.
4. **Spring Boot → Cognito**: el login y el registro los hace el backend en nombre del usuario (`/auth/login`, `/auth/registro`, verificación por código, clave temporal, recuperación de clave). El navegador **no** guarda credenciales de AWS.
5. **Spring Boot → Supabase**: lee/escribe productos (cada uno con su jefe/a de tienda en `vendedor_id`), pedidos (descuenta stock, recalcula el total y registra el pago simulado), perfiles (trato, foto y fecha de registro), mensajes y el contador de **visitas** (una fila por día).
6. **Spring Boot → S3**: las fotos subidas (`POST /imagenes`) se guardan en el bucket privado `fs2-api-fotos-…` y se entregan con `GET /imagenes/{productos|perfiles}/{archivo}`; nadie entra directo al bucket.
7. **Respuesta**: siempre con el envoltorio `{ success, data, message }` (tipo `ApiResponse<T>` en `src/clients/types.ts`).

### Contenedores

| Contenedor | Tecnología | Dónde vive | Estado |
|---|---|---|---|
| Web React | React 19, TypeScript, Vite, Wouter, Tailwind 4 | este repositorio | ✅ |
| API Gateway | AWS API Gateway (HTTP API) `fs2-api-gateway` | AWS us-east-1 | ✅ |
| API REST | Spring Boot (`fs2-api`, rama `feature/api`) | AWS EC2 `fs2-api` (t3.small) | ✅ |
| Identidad | AWS Cognito (User Pool `secret-sweet-maid-usuarios` + grupos `Admin`, `CLIENTE`, `VENDEDOR`) | AWS us-east-1 | ✅ |
| Base de datos | Supabase (PostgreSQL) proyecto `secret-sweet-maid` | Supabase us-east-1 | ✅ |
| Fotos | AWS S3, bucket privado `fs2-api-fotos-<cuenta>` (carpetas `productos/` y `perfiles/`) | AWS us-east-1 | ✅ |

### Infraestructura desplegada (Prueba 3)

| Pieza | Dato | Notas |
|---|---|---|
| Web | https://proyecto-fullstack-ii-react-5rbp.vercel.app | Vercel publica la rama `main` (Gitflow: `feature/*` → `develop` → `release/*` → `main`) |
| `VITE_API_URL` | `https://sryo2aykke.execute-api.us-east-1.amazonaws.com/api` | variable de entorno en Vercel |
| API Gateway | HTTP API `fs2-api-gateway`, ruta `ANY /api/{proxy+}` | reenvía a `http://<IP elástica>:8080/api/{proxy}` |
| EC2 | Amazon Linux 2023, t3.small, IP elástica, rol `LabInstanceProfile` | servicio systemd `fs2-api` (Java 21) en el puerto 8080 |
| Cognito | User Pool `us-east-1_WGai4zjkT`, cliente `secret-sweet-maid-web` (sin secret, `ALLOW_USER_PASSWORD_AUTH`) | grupos `Admin`, `CLIENTE`, `VENDEDOR` |
| Supabase | proyecto `secret-sweet-maid`, conexión *Session pooler* (IPv4) | Hibernate crea las tablas; el backend siembra los 29 productos |
| S3 | bucket `fs2-api-fotos-<cuenta>` | variable `S3_BUCKET` en el `.env` del EC2; acceso con el rol `LabInstanceProfile` |

> Los secretos (contraseña de la base de datos) **no** están en el repositorio: viven solo en el `.env` del servidor EC2.
> En AWS Academy el laboratorio se apaga a las 4 horas: al volver a encenderlo, el EC2 arranca y el servicio `fs2-api` se levanta solo; la IP elástica no cambia.

**Modo sin backend:** si `VITE_API_URL` no está definida, la web funciona en modo demostración (catálogo local en `src/data/productos.ts`, sesión y carrito en LocalStorage). Así se puede revisar la UI sin AWS.

---

## C3 — Componentes de la Web React (arquitectura en capas)

```mermaid
flowchart TB
    subgraph Vista
        pages["pages/<br/>Home, Historia, Eventos (públicas), Productos, ProductoDetalle, Carrito,<br/>Checkout, MisPedidos, Login, Register, Contacto, Cuenta,<br/>vendedor/* (jefe/a de tienda), admin/* (AdminPanel, AdminUsuarios…)"]
        templates["components/templates/<br/>LayoutPrincipal, RutaProtegida, RequiereRol, RequiereAdmin"]
        organisms["components/organisms/<br/>Menu (un menú por rol), Footer, Telon,<br/>GestionProductos, PerfilMaid"]
        molecules["components/molecules/<br/>ProductoCard, Field, CantidadInput, SubirImagen, Graficos,<br/>CatalogoEstado, MaidCard, Redes, EstadoServidor"]
        atoms["components/atoms/<br/>Boton, Insignia, Photo, PageTitle, Mensaje"]
    end
    subgraph Estado
        contexts["contexts/<br/>SesionProvider, CatalogoProvider, CarritoProvider"]
        hooks["hooks/<br/>useSesion, useProductos, useDatosRemotos,<br/>useSesionContext, useCatalogo, useCarrito"]
    end
    subgraph Datos
        clients["clients/<br/>http.ts (único fetch), types.ts (Request/Response)<br/>api.ts, productos.ts, pedidos.ts, contacto.ts, admin.ts, vendedor.ts"]
        utils["utils/<br/>carrito, validators, run, storage, auth, cognito, formato,<br/>roles, tratamiento, pago, dashboard, magia, imagen, visitas, adminVista"]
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
| Utils | `src/utils` | Funciones puras (sin React) fáciles de probar. | `agregarItem`, `validarRun`, `luhnValido`, `predecirGanancia`, `saludoMaid` |
| Config | `src/config` | Lee las variables `VITE_*` en un solo lugar. | `entorno.apiUrl` |

### Rutas (Wouter) y seguridad

| Ruta | Página | Acceso |
|---|---|---|
| `/`, `/historia`, `/eventos` | Inicio (hasta el video), historia, eventos | pública |
| `/login`, `/register` | Formularios | pública |
| `/maids`, `/productos`, `/productos/:codigo`, `/carrito`, `/contacto` | Maids, merch de todas las tiendas, detalle, carrito, contacto | 🔒 `RutaProtegida` (sesión) |
| `/checkout/:id`, `/mis-pedidos`, `/cuenta` | Pago simulado, mis pedidos, mi cuenta y perfil | 🔒 sesión |
| `/vendedor`, `/vendedor/productos`, `/vendedor/ventas`, `/vendedor/clientes` | Dashboard de mi tienda, mis productos, mis ventas, mis clientes | 🔒 `RequiereRol`: Jefe/a de tienda |
| `/admin`, `/admin/usuarios`, `/admin/productos`, `/admin/pedidos`, `/admin/mensajes` | Dashboard general, usuarios, productos, pedidos y mensajes de la plataforma | 🔒 `RequiereAdmin`: rol `Admin` |

Sin sesión, cualquier ruta privada guarda el destino y redirige a `/login`; después de entrar vuelve ahí.

> La protección en el navegador es solo de experiencia de usuario. La seguridad real la aplica el backend validando el JWT y el rol en cada endpoint (por ejemplo, `POST /productos` responde 403 a un cliente).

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
    L->>C: api.miPerfil()
    C->>B: GET /usuarios/mi (Bearer token)
    B-->>C: perfil con tratamiento y fotoPerfil
    L->>S: iniciarLocal(sesion: rol desde cognito:groups + trato + foto)
    S-->>U: Menú saluda "Okaerinasaimase, Ojou-sama Carla" y muestra "Mis compras", "Mi tienda" o "Administración" según el rol
```
