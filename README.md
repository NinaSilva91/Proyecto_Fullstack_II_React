# Tienda Online Secret Sweet Maid

Plataforma web de la comunidad de cosplay **Secret Sweet Maid**: varias tiendas venden su merch, los clientes compran
y la administración supervisa todo. Proyecto de **DSY1104 – Desarrollo Fullstack II (Duoc UC)**, Prueba 3.

| | |
|---|---|
| **Equipo** | Yanina Silva · David Montoya |
| **Página publicada** | https://proyecto-fullstack-ii-react-5rbp.vercel.app |
| **Repositorio** | https://github.com/NinaSilva91/Proyecto_Fullstack_II_React |
| **Web (este código)** | React 19 · TypeScript · Vite · Wouter · Tailwind 4 |
| **Backend** | Spring Boot (Java 21) en AWS EC2 — rama `feature/api` de este repositorio |
| **Nube** | AWS API Gateway · AWS Cognito · AWS S3 · Supabase (PostgreSQL) · Vercel |

> La documentación completa está en [`/docs`](docs): [ARQUITECTURA.md](docs/ARQUITECTURA.md) (modelo C4),
> [ALCANCE.md](docs/ALCANCE.md) (requerimientos y casos de uso) y [MOCKUPS.md](docs/MOCKUPS.md) (todas las vistas y backlog).

---

## 1. Qué hace la página

| Quién | Qué puede hacer |
|---|---|
| **Visitante** (sin cuenta) | Ver Inicio, Nuestra historia y Eventos; registrarse o iniciar sesión. La primera visita se abre con un telón rosado. |
| **Cliente** | Ver la merch de **todas las tiendas** (filtro por tienda y por maid), carrito, compra con **pago simulado**, Mis pedidos, Mi cuenta. Elige su trato de maid café: *Ojou-sama*, *Goshujin-sama* u *Okyaku-sama*. |
| **Jefe/a de tienda** | Una cuenta = **una tienda** con nombre único. Dashboard de su tienda (ventas, más vendidos, stock bajo y **predicción de ganancias**), Mis productos (con fotos en S3), Mis ventas y Mis clientes. |
| **Admin** | Dashboard general (tiendas, usuarios, ventas y **visitas**), crear / editar / eliminar cuentas de clientes y jefes/as, productos y pedidos de todas las tiendas, mensajes de contacto. La cuenta admin se crea directamente en Cognito. |

Al iniciar sesión, cualquier cuenta llega al **Inicio** y cada rol ve su propia sección en el menú.

## 2. Cómo está armado

```
Navegador (Vercel) ──HTTPS + token──▶ API Gateway ──▶ Spring Boot en EC2 ──▶ Supabase (datos)
                                                          │ ├──▶ Cognito (cuentas y roles)
                                                          │ └──▶ S3 (fotos)
```

- La página nunca habla directo con la base de datos ni guarda contraseñas: inicia sesión **a través del backend**, que valida con Cognito y devuelve un token.
- El backend revisa el token y el **rol** en cada petición (por ejemplo, un jefe/a solo puede modificar productos de su tienda).
- Detalle en [docs/ARQUITECTURA.md](docs/ARQUITECTURA.md).

### Capas del frontend

```
src/
├── pages/        una página por ruta (Wouter); públicas, de cliente, vendedor/* (jefe/a) y admin/*
├── components/   Atomic Design: atoms → molecules → organisms → templates (RutaProtegida, RequiereRol, RequiereAdmin)
├── contexts/     SesionContext, CatalogoContext, CarritoContext
├── hooks/        useSesion, useProductos, useCarrito, useCatalogo, useDatosRemotos…
├── clients/      http.ts (único fetch, agrega el token) + types.ts (Request/Response) + un client por tema
├── utils/        funciones puras: validaciones, RUN, carrito, pago, dashboard, roles, trato de maid café…
├── config/       variables VITE_*
└── data/         catálogo, maids, eventos y regiones para el modo demostración
```

## 3. Base de datos

| Dato | Valor |
|---|---|
| Motor | PostgreSQL en **Supabase** (proyecto `secret-sweet-maid`) |
| Panel de Supabase | https://supabase.com/dashboard/project/axlbuqsksqpchqanblfb |
| URL de conexión (JDBC, *Session pooler*) | `jdbc:postgresql://aws-2-us-east-1.pooler.supabase.com:5432/postgres?sslmode=require` |
| Usuario | `postgres.axlbuqsksqpchqanblfb` |
| Contraseña | **No se publica.** Vive solo en el `.env` del servidor EC2 (variable `DATABASE_PASSWORD`). |
| Tablas principales | `usuarios`, `usuario_roles`, `productos`, `pedidos`, `pedido_items`, `mensajes_contacto`, `visitas` (las crea Hibernate) |

## 4. Cómo ejecutarlo

### Opción A — la página real (con AWS)
1. AWS Academy → **Learner Lab** → **Start Lab** y esperar el círculo verde.
2. Esperar unos 3 minutos: el servidor EC2 y el backend arrancan solos.
3. Abrir https://proyecto-fullstack-ii-react-5rbp.vercel.app (abajo debe decir **Conectado**).

> El laboratorio se apaga a las 4 horas. Sin el lab encendido la página abre, pero no se puede iniciar sesión.

### Opción B — en el computador, modo demostración (sin AWS)
```bash
npm install
npm run dev        # http://localhost:5173
```
Sin `VITE_API_URL` la tienda usa datos del navegador. Cuentas de prueba: `admin@gmail.com` / `1234` y `vendedor@gmail.com` / `1234`.

### Variables de entorno
Copiar `.env.example` como `.env.local`. Para usar el backend en AWS:
```
VITE_API_URL=https://sryo2aykke.execute-api.us-east-1.amazonaws.com/api
```

## 5. Pruebas

```bash
npm test             # 134 pruebas (Vitest + React Testing Library)
npm run coverage     # reporte de cobertura (líneas ≈ 75 %; mínimo exigido 30 %)
npm run lint         # oxlint
npm run build        # TypeScript + Vite
```
Se prueban la lógica (`utils`), los componentes (menú por rol, telón, formularios) y las páginas (login, registro,
carrito, pago, paneles de jefe/a y admin).

## 6. Flujo de trabajo en GitHub (Gitflow)

| Rama | Para qué sirve |
|---|---|
| `main` | Versión **entregada**. Vercel publica esta rama. Cada entrega lleva una etiqueta (`v3.0.0` = Prueba 3). |
| `develop` | Integración: aquí se juntan las features terminadas antes de una entrega. |
| `feature/*` | Una rama por funcionalidad, creada desde `develop` y devuelta a `develop` con un Pull Request. Ej: `feature/montoya-silva` (trabajo de la Prueba 3 del equipo). |
| `release/*` | Preparación de una entrega (`release/v3.0.0`): solo ajustes finales; se une a `main` y a `develop`. |
| `hotfix/*` | Arreglo urgente sobre `main`; se une a `main` y a `develop`. |
| `feature/api` | **Backend** Spring Boot (proyecto aparte con su propio historial; se despliega en EC2). |

Ramas de entregas anteriores que se conservan como historial: `developer`, `feature/Sweet_Maid-0.1`,
`feature/conectar-api`, `feature/secret-sweet-maid-integral`.

## 7. Documentos

| Archivo | Contenido |
|---|---|
| [docs/ARQUITECTURA.md](docs/ARQUITECTURA.md) | C4: contexto, contenedores (Vercel → API Gateway → EC2 → Cognito / Supabase / S3) y componentes |
| [docs/ALCANCE.md](docs/ALCANCE.md) | Requerimientos funcionales y no funcionales, casos de uso y flujos |
| [docs/MOCKUPS.md](docs/MOCKUPS.md) | Capturas de las 26 vistas (escritorio y celular), trazabilidad y backlog |
| [ESQUEMA.md](ESQUEMA.md) | Explicación visual y sencilla de cómo funciona la tienda por dentro |
| [DESPLIEGUE.md](DESPLIEGUE.md) | Cómo se publica la web y cómo se actualiza el backend en AWS |
| [BACKLOG.md](BACKLOG.md) | Lo que queda pendiente |
