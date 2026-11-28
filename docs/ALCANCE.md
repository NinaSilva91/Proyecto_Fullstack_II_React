# Alcance — Tienda Online Secret Sweet Maid (Web React)

Levantamiento funcional de la aplicación web. Los requisitos se escribieron a partir del código real del repositorio
(rutas en `src/App.tsx`, validaciones en `src/utils/validators.ts`, contratos en `src/clients/types.ts`)
y del backend `fs2-api` (rama `feature/api`).

**Actores**

| Actor | Cómo se reconoce | Qué puede hacer |
|---|---|---|
| Visitante | sin sesión | Solo ve la entrada del teatro: iniciar sesión o registrarse. |
| Cliente | grupo Cognito `CLIENTE` | Ve la comunidad y el catálogo, compra, paga y revisa sus pedidos y su perfil. |
| Dueño/a de la tienda | grupo Cognito `VENDEDOR` | Todo lo del cliente + dashboard, administrar el catálogo y ver todos los pedidos. |
| Administrador/a | grupo Cognito `Admin` | Mantenedores de productos y mensajes, dashboard y pedidos. |

> **Roles:** la pauta propone Estudiante/Docente/Voluntario/Administrador para el caso de la app móvil.
> En la tienda web se usan los roles del dominio de una tienda: `Cliente`, `Dueño/a de la tienda` (grupo `VENDEDOR`) y `Admin`.

Leyenda: ✅ implementado y probado contra el backend en AWS · 🟡 implementado, con limitaciones indicadas · ⬜ pendiente (backlog)

---

## 1. Requerimientos funcionales (RF)

### Entrada y cuenta

| ID | Requerimiento | Actor | Estado |
|---|---|---|---|
| RF01 | Antes de iniciar sesión se muestra una **entrada de teatro**: telón rosado que se abre al tocarlo (sonido mágico + lluvia de estrellas) y deja el formulario al centro, sin barra lateral. | Visitante | ✅ |
| RF02 | Registrarse con RUN (dígito verificador), nombre, apellidos, correo (`@duocuc.cl`, `@profesor.duocuc.cl`, `@gmail.com`), contraseña segura, fecha de nacimiento, tipo de usuario, **trato de maid café**, región, comuna y dirección. | Visitante | ✅ |
| RF03 | Elegir el **trato de maid café**: *Ojou-sama* (señorita), *Goshujin-sama* (amo) u *Okyaku-sama* (invitado/a de honor, sin pronombre). | Visitante, Cliente | ✅ |
| RF04 | Verificar la cuenta con el código que Cognito envía al correo y reenviar el código. | Visitante | ✅ |
| RF05 | Iniciar sesión con correo y contraseña; resolver el desafío de clave temporal; recuperar la contraseña con código al correo. | Visitante | ✅ |
| RF06 | Al entrar, el menú saluda según el trato: "Okaerinasaimase, **Ojou-sama Carla**" (en vez de mostrar "Cliente"). | Cliente, Dueño | ✅ |
| RF07 | **Mi cuenta → Mi perfil**: subir foto de perfil (se guarda en S3) y cambiar el trato. | Cliente, Dueño | ✅ |
| RF08 | **Mi cuenta**: ver perfil y última compra; cambiar dirección, contraseña y correo (con confirmación previa). | Cliente, Dueño | ✅ |
| RF09 | Cerrar sesión. | Todos con sesión | ✅ |

### Tienda (solo con sesión)

| ID | Requerimiento | Actor | Estado |
|---|---|---|---|
| RF10 | Navegar con menú lateral (escritorio) o desplegable (celular); el nombre de la tienda va en un marco con moño. | Con sesión | ✅ |
| RF11 | Ver la comunidad: inicio, historia, maids y eventos. | Con sesión | ✅ |
| RF12 | Ver el catálogo ("Nuestra Merch") con foto, nombre, precio y stock, y filtrarlo por maid (también con `?maid=`). | Con sesión | ✅ |
| RF13 | Ver el detalle de un producto, elegir cantidad (sin pasar el stock) y ver productos relacionados. | Con sesión | ✅ |
| RF14 | Agregar, cambiar cantidad, quitar y vaciar el carrito; se conserva al recargar. | Con sesión | ✅ |
| RF15 | Finalizar la compra: el backend crea el pedido (estado `CREADO`), recalcula el total y descuenta stock. | Cliente | ✅ |
| RF16 | **Pago simulado** del pedido con débito, crédito o transferencia: valida la tarjeta (algoritmo de Luhn y vencimiento); la tarjeta `4242 4242 4242 4242` se aprueba y la terminada en `0000` se rechaza. Solo se guardan los últimos 4 dígitos. El pedido pasa a `PAGADO`. | Cliente | ✅ |
| RF17 | **Mis pedidos**: lista de compras con su estado y botón "Pagar ahora" para los pendientes. | Cliente | ✅ |
| RF18 | Enviar un mensaje de contacto validado. | Con sesión | ✅ |
| RF19 | Volver a la página segura solicitada después de iniciar sesión. | Con sesión | ✅ |
| RF20 | Mostrar si el servidor está conectado (pie de página, `GET /health`). | Con sesión | ✅ |

### Dueño/a de la tienda y administración

| ID | Requerimiento | Actor | Estado |
|---|---|---|---|
| RF21 | **Dashboard**: ingresos pagados, pedidos (pagados y pendientes), ticket promedio, unidades vendidas, cantidad de productos y valor del inventario. | Dueño, Admin | ✅ |
| RF22 | Gráficos del dashboard: ingresos de los últimos 7 días, productos más vendidos, productos por categoría y lista de stock bajo. | Dueño, Admin | ✅ |
| RF23 | **Predicción de ganancias**: elegir un producto (o el precio promedio) y unidades vendidas por día → ganancia en un día, una semana y 30 días; si el stock no alcanza, avisa en cuántos días se agota y corta la predicción. Muestra también la proyección a 30 días según el promedio diario real. | Dueño, Admin | ✅ |
| RF24 | **Productos de la tienda**: agregar, editar y quitar cualquier producto, subir su foto (S3) y marcarlo como destacado. | Dueño, Admin | ✅ |
| RF25 | **Pedidos de la tienda**: todos los pedidos con comprador, productos, total y estado de pago. | Dueño, Admin | ✅ |
| RF26 | Mantenedor de mensajes de contacto: listar, marcar leído/nuevo, responder y eliminar. | Admin | ✅ |

## 2. Requerimientos no funcionales (RNF)

| ID | Requerimiento | Cómo se cumple |
|---|---|---|
| RNF01 | **Lenguaje:** 100% TypeScript. | `.ts`/`.tsx`, `tsc -b` en el build. |
| RNF02 | **Arquitectura en capas.** | `pages`, `components`, `contexts`, `hooks`, `clients`, `utils`, `config` (ver ARQUITECTURA.md C3). |
| RNF03 | **Atomic Design.** | `components/atoms`, `molecules`, `organisms`, `templates`. |
| RNF04 | **Clients HTTP tipados.** | `clients/types.ts` (Request/Response) + `clients/http.ts` genérico `http.get<TRes>()`, `http.post<TRes, TReq>()`, `subirArchivo()` para fotos. |
| RNF05 | **Seguridad:** toda la tienda exige login; rutas del dueño y del admin exigen rol; el backend valida el JWT de Cognito y el rol en cada endpoint; sin secretos en el repo (`.env` en `.gitignore`); la tarjeta nunca se guarda completa. | `RutaProtegida`, `RequiereRol`, `RequiereAdmin`, `UsuarioActual` (backend). |
| RNF06 | **Responsivo:** escritorio, tablet y celular. | Tailwind, grilla de 12 columnas, menú desplegable. |
| RNF07 | **Usabilidad:** mensajes claros en español, también para errores de red. | `validators.ts`, `ApiError`, `MENSAJE_SIN_CONEXION`. |
| RNF08 | **Accesibilidad:** `label` en cada campo, `role="alert"` en avisos, el telón es un botón con nombre accesible y las animaciones se apagan con "reducir movimiento". | `Field`, `Mensaje`, `Telon`, `index.css`. |
| RNF09 | **Calidad:** pruebas unitarias con cobertura mínima de 30%. | Vitest + Testing Library: 118 pruebas, cobertura de líneas 73%; `npm run coverage` falla si baja de 30%. |
| RNF10 | **Disponibilidad sin backend:** si no hay `VITE_API_URL`, la web funciona en modo demostración (catálogo local, sesión y carrito en LocalStorage). | `useProductos`, `useSesion`. |
| RNF11 | **Rendimiento:** imágenes `.webp`; el sonido se genera con Web Audio (sin archivos de audio). | `public/imgs`, `utils/magia.ts`. |
| RNF12 | **Fotos:** solo JPG, PNG, WEBP o GIF de hasta 3 MB; se guardan en un bucket S3 privado y se sirven a través del backend. | `SubirImagen`, `ImagenController`. |

## 3. Casos de uso

### CU01 — Entrar a la tienda (telón)
- **Actor:** Visitante.
- **Flujo principal:** abre la página → ve el telón cerrado → lo toca → suena el tilín mágico, caen estrellitas y las cortinas se recogen → aparece el formulario de inicio de sesión al centro.
- **Alternativo:** si ya abrió el telón en esta visita, al ir de login a registro aparece abierto.

### CU02 — Registrarse
- **Actor:** Visitante.
- **Flujo principal:** completa el formulario (incluye "¿Cómo quieres que te llamemos?") → la web valida cada campo → `POST /auth/registro` → Cognito crea la cuenta, la agrega al grupo `CLIENTE` o `VENDEDOR` y envía un código → el visitante ingresa el código (`/auth/confirmar-registro`) → va al login con el aviso "cuenta creada".
- **Alternativos:** correo o RUN ya registrado → mensaje del backend. Código no llegó → "reenviar código".

### CU03 — Iniciar sesión
- **Actor:** Visitante.
- **Flujo principal:** correo y contraseña → `POST /auth/login` → recibe tokens → la web lee el rol (`cognito:groups`) y el perfil (`GET /usuarios/mi`: trato y foto) → saluda "Okaerinasaimase, Ojou-sama Carla" → el cliente va al inicio y el dueño a su dashboard.
- **Alternativos:** clave temporal → pide la clave nueva. Cuenta sin verificar → pide el código. Olvidó la clave → recuperación en 2 pasos.

### CU04 — Comprar y pagar
- **Actor:** Cliente.
- **Flujo principal:**
  1. Abre "Nuestra Merch", filtra por maid, abre un producto y lo agrega al carrito.
  2. En el carrito presiona "Finalizar compra" → `POST /pedidos` → el backend valida stock, recalcula el total y crea el pedido `CREADO`.
  3. La web abre `/checkout/{id}`; elige débito, crédito o transferencia y escribe los datos de prueba.
  4. `POST /pedidos/{id}/pagar` → el backend valida la tarjeta y deja el pedido `PAGADO` con la referencia "Crédito **** 4242".
- **Alternativos:** sin stock → mensaje del backend y el carrito se mantiene. Tarjeta rechazada → "El banco rechazó el pago", el pedido sigue pendiente y se puede pagar después desde "Mis pedidos".
- **Postcondición:** pedido pagado, stock descontado y la venta aparece en el dashboard.

### CU05 — Personalizar mi perfil
- **Actor:** Cliente o Dueño.
- **Flujo principal:** Mi cuenta → Mi perfil → sube una foto (`POST /imagenes?carpeta=perfiles`) y elige el trato → "Guardar perfil" → `PATCH /usuarios/perfil` → el menú cambia el saludo y la foto al instante.

### CU06 — Revisar el negocio (dashboard)
- **Actor:** Dueño/a de la tienda.
- **Flujo principal:** inicia sesión → entra a Dashboard → la web pide `GET /productos` y `GET /pedidos/ventas` y calcula indicadores y gráficos → elige un producto y mueve la barra de unidades por día → ve la ganancia estimada por día, semana y mes.
- **Alternativo:** sin ventas pagadas → los gráficos de ventas aparecen vacíos con el aviso "Aún no hay ventas pagadas".

### CU07 — Administrar productos
- **Actor:** Dueño/a de la tienda o Admin.
- **Flujo principal:** Productos → completa el formulario (el código se genera solo si se deja vacío) y sube la foto → `POST /productos` → aparece en la tabla y en la tienda. Editar → `PUT /productos/{codigo}`. Quitar pide confirmación → `DELETE /productos/{codigo}`.
- **Alternativo:** un cliente intenta entrar → "Zona de la dueña de la tienda"; el backend además responde 403.

### CU08 — Ver los pedidos de la tienda
- **Actor:** Dueño/a de la tienda o Admin.
- **Flujo principal:** Pedidos → `GET /pedidos/ventas` → tabla con comprador, productos, total y estado, más totales de pedidos, pagados e ingresos.

### CU09 — Responder mensajes de contacto
- **Actor:** Admin.
- **Flujo principal:** `/admin/mensajes` → lista con estado NUEVO/LEÍDO → abre un mensaje y responde → `POST /contacto/mensajes/{id}/respuesta`.

### CU10 — Enviar mensaje de contacto
- **Actor:** Con sesión.
- **Flujo principal:** nombre, correo y comentario (máx. 500) → `POST /contacto` → "¡Gracias! Tu mensaje fue enviado."

## 4. Flujos principales de navegación

```mermaid
flowchart TD
    telon[Telón cerrado] -- tocar --> login[Iniciar sesión]
    login -- no tengo cuenta --> registro[Registro + trato de maid café] -- código verificado --> login
    login -- rol Cliente --> inicio[Inicio]
    login -- rol Dueño --> dashboard[Dashboard]
    inicio --> comunidad[Historia / Maids / Eventos]
    comunidad -- "Ver su merch (?maid=)" --> merch[Nuestra Merch]
    inicio --> merch --> detalle[Detalle de producto]
    detalle -- Agregar --> carrito[Carrito]
    carrito -- Finalizar compra --> checkout[Pagar pedido]
    checkout -- aprobado --> mispedidos[Mis pedidos]
    mispedidos -- pendiente: Pagar ahora --> checkout
    inicio --> cuenta[Mi cuenta: perfil, foto y trato]
    dashboard --> productos[Productos de la tienda]
    dashboard --> pedidos[Pedidos de la tienda]
    login -- rol Admin --> admin[Mantenedores]
    admin --> aprod[Productos]
    admin --> amsj[Mensajes]
```
