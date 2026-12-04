# Backlog — Secret Sweet Maid

Lo entregado en la Prueba 3 está en [docs/ALCANCE.md](docs/ALCANCE.md). Esto es lo que queda para una siguiente versión
(el detalle y el estado de cada vista están en [docs/MOCKUPS.md](docs/MOCKUPS.md)).

## Ideas del equipo (propuestas de David Montoya, revisadas en conjunto)

- [ ] **Eventos creados por los jefes/as de tienda**, con estados automáticos según la hora (vigente, en proceso,
      por finalizar, finalizado) y manuales con motivo (pospuesto, cancelado).
- [ ] **Inscripción a eventos** y contador de inscritos para quien lo publica.
- [ ] **Avisos de eventos** (inscripción, cambios, 1 día y 3 horas antes). Limitación: AWS Academy solo envía correos
      a direcciones verificadas y el laboratorio se apaga; la alternativa es mostrarlos dentro de la página.
- [ ] **Logo y banner** de cada tienda.
- [ ] Vista **"ver como cliente / ver como jefe/a de tienda"** para la admin.

## Mejoras técnicas

- [ ] Pago real con una pasarela (Webpay, Mercado Pago); hoy es simulado.
- [ ] Fecha de registro para las cuentas creadas antes de esta versión.
- [ ] Pruebas automáticas del backend (hoy solo prueba que la aplicación arranca).

## Hecho en la Prueba 3

- [x] Inicio, Historia y Eventos públicos; el Inicio termina en el video.
- [x] Roles con menús distintos: cliente, jefe/a de tienda (1 cuenta = 1 tienda) y admin.
- [x] Dashboard del jefe/a con predicción de ganancias; Mis productos, Mis ventas y Mis clientes.
- [x] Panel de admin: dashboard general, visitas, usuarios (crear, editar, eliminar).
- [x] Pago simulado, Mis pedidos, fotos en S3, trato de maid café, telón de entrada.
- [x] Backend en EC2 con API Gateway, Cognito y Supabase; web en Vercel.
- [x] Documentación C4, alcance, mockups y 134 pruebas (≈ 75 % de cobertura).
