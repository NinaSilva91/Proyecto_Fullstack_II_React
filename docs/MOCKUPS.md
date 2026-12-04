# Diseño UI/UX — Vistas de la Web React

Capturas tomadas de la aplicación real (`npm run build` + `vite preview`), en escritorio (1366×900) y celular (390×844).
Para que las vistas muestren datos, las respuestas del backend se reemplazaron por **datos de ejemplo** con la misma forma
que entrega `fs2-api` (productos, pedidos, usuarios, tiendas y visitas de prueba). Las imágenes están en `docs/mockups/`.

Leyenda: ✅ implementada y funcionando con el backend en AWS · 🟡 implementada con limitaciones · ⬜ en backlog

## Un menú distinto para cada tipo de usuario

| Visitante (sin sesión) | Cliente | Jefe/a de tienda | Admin |
|---|---|---|---|
| Inicio, Nuestra historia, Eventos, Iniciar sesión, Registrarme | Inicio, Historia, Maids, Eventos, Nuestra Merch, Carrito, Contacto + **Mis compras**: Mis pedidos, Mi cuenta | Inicio, Eventos, Ver todas las tiendas + **Mi tienda**: Dashboard de mi tienda, Mis productos, Mis ventas, Mis clientes, Mi cuenta | Inicio, Eventos + **Administración**: Dashboard general, Usuarios, Productos, Pedidos, Mensajes, Mi cuenta |

## Trazabilidad de vistas

| # | Vista | Ruta | Quién la ve | Estado | Escritorio | Celular |
|---|---|---|---|---|---|---|
| 01 | Entrada: telón (primera visita sin sesión) | `/` | Visitante | ✅ | ![](mockups/01-telon-cerrado-escritorio.png) | ![](mockups/01-telon-cerrado-celular.png) |
| 02 | Inicio público (termina en el video) | `/` | Visitante | ✅ | ![](mockups/02-inicio-publico-escritorio.png) | ![](mockups/02-inicio-publico-celular.png) |
| 03 | Iniciar sesión | `/login` | Visitante | ✅ | ![](mockups/03-login-escritorio.png) | ![](mockups/03-login-celular.png) |
| 04 | Registro (tipo de usuario + trato de maid café) | `/register` | Visitante | ✅ | ![](mockups/04-registro-escritorio.png) | ![](mockups/04-registro-celular.png) |
| 05 | Nuestra historia | `/historia` | Visitante | ✅ | ![](mockups/05-historia-escritorio.png) | ![](mockups/05-historia-celular.png) |
| 06 | Eventos | `/eventos` | Visitante | ✅ | ![](mockups/06-eventos-escritorio.png) | ![](mockups/06-eventos-celular.png) |
| 07 | Inicio con sesión (menú del cliente: "Mis compras") | `/` | Cliente | ✅ | ![](mockups/07-inicio-cliente-escritorio.png) | ![](mockups/07-inicio-cliente-celular.png) |
| 08 | Maids | `/maids` | Cliente | ✅ | ![](mockups/08-maids-escritorio.png) | ![](mockups/08-maids-celular.png) |
| 09 | Nuestra Merch: todas las tiendas, filtro por tienda y por maid | `/productos` | Cliente | ✅ | ![](mockups/09-merch-tiendas-escritorio.png) | ![](mockups/09-merch-tiendas-celular.png) |
| 10 | Detalle de producto | `/productos/:codigo` | Cliente | ✅ | ![](mockups/10-detalle-escritorio.png) | ![](mockups/10-detalle-celular.png) |
| 11 | Carrito | `/carrito` | Cliente | ✅ | ![](mockups/11-carrito-escritorio.png) | ![](mockups/11-carrito-celular.png) |
| 12 | Pagar pedido (pago simulado) | `/checkout/:id` | Cliente | ✅ | ![](mockups/12-checkout-escritorio.png) | ![](mockups/12-checkout-celular.png) |
| 13 | Mis pedidos | `/mis-pedidos` | Cliente | ✅ | ![](mockups/13-mis-pedidos-escritorio.png) | ![](mockups/13-mis-pedidos-celular.png) |
| 14 | Mi cuenta (foto de perfil y trato) | `/cuenta` | Con sesión | ✅ | ![](mockups/14-mi-cuenta-escritorio.png) | ![](mockups/14-mi-cuenta-celular.png) |
| 15 | Contacto | `/contacto` | Cliente | ✅ | ![](mockups/15-contacto-escritorio.png) | ![](mockups/15-contacto-celular.png) |
| 16 | Dashboard de mi tienda (+ predicción de ganancias) | `/vendedor` | Jefe/a de tienda | ✅ | ![](mockups/16-dashboard-mi-tienda-escritorio.png) | ![](mockups/16-dashboard-mi-tienda-celular.png) |
| 17 | Mis productos (solo los de su tienda) | `/vendedor/productos` | Jefe/a de tienda | ✅ | ![](mockups/17-mis-productos-escritorio.png) | ![](mockups/17-mis-productos-celular.png) |
| 18 | Mis ventas | `/vendedor/ventas` | Jefe/a de tienda | ✅ | ![](mockups/18-mis-ventas-escritorio.png) | ![](mockups/18-mis-ventas-celular.png) |
| 19 | Dashboard general (tiendas, usuarios, ventas y visitas) | `/admin` | Admin | ✅ | ![](mockups/19-admin-dashboard-general-escritorio.png) | ![](mockups/19-admin-dashboard-general-celular.png) |
| 20 | Usuarios: lista, crear, editar y eliminar cuentas | `/admin/usuarios` | Admin | ✅ | ![](mockups/20-admin-usuarios-escritorio.png) | ![](mockups/20-admin-usuarios-celular.png) |
| 25 | Mis clientes (quién le compró a la tienda) | `/vendedor/clientes` | Jefe/a de tienda | ✅ | ![](mockups/25-mis-clientes-escritorio.png) | ![](mockups/25-mis-clientes-celular.png) |
| 26 | Nueva cuenta (formulario de la admin) | `/admin/usuarios` | Admin | ✅ | ![](mockups/26-admin-nueva-cuenta-escritorio.png) | ![](mockups/26-admin-nueva-cuenta-celular.png) |
| 21 | Productos de todas las tiendas | `/admin/productos` | Admin | ✅ | ![](mockups/21-admin-productos-escritorio.png) | ![](mockups/21-admin-productos-celular.png) |
| 22 | Pedidos de la plataforma | `/admin/pedidos` | Admin | ✅ | ![](mockups/22-admin-pedidos-escritorio.png) | ![](mockups/22-admin-pedidos-celular.png) |
| 23 | Mensajes de contacto | `/admin/mensajes` | Admin | ✅ | ![](mockups/23-admin-mensajes-escritorio.png) | ![](mockups/23-admin-mensajes-celular.png) |
| 24 | Página no encontrada | cualquier otra | Todos | ✅ | ![](mockups/24-404-escritorio.png) | ![](mockups/24-404-celular.png) |

### Qué cambió respecto de la entrega anterior

- **Inicio, Nuestra historia y Eventos son públicos** (vistas 02, 05 y 06) y el Inicio termina en el video.
- **Varias tiendas (prototipo):** cada jefe/a de tienda es una tienda; la merch muestra la tienda de cada producto y se filtra por tienda (09).
- **Jefe/a de tienda (16–18):** ve solo su tienda: su dashboard, sus productos y sus ventas.
- **1 jefe/a = 1 tienda:** el registro de jefe/a pide un nombre de tienda que no se puede repetir.
- **Mis clientes (25):** el jefe/a ve quién le compró, pero no puede borrar cuentas.
- **Gestión de cuentas (20, 26):** la admin crea, edita y elimina cuentas de clientes y jefes/as de tienda; las cuentas admin solo se manejan en Cognito.
- **Admin (19–23):** panel propio de dueña de la plataforma: dashboard general con tiendas, usuarios y **contador de visitas**, y lista de usuarios con su tipo.
- El telón ahora sale completo de la pantalla al abrirse, para no tapar el menú.

## Pendiente (backlog)

Ideas del equipo que no son parte de la pauta y quedan para una siguiente versión:

- ⬜ **Eventos creados por los jefes/as de tienda**, con estados automáticos según la hora (vigente, en proceso, por finalizar, finalizado) y manuales con motivo (pospuesto, cancelado). Hoy los eventos son fijos.
- ⬜ **Inscripción a eventos** y cuántas personas se inscribieron.
- ⬜ **Avisos por correo** (inscripción, cambios, 1 día y 3 horas antes). Limitación conocida: AWS Academy solo permite enviar a correos verificados y los avisos programados se perderían con el laboratorio apagado; la alternativa es mostrarlos dentro de la página.
- ⬜ **Mini edición de la tienda:** logo y banner de cada tienda.
- ⬜ **Vista "ver como cliente / ver como jefe de tienda"** para la admin.
- ⬜ Pago real con una pasarela (Webpay, Mercado Pago); hoy es simulado.
- ⬜ Las cuentas creadas antes de esta versión no tienen fecha de registro (aparecen como "Antes del registro de fechas").
