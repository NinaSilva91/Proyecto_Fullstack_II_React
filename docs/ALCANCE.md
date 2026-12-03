# Alcance — Tienda Online Secret Sweet Maid (Web React)

Levantamiento funcional de la aplicación web. Los requisitos se escribieron a partir del código real del repositorio
(rutas en `src/App.tsx`, menús por rol en `src/components/organisms/Menu.tsx`, validaciones en `src/utils/validators.ts`,
contratos en `src/clients/types.ts`) y del backend `fs2-api` (rama `feature/api`).

**Modelo del negocio (prototipo):** Secret Sweet Maid es una **plataforma con varias tiendas**, como un centro comercial online.
Cada jefe/a de tienda vende sus productos; la administración es dueña de la plataforma y la mira completa.
Los productos sin jefe/a de tienda pertenecen a la **tienda oficial** de Secret Sweet Maid.

**Actores (3 roles, cada uno con un menú distinto)**

| Actor | Cómo se reconoce | Caso real | Qué ve al entrar |
|---|---|---|---|
| Visitante | sin sesión | Alguien que entra a mirar | Inicio, Nuestra historia, Eventos, Iniciar sesión, Registrarme |
| Cliente (Ojou-sama / Goshujin-sama / Okyaku-sama) | grupo Cognito `CLIENTE` | El que compra | La tienda completa (maids, merch de todas las tiendas, carrito, contacto) + "Mis compras": Mis pedidos y Mi cuenta |
| Jefe/a de tienda | grupo Cognito `VENDEDOR` | El dueño de **una** tienda | "Mi tienda": dashboard de su tienda, sus productos, sus ventas y sus clientes. **No ve los productos ni las ventas de otras tiendas** |
| Admin | grupo Cognito `Admin` (**se crea directamente en Cognito**, no desde el registro) | El dueño de **la plataforma** | "Administración": dashboard general, usuarios (crear, editar y eliminar cuentas), productos de todas las tiendas, pedidos y mensajes. No vende |

**Reglas de cuentas:** cada jefe/a de tienda tiene **una sola tienda**, con un nombre que no se puede repetir.
Desde la página solo se pueden crear cuentas de cliente o de jefe/a de tienda: aunque alguien pida el rol `Admin` en el registro, el backend lo ignora.

> **Roles:** la pauta propone Estudiante/Docente/Voluntario/Administrador para el caso de la app móvil.
> En la tienda web se usan los roles del dominio de un comercio con varias tiendas: `Cliente`, `Jefe/a de tienda` (grupo `VENDEDOR`) y `Admin`.

Leyenda: ✅ implementado y probado · 🟡 implementado con limitaciones · ⬜ pendiente (backlog)

---

## 1. Requerimientos funcionales (RF)

### Páginas públicas y cuenta

| ID | Requerimiento | Actor | Estado |
|---|---|---|---|
| RF01 | **Inicio, Nuestra historia y Eventos son públicos**: se ven sin cuenta. El Inicio termina en el video de la última presentación. | Visitante | ✅ |
| RF02 | La primera vez que alguien sin sesión abre la página aparece un **telón rosado**; al tocarlo suena un tilín mágico, caen estrellas y las cortinas salen de la pantalla. | Visitante | ✅ |
| RF03 | Registrarse con RUN (dígito verificador), nombre, apellidos, correo (`@duocuc.cl`, `@profesor.duocuc.cl`, `@gmail.com`), contraseña segura, fecha de nacimiento, tipo de usuario (cliente o jefe/a de tienda), **nombre de la tienda** (solo jefes/as, único), **trato de maid café** (solo clientes), región, comuna y dirección. | Visitante | ✅ |
| RF04 | Elegir el **trato de maid café** (solo clientes): *Ojou-sama* (señorita), *Goshujin-sama* (amo) u *Okyaku-sama* (invitado/a de honor, sin pronombre). Jefes/as de tienda y admin no lo usan. | Visitante, Cliente | ✅ |
| RF05 | Verificar la cuenta con el código que Cognito envía al correo y reenviarlo. | Visitante | ✅ |
| RF06 | Iniciar sesión; resolver la clave temporal; recuperar la contraseña con código al correo. | Visitante | ✅ |
| RF07 | El menú muestra la sección propia del rol; a los clientes los saluda con su trato ("Okaerinasaimase, **Ojou-sama Carla**") y a jefes/as y admin con "Hola, nombre". | Con sesión | ✅ |
| RF08 | **Mi cuenta → Mi perfil**: foto de perfil (S3) y, para clientes, cambio de trato y "Mi última compra"; además datos, dirección, contraseña y correo. | Con sesión | ✅ |
| RF09 | Contar las **visitas** a la página: una por pestaña del navegador (`POST /visitas`). | Visitante | ✅ |
| RF10 | Cerrar sesión. | Con sesión | ✅ |

### Cliente

| ID | Requerimiento | Estado |
|---|---|---|
| RF11 | Ver las maids y la merch de **todas las tiendas**; cada producto muestra a qué tienda pertenece y se puede filtrar **por tienda** y por maid. | ✅ |
| RF12 | Ver el detalle de un producto, elegir cantidad (sin pasar el stock) y ver relacionados. | ✅ |
| RF13 | Carrito: agregar, cambiar cantidad, quitar y vaciar; se conserva al recargar. | ✅ |
| RF14 | Finalizar la compra: el backend crea el pedido `CREADO`, recalcula el total y descuenta stock. | ✅ |
| RF15 | **Pago simulado** (débito, crédito o transferencia) con validación de tarjeta (Luhn y vencimiento); `4242 4242 4242 4242` se aprueba y la terminada en `0000` se rechaza; solo se guardan los últimos 4 dígitos. | ✅ |
| RF16 | **Mis pedidos**: compras con su estado y "Pagar ahora" para los pendientes. | ✅ |
| RF17 | Enviar un mensaje de contacto validado. | ✅ |

### Jefe/a de tienda

| ID | Requerimiento | Estado |
|---|---|---|
| RF18 | **Dashboard de mi tienda**: ingresos pagados, pedidos, ticket promedio, unidades vendidas, productos e inventario valorizado; gráficos de ingresos de 7 días, más vendidos, productos por categoría y stock bajo. Solo con datos de **su** tienda. | ✅ |
| RF19 | **Predicción de ganancias**: producto (o precio promedio) × unidades por día → ganancia en un día, una semana y 30 días, cortada si se agota el stock. | ✅ |
| RF20 | **Mis productos**: crear (código automático si se deja vacío), editar y eliminar **solo sus productos**, con foto en S3. El backend rechaza con 403 cualquier cambio a productos de otra tienda. | ✅ |
| RF21 | **Mis ventas**: pedidos que incluyen sus productos (solo esas líneas), con estado de pago. | ✅ |
| RF21b | **Mis clientes**: quién le compró a su tienda (pedidos, unidades, total pagado y última compra). Puede verlos pero **no eliminarlos**: eso lo hace la admin. | ✅ |

### Admin (dueña de la plataforma)

| ID | Requerimiento | Estado |
|---|---|---|
| RF22 | **Dashboard general**: usuarios (y nuevos en 7 días), tiendas, productos (y agregados en 7 días), ingresos, unidades vendidas, pedidos pagados, **visitas totales y de hoy**, gráfico de visitas de 7 días, usuarios por tipo y tabla de tiendas con sus productos, unidades vendidas e ingresos. | ✅ |
| RF23 | **Usuarios**: lista de todas las cuentas con su tipo (cliente, jefe/a de tienda, admin), tienda, trato, comuna y fecha de registro; filtro por tipo y búsqueda por nombre o correo. | ✅ |
| RF23b | **Crear, editar y eliminar cuentas** de clientes y jefes/as de tienda: al crear, Cognito envía una contraseña temporal al correo; al editar se puede cambiar el tipo (cliente ↔ jefe/a) y el nombre de la tienda; al eliminar un jefe/a, su tienda se cierra y se borran sus productos. Las cuentas admin no se tocan desde la página. | ✅ |
| RF24 | **Productos**: mantenedor de todos los productos de todas las tiendas, con la tienda de cada uno y la opción de marcar destacados. | ✅ |
| RF25 | **Pedidos**: todos los pedidos de la plataforma. | ✅ |
| RF26 | **Mensajes**: listar, marcar leído/nuevo, responder y eliminar mensajes de contacto. | ✅ |

## 2. Requerimientos no funcionales (RNF)

| ID | Requerimiento | Cómo se cumple |
|---|---|---|
| RNF01 | **Lenguaje:** 100% TypeScript. | `.ts`/`.tsx`, `tsc -b` en el build. |
| RNF02 | **Arquitectura en capas.** | `pages`, `components`, `contexts`, `hooks`, `clients`, `utils`, `config` (ver ARQUITECTURA.md C3). |
| RNF03 | **Atomic Design.** | `components/atoms`, `molecules`, `organisms`, `templates`. |
| RNF04 | **Clients HTTP tipados.** | `clients/types.ts` (Request/Response) + `clients/http.ts` genérico. |
| RNF05 | **Seguridad:** comprar y los paneles exigen login; el panel de jefe/a de tienda exige el rol `Vendedor` y el de administración el rol `Admin`; el backend valida el JWT de Cognito y el rol en cada endpoint y solo deja tocar productos propios; sin secretos en el repo; la tarjeta nunca se guarda completa. | `RutaProtegida`, `RequiereRol`, `RequiereAdmin`, `UsuarioActual` (backend). |
| RNF06 | **Responsivo:** escritorio, tablet y celular. | Tailwind, grilla de 12 columnas, menú desplegable. |
| RNF07 | **Usabilidad:** mensajes claros en español, también para errores de red. | `validators.ts`, `ApiError`. |
| RNF08 | **Accesibilidad:** `label` en cada campo, `role="alert"` en avisos, telón como botón con nombre accesible; animaciones apagadas con "reducir movimiento". | `Field`, `Telon`, `index.css`. |
| RNF09 | **Calidad:** pruebas unitarias con cobertura mínima de 30%. | Vitest + Testing Library: 133 pruebas, cobertura de líneas 75%. |
| RNF10 | **Disponibilidad:** Inicio, Historia y Eventos funcionan aunque el servidor de AWS esté apagado; sin `VITE_API_URL` la web corre en modo demostración. El contador de visitas falla en silencio si no hay servidor. | `useProductos`, `utils/visitas.ts`. |
| RNF11 | **Fotos:** JPG, PNG, WEBP o GIF de hasta 3 MB en un bucket S3 privado, servidas por el backend. | `SubirImagen`, `ImagenController`. |

## 3. Casos de uso

### CU01 — Mirar la página sin cuenta
- **Actor:** Visitante.
- **Flujo principal:** abre la página → aparece el telón → lo toca → se abre y ve el Inicio (hasta el video) → navega a Nuestra historia o Eventos.
- **Alternativo:** intenta ver la merch → la página lo manda a Iniciar sesión; después de entrar va al **Inicio**.

### CU02 — Registrarse
- **Actor:** Visitante.
- **Flujo principal:** completa el formulario (incluye tipo de usuario y "¿Cómo quieres que te llamemos?") → `POST /auth/registro` → Cognito crea la cuenta, la agrega al grupo `CLIENTE` o `VENDEDOR` y envía un código → confirma el código → va al login.
- **Alternativo:** elige "Jefe/a de tienda" → la página pide el nombre de la tienda; si ya existe otra tienda con ese nombre, el backend responde "Ya existe una tienda llamada …".
- **Nota:** las cuentas **Admin no se registran desde la página**: se crean en la consola de Cognito y se agregan al grupo `Admin`.

### CU03 — Iniciar sesión
- **Actor:** Visitante.
- **Flujo principal:** correo y contraseña → `POST /auth/login` → tokens → la web lee el rol (`cognito:groups`) y el perfil (`GET /usuarios/mi`) → saluda (a los clientes, con su trato) → **todos los roles van al Inicio de la página**; desde ahí cada uno usa su sección del menú.

### CU04 — Comprar y pagar
- **Actor:** Cliente.
- **Flujo principal:** Nuestra Merch → filtra por tienda o maid → agrega al carrito → "Finalizar compra" (`POST /pedidos`) → `/checkout/{id}` → paga con datos de prueba (`POST /pedidos/{id}/pagar`) → pedido `PAGADO`.
- **Alternativos:** sin stock → aviso. Tarjeta rechazada → el pedido queda pendiente y se paga después desde Mis pedidos.

### CU05 — Personalizar mi perfil
- **Actor:** Con sesión.
- **Flujo principal:** Mi cuenta → Mi perfil → sube la foto (`POST /imagenes?carpeta=perfiles`) y elige el trato → `PATCH /usuarios/perfil` → el menú cambia al instante.

### CU06 — Administrar mi tienda
- **Actor:** Jefe/a de tienda.
- **Flujo principal:** inicia sesión → Dashboard de mi tienda (`GET /productos/mios` + `GET /pedidos/ventas`) → revisa ingresos, más vendidos y stock bajo → usa la predicción → Mis productos: agrega uno con foto (`POST /productos`, queda a nombre de su tienda), lo edita o lo elimina → Mis ventas → Mis clientes (`GET /pedidos/clientes`).
- **Alternativo:** intenta editar un producto de otra tienda (por ejemplo, llamando a la API a mano) → el backend responde 403 "Solo puedes modificar los productos de tu tienda".

### CU07 — Supervisar la plataforma
- **Actor:** Admin.
- **Flujo principal:** inicia sesión → Dashboard general (`GET /admin/resumen`) → revisa tiendas, usuarios por tipo y visitas → Usuarios (`GET /admin/usuarios`) → filtra por "Jefes/as de tienda" → "Nueva cuenta" (`POST /admin/usuarios`) crea un jefe/a con su tienda; "Editar" (`PUT`) cambia sus datos o su tipo; "Eliminar" (`DELETE`) borra la cuenta en Cognito y en la base.
- **Alternativo:** un cliente o jefe/a de tienda abre `/admin` → "Solo para administradoras"; el backend además responde 403.

### CU08 — Responder mensajes de contacto
- **Actor:** Admin.
- **Flujo principal:** Mensajes → abre uno → responde (`POST /contacto/mensajes/{id}/respuesta`).

## 4. Flujos principales de navegación

```mermaid
flowchart TD
    telon[Telón] -- tocar --> inicio[Inicio público: hasta el video]
    inicio --> historia[Nuestra historia]
    inicio --> eventos[Eventos]
    inicio --> login[Iniciar sesión]
    login -- no tengo cuenta --> registro[Registro + tipo + trato] -- código verificado --> login
    login -- Cliente --> merch[Nuestra Merch: todas las tiendas]
    merch --> detalle[Detalle] --> carrito[Carrito] --> checkout[Pagar pedido] --> mispedidos[Mis pedidos]
    login -- Jefe/a de tienda --> dmt[Dashboard de mi tienda]
    dmt --> misprod[Mis productos]
    dmt --> misventas[Mis ventas]
    dmt --> misclientes[Mis clientes]
    login -- Admin --> dg[Dashboard general]
    dg --> usuarios[Usuarios: crear, editar, eliminar]
    dg --> aprod[Productos de todas las tiendas]
    dg --> apedidos[Pedidos]
    dg --> amsj[Mensajes]
```
