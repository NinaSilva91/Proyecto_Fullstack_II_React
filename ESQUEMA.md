# Esquema: cómo funciona la tienda por dentro

Explicación corta y visual. El detalle técnico está en [docs/ARQUITECTURA.md](docs/ARQUITECTURA.md).

## 1) Las piezas

```
 ┌───────────────┐     ┌──────────────┐     ┌──────────────────────┐     ┌────────────────┐
 │  Página web   │ ──▶ │ API Gateway  │ ──▶ │ Backend Spring Boot  │ ──▶ │   Supabase     │
 │ React (Vercel)│     │  (la puerta) │     │   en AWS EC2         │     │ (base de datos)│
 └───────────────┘     └──────────────┘     └──────────────────────┘     └────────────────┘
                                                   │            │
                                                   ▼            ▼
                                            ┌───────────┐  ┌─────────┐
                                            │  Cognito  │  │   S3    │
                                            │ (cuentas) │  │ (fotos) │
                                            └───────────┘  └─────────┘
```

| Pieza | En palabras simples |
|---|---|
| Página web | Lo que ve la persona. Está publicada en Vercel. |
| API Gateway | La puerta de entrada: recibe todo y lo pasa al backend. |
| Backend | El "cerebro": revisa quién eres, qué puedes hacer y guarda los datos. |
| Cognito | Guarda las cuentas, las contraseñas (cifradas) y los roles. Manda los códigos al correo. |
| Supabase | La base de datos: productos, pedidos, perfiles, mensajes y visitas. |
| S3 | Donde se guardan las fotos de productos y de perfil. |

## 2) Qué pasa al iniciar sesión

```
Correo + contraseña ─▶ Backend ─▶ Cognito: "¿es correcta?"
                                   └─▶ sí: entrega un token (una "pulsera de acceso")
Página guarda el token ─▶ en cada acción lo muestra ─▶ el backend revisa quién eres y tu rol
Siempre se llega al Inicio y el menú muestra la sección de tu rol.
```

## 3) Qué pasa al comprar

```
Carrito ─▶ "Finalizar compra" ─▶ Backend crea el pedido (revisa stock y recalcula el total)
        ─▶ Pagar (pago de prueba) ─▶ el pedido queda PAGADO
        ─▶ la venta aparece en el dashboard del jefe/a de esa tienda y en el de la admin
```

## 4) Un menú distinto por rol

| Sin cuenta | Cliente | Jefe/a de tienda | Admin |
|---|---|---|---|
| Inicio, Historia, Eventos, Iniciar sesión, Registrarme | Tienda completa + **Mis compras** | **Mi tienda**: dashboard, productos, ventas, clientes | **Administración**: dashboard general, usuarios, productos, pedidos, mensajes |

## 5) Carpetas del código

| Carpeta | Qué guarda |
|---|---|
| `src/pages` | Una página por ruta |
| `src/components` | Piezas de pantalla (Atomic Design: átomos → moléculas → organismos → templates) |
| `src/contexts` y `src/hooks` | El estado compartido: sesión, catálogo y carrito |
| `src/clients` | Todo lo que habla con el backend, con sus tipos |
| `src/utils` | Funciones puras (validaciones, cálculos del dashboard, pago…) |
| `docs/` | Documentación de la entrega |
