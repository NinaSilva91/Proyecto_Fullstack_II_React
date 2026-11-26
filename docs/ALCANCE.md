# Alcance — Tienda Online Secret Sweet Maid (Web React)

Levantamiento funcional de la aplicación web. Los requisitos se escribieron a partir del código real del repositorio
(rutas en `src/App.tsx`, validaciones en `src/utils/validators.ts`, contratos en `src/clients/types.ts`).

**Actores:** Visitante (sin sesión), Cliente (sesión con rol `Cliente`), Administradora (grupo Cognito `Admin`).

---

## 1. Requerimientos funcionales (RF)

| ID | Requerimiento | Actor | Estado |
|---|---|---|---|
| RF01 | Navegar entre páginas con un menú lateral (escritorio) o desplegable ☰ (celular). | Todos | ✅ |
| RF02 | Ver la comunidad: inicio, historia, maids y eventos. | Todos | ✅ |
| RF03 | Ver el catálogo ("Nuestra Merch") con imagen, nombre, precio y stock, y filtrarlo por maid (también con `?maid=`). | Todos | ✅ |
| RF04 | Ver el detalle de un producto, elegir cantidad (sin pasar el stock) y ver productos relacionados. | Todos | ✅ |
| RF05 | Agregar, modificar cantidad, quitar y vaciar el carrito; el carrito se conserva al recargar. | Todos | ✅ |
| RF06 | Registrarse con RUN (validado con dígito verificador), nombre, apellidos, correo, contraseña, fecha de nacimiento, tipo de usuario, región, comuna y dirección. | Visitante | ✅ |
| RF07 | Verificar la cuenta con el código que Cognito envía al correo y reenviar el código. | Visitante | 🟡 |
| RF08 | Iniciar sesión con correo y contraseña; resolver el desafío de clave temporal. | Visitante | ✅ local / 🟡 Cognito |
| RF09 | Recuperar la contraseña con código al correo. | Visitante | 🟡 |
| RF10 | Cerrar sesión. | Cliente, Admin | ✅ |
| RF11 | Finalizar la compra (solo con sesión): el backend crea el pedido, recalcula el total y descuenta stock. | Cliente | ✅ demo / 🟡 backend |
| RF12 | "Mi cuenta": ver perfil y última compra, cambiar dirección, contraseña y correo. Solo con login activo. | Cliente | 🟡 |
| RF13 | Enviar un mensaje de contacto validado. | Todos | ✅ |
| RF14 | Mantenedor de productos: crear, editar y eliminar. Solo rol Admin. | Admin | 🟡 |
| RF15 | Mantenedor de mensajes: listar, marcar leído/nuevo, responder y eliminar. Solo rol Admin. | Admin | 🟡 |
| RF16 | Volver a la página segura solicitada después de iniciar sesión. | Cliente | ✅ |
| RF17 | Mostrar si el servidor está conectado (pie de página, `GET /health`). | Todos | ✅ |

✅ implementado y probado · 🟡 implementado en la web, falta probar contra el backend/AWS · ⬜ pendiente

## 2. Requerimientos no funcionales (RNF)

| ID | Requerimiento | Cómo se cumple |
|---|---|---|
| RNF01 | **Lenguaje:** 100% TypeScript. | `.ts`/`.tsx`, `tsc -b` en el build. |
| RNF02 | **Arquitectura en capas.** | `pages`, `components`, `contexts`, `hooks`, `clients`, `utils`, `config` (ver ARQUITECTURA.md C3). |
| RNF03 | **Atomic Design.** | `components/atoms`, `molecules`, `organisms`, `templates`. |
| RNF04 | **Clients HTTP tipados.** | `clients/types.ts` (Request/Response) + `clients/http.ts` genérico `http.get<TRes>()`, `http.post<TRes, TReq>()`. |
| RNF05 | **Seguridad:** páginas privadas solo con login; token en `Authorization: Bearer`; sin secretos en el repo (`.env` en `.gitignore`). | `RutaProtegida`, `RequiereAdmin`, `http.ts`. |
| RNF06 | **Responsivo:** escritorio, tablet y celular. | Tailwind, grilla de 12 columnas, menú ☰. |
| RNF07 | **Usabilidad:** mensajes de error claros en español, también para errores de red. | `validators.ts`, `ApiError`, `MENSAJE_SIN_CONEXION`. |
| RNF08 | **Accesibilidad:** HTML semántico, `label` en cada campo, `role="alert"` en avisos. | `Field`, `Mensaje`. |
| RNF09 | **Calidad:** pruebas unitarias con cobertura mínima de 30%. | Vitest + Testing Library; `npm run coverage` falla si baja de 30%. |
| RNF10 | **Disponibilidad sin backend:** la web funciona en modo demostración si no hay `VITE_API_URL`. | `useProductos`, `useSesion`. |
| RNF11 | **Rendimiento:** imágenes `.webp` (de 45 MB a 2 MB). | `public/imgs`. |

## 3. Casos de uso

### CU01 — Comprar productos
- **Actor:** Cliente · **Precondición:** catálogo cargado.
- **Flujo principal:**
  1. El cliente abre "Nuestra Merch" y, si quiere, filtra por maid.
  2. Abre un producto, elige la cantidad y presiona "Agregar al carrito". El menú actualiza el contador.
  3. Abre el carrito, ajusta cantidades y presiona "Finalizar compra".
  4. La web envía `POST /pedidos` con `{ items: [{ codigo, cantidad }] }`.
  5. El backend valida stock, recalcula el total y responde el pedido; la web muestra el número de pedido y vacía el carrito.
- **Alternativos:** 3a. Sin sesión → se muestra "inicia sesión" en vez del botón. 5a. Sin stock → se muestra el mensaje del backend y el carrito se mantiene. 5b. Sesión vencida (401) → "Tu sesión expiró".
- **Postcondición:** pedido registrado y stock descontado.

### CU02 — Registrarse
- **Actor:** Visitante.
- **Flujo principal:** completa el formulario → la web valida cada campo (RUN, correo, contraseña segura, edad) → `POST /auth/registro` → Cognito crea la cuenta y envía un código → el visitante ingresa el código (`/auth/confirmar-registro`) → la web lo lleva al login con el aviso "cuenta creada".
- **Alternativos:** correo o RUN ya registrado → mensaje del backend. Código no llegó → "reenviar código".

### CU03 — Iniciar sesión
- **Actor:** Visitante.
- **Flujo principal:** ingresa correo y contraseña → `POST /auth/login` → recibe tokens → la sesión queda en `SesionContext` con rol según `cognito:groups` → vuelve a la página que pidió o al inicio.
- **Alternativos:** clave temporal → pide la clave nueva (`/auth/nueva-contrasena`). Cuenta sin verificar → pide el código. Olvidó la clave → flujo de recuperación en 2 pasos.

### CU04 — Acceder a una página segura
- **Actor:** Visitante/Cliente.
- **Flujo principal:** entra a `/cuenta` → `RutaProtegida` revisa la sesión → si existe, muestra la página.
- **Alternativo:** sin sesión → guarda `/cuenta` como destino y redirige a `/login`; tras entrar vuelve a `/cuenta`.

### CU05 — Administrar productos
- **Actor:** Administradora · **Precondición:** sesión con grupo `Admin`.
- **Flujo principal:** `/admin/productos` → crea o edita con el formulario → `POST/PUT /productos` → la tabla se actualiza. Eliminar pide confirmación → `DELETE /productos/{codigo}`.
- **Alternativo:** usuario sin rol Admin → "Solo para administradoras".

### CU06 — Responder mensajes de contacto
- **Actor:** Administradora.
- **Flujo principal:** `/admin/mensajes` → lista con estado NUEVO/LEÍDO → abre un mensaje, escribe la respuesta → `POST /contacto/mensajes/{id}/respuesta`.

### CU07 — Enviar mensaje de contacto
- **Actor:** Todos.
- **Flujo principal:** completa nombre, correo y comentario (máx. 500) → `POST /contacto` → el backend guarda y notifica por ntfy → "¡Gracias! Tu mensaje fue enviado."

## 4. Flujos principales de navegación

```mermaid
flowchart TD
    inicio[Inicio] --> merch[Nuestra Merch]
    inicio --> comunidad[Historia / Maids / Eventos]
    comunidad -- "Ver su merch (?maid=)" --> merch
    merch --> detalle[Detalle de producto]
    detalle -- Agregar --> carrito[Carrito]
    carrito -- sin sesión --> login[Login]
    login -- no tengo cuenta --> registro[Registro] -- código verificado --> login
    login -- con sesión --> carrito
    carrito -- Finalizar compra --> gracias[Pedido registrado]
    login --> cuenta[🔒 Mi cuenta]
    login -- rol Admin --> admin[🔒 Mantenedores]
    admin --> aprod[Productos]
    admin --> amsj[Mensajes]
```
