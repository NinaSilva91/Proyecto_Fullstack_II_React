# Diseño UI/UX — Vistas de la Web React

Capturas tomadas de la aplicación real (`npm run build && npm run preview`) en **modo sin backend**,
en escritorio (1366×900) y celular (390×844). Las imágenes están en `docs/mockups/`.

Leyenda: ✅ implementada y funcionando · 🟡 implementada, necesita el backend/AWS para mostrar datos reales · ⬜ en backlog

## Trazabilidad de vistas

| # | Vista | Ruta | Acceso | Estado | Escritorio | Celular |
|---|---|---|---|---|---|---|
| 01 | Inicio | `/` | pública | ✅ | ![](mockups/01-inicio-escritorio.png) | ![](mockups/01-inicio-celular.png) |
| 02 | Nuestra historia | `/historia` | pública | ✅ | ![](mockups/02-historia-escritorio.png) | ![](mockups/02-historia-celular.png) |
| 03 | Maids | `/maids` | pública | ✅ | ![](mockups/03-maids-escritorio.png) | ![](mockups/03-maids-celular.png) |
| 04 | Eventos | `/eventos` | pública | ✅ | ![](mockups/04-eventos-escritorio.png) | ![](mockups/04-eventos-celular.png) |
| 05 | Nuestra Merch (catálogo + filtro) | `/productos` | pública | ✅ | ![](mockups/05-merch-escritorio.png) | ![](mockups/05-merch-celular.png) |
| 06 | Detalle de producto | `/productos/:codigo` | pública | ✅ | ![](mockups/06-detalle-escritorio.png) | ![](mockups/06-detalle-celular.png) |
| 07 | Carrito | `/carrito` | pública (comprar exige login) | ✅ compra demo · 🟡 pedido real | ![](mockups/07-carrito-escritorio.png) | ![](mockups/07-carrito-celular.png) |
| 08 | Iniciar sesión (+ clave temporal, verificación y "olvidé mi contraseña") | `/login` | pública | ✅ local · 🟡 Cognito | ![](mockups/08-login-escritorio.png) | ![](mockups/08-login-celular.png) |
| 09 | Registro (+ código de verificación) | `/register` | pública | ✅ local · 🟡 Cognito | ![](mockups/09-registro-escritorio.png) | ![](mockups/09-registro-celular.png) |
| 10 | Contacto | `/contacto` | pública | ✅ local · 🟡 backend | ![](mockups/10-contacto-escritorio.png) | ![](mockups/10-contacto-celular.png) |
| 11 | Mi cuenta (perfil, última compra, cambiar dirección/clave/correo) | `/cuenta` | 🔒 login | 🟡 sin backend muestra "no disponible" | ![](mockups/11-mi-cuenta-escritorio.png) | ![](mockups/11-mi-cuenta-celular.png) |
| 12 | Panel de mantenedores | `/admin` | 🔒 Admin | ✅ | ![](mockups/12-admin-escritorio.png) | ![](mockups/12-admin-celular.png) |
| 13 | Mantenedor de productos | `/admin/productos` | 🔒 Admin | 🟡 | ![](mockups/13-admin-productos-escritorio.png) | ![](mockups/13-admin-productos-celular.png) |
| 14 | Mantenedor de mensajes | `/admin/mensajes` | 🔒 Admin | 🟡 | ![](mockups/14-admin-mensajes-escritorio.png) | ![](mockups/14-admin-mensajes-celular.png) |
| 15 | Página no encontrada | cualquier otra | pública | ✅ | ![](mockups/15-404-escritorio.png) | ![](mockups/15-404-celular.png) |

> Las vistas 🟡 muestran "No pudimos comunicarnos con la tienda" o "no disponible" en las capturas porque se tomaron sin backend.
> Al configurar `VITE_API_URL` apuntando al fs2-api en EC2 se deben volver a capturar con datos reales.

## Pendiente (backlog)

- ⬜ Conectar y probar contra el backend fs2-api desplegado en EC2 (vistas 07, 10, 11, 13, 14).
- ⬜ Configurar API Gateway con autorizador Cognito y probar login/registro reales (vistas 08, 09).
- ⬜ Volver a tomar las capturas 🟡 con datos reales.
- ⬜ Historial completo de pedidos en "Mi cuenta" (hoy muestra la última compra).
- ⬜ En modo local, el login no verifica la contraseña de las cuentas registradas (solo la del admin de prueba).
