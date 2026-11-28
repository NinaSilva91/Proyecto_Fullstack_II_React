# Diseño UI/UX — Vistas de la Web React

Capturas tomadas de la aplicación real (`npm run build` + `vite preview`), en escritorio (1366×900) y celular (390×844).
Para que las vistas muestren datos, las respuestas del backend se reemplazaron por datos de ejemplo con la misma forma
que entrega `fs2-api` (productos del catálogo, pedidos y un perfil de prueba). Las imágenes están en `docs/mockups/`.

Leyenda: ✅ implementada y funcionando con el backend en AWS · 🟡 implementada con limitaciones · ⬜ en backlog

## Trazabilidad de vistas

| # | Vista | Ruta | Acceso | Estado | Escritorio | Celular |
|---|---|---|---|---|---|---|
| 01 | Entrada: telón cerrado | `/login` (sin sesión) | pública | ✅ | ![](mockups/01-telon-cerrado-escritorio.png) | ![](mockups/01-telon-cerrado-celular.png) |
| 02 | Iniciar sesión (telón abierto; + clave temporal, verificación y olvidé mi contraseña) | `/login` | pública | ✅ | ![](mockups/02-login-escritorio.png) | ![](mockups/02-login-celular.png) |
| 03 | Registro (+ trato de maid café y código de verificación) | `/register` | pública | ✅ | ![](mockups/03-registro-escritorio.png) | ![](mockups/03-registro-celular.png) |
| 04 | Inicio (menú con saludo "Okaerinasaimase, Ojou-sama Carla") | `/` | con sesión | ✅ | ![](mockups/04-inicio-escritorio.png) | ![](mockups/04-inicio-celular.png) |
| 05 | Nuestra historia | `/historia` | con sesión | ✅ | ![](mockups/05-historia-escritorio.png) | ![](mockups/05-historia-celular.png) |
| 06 | Maids | `/maids` | con sesión | ✅ | ![](mockups/06-maids-escritorio.png) | ![](mockups/06-maids-celular.png) |
| 07 | Eventos | `/eventos` | con sesión | ✅ | ![](mockups/07-eventos-escritorio.png) | ![](mockups/07-eventos-celular.png) |
| 08 | Nuestra Merch (catálogo + filtro por maid) | `/productos` | con sesión | ✅ | ![](mockups/08-merch-escritorio.png) | ![](mockups/08-merch-celular.png) |
| 09 | Detalle de producto | `/productos/:codigo` | con sesión | ✅ | ![](mockups/09-detalle-escritorio.png) | ![](mockups/09-detalle-celular.png) |
| 10 | Carrito | `/carrito` | con sesión | ✅ | ![](mockups/10-carrito-escritorio.png) | ![](mockups/10-carrito-celular.png) |
| 11 | Pagar pedido (pago simulado) | `/checkout/:id` | Cliente | ✅ | ![](mockups/11-checkout-escritorio.png) | ![](mockups/11-checkout-celular.png) |
| 12 | Mis pedidos | `/mis-pedidos` | Cliente | ✅ | ![](mockups/12-mis-pedidos-escritorio.png) | ![](mockups/12-mis-pedidos-celular.png) |
| 13 | Mi cuenta (Mi perfil: foto y trato; última compra; mis datos) | `/cuenta` | con sesión | ✅ | ![](mockups/13-mi-cuenta-escritorio.png) | ![](mockups/13-mi-cuenta-celular.png) |
| 14 | Contacto | `/contacto` | con sesión | ✅ | ![](mockups/14-contacto-escritorio.png) | ![](mockups/14-contacto-celular.png) |
| 15 | Dashboard (indicadores, gráficos y predicción de ganancias) | `/vendedor` | Dueño, Admin | ✅ | ![](mockups/15-dashboard-escritorio.png) | ![](mockups/15-dashboard-celular.png) |
| 16 | Productos de la tienda (agregar, editar, quitar, foto) | `/vendedor/productos` | Dueño, Admin | ✅ | ![](mockups/16-productos-tienda-escritorio.png) | ![](mockups/16-productos-tienda-celular.png) |
| 17 | Pedidos de la tienda | `/vendedor/ventas` | Dueño, Admin | ✅ | ![](mockups/17-pedidos-tienda-escritorio.png) | ![](mockups/17-pedidos-tienda-celular.png) |
| 18 | Panel de mantenedores | `/admin` | Admin | ✅ | ![](mockups/18-admin-escritorio.png) | ![](mockups/18-admin-celular.png) |
| 19 | Mantenedor de productos | `/admin/productos` | Admin | ✅ | ![](mockups/19-admin-productos-escritorio.png) | ![](mockups/19-admin-productos-celular.png) |
| 20 | Mantenedor de mensajes | `/admin/mensajes` | Admin | ✅ | ![](mockups/20-admin-mensajes-escritorio.png) | ![](mockups/20-admin-mensajes-celular.png) |
| 21 | Página no encontrada | cualquier otra | con sesión | ✅ | ![](mockups/21-404-escritorio.png) | ![](mockups/21-404-celular.png) |

### Qué cambió respecto de la entrega anterior

- **Toda la tienda exige sesión.** Sin sesión solo existe la entrada del teatro (vistas 01–03), sin barra lateral.
- **Entrada con telón (01–02):** cortinas hechas con CSS; al tocarlas suena un tilín generado con Web Audio y caen estrellas y corazones con la librería `canvas-confetti`. Las chibis de las maids flotan a los costados.
- **Trato de maid café (03, 04, 13):** el registro y Mi perfil permiten elegir Ojou-sama, Goshujin-sama u Okyaku-sama; el menú saluda con ese trato y muestra la foto de perfil.
- **Nombre de la tienda en el menú:** marco blanco doble con borde punteado y un moño.
- **Compra y pago (10–12):** el carrito crea el pedido y lleva al pago simulado; Mis pedidos muestra el estado y permite pagar los pendientes.
- **Dueño/a de la tienda (15–17):** dashboard con gráficos y predicción, administración del catálogo con fotos en S3 y lista de todos los pedidos.

## Pendiente (backlog)

- ⬜ Sección "Clientes" en el panel del dueño (hoy las cuentas se ven en Supabase y en Cognito).
- ⬜ Historial de pagos con filtros por fecha en el dashboard.
- ⬜ Pago real con una pasarela (Webpay, Mercado Pago); hoy es simulado.
- ⬜ En modo local (sin backend) el login no verifica la contraseña de las cuentas registradas (solo la de las cuentas de prueba).
- ⬜ En celular, la cenefa del telón queda fija arriba y el formulario pasa por debajo al hacer scroll.
