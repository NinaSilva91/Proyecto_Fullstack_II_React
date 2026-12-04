// @vitest-environment jsdom
// pruebas del panel de vendedor, mis pedidos y pago CON backend (fetch simulado)
import { screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("../config/entorno", () => ({
  entorno: { apiUrl: "https://api.test/api", modoAuth: "local", oidc: { authority: "", clientId: "", redirectUri: "", scope: "" }, cognitoDominio: "" },
}));

import { Rutas } from "../App";
import LayoutPrincipal from "../components/templates/LayoutPrincipal";
import { conSesion, renderConProviders } from "../test/renderConProviders";

const producto = {
  id: 1, codigo: "V1", nombre: "Llavero Nina", descripcion: "Hecho a mano", precio: 2500, stock: 2, stockCritico: 3,
  categoria: "grupal", tipo: "llavero", imagen: "/api/imagenes/productos/a.jpg", destacado: false, vendedorId: "u1", vendedorNombre: "Nina",
};
const venta = { pedidoId: 9, fecha: "2026-11-27T12:00:00Z", estado: "PAGADO", compradorEmail: "ana@gmail.com", lineas: [{ codigoProducto: "V1", nombre: "Llavero Nina", precioUnitario: 2500, cantidad: 2 }], totalVendedor: 5000 };
const pedido = { id: 7, fecha: "2026-11-27T12:00:00Z", estado: "CREADO", total: 3000, lineas: [{ codigoProducto: "V1", nombre: "Llavero Nina", precioUnitario: 1500, cantidad: 2 }] };

type Respuesta = { status?: number; body: unknown };
let rutas: Record<string, Respuesta>;
const llamadas: { url: string; init?: RequestInit }[] = [];

beforeEach(() => {
  llamadas.length = 0;
  rutas = {
    "GET /api/productos/mios": { body: { success: true, data: [producto] } },
    "GET /api/pedidos/ventas": { body: { success: true, data: [venta] } },
    "GET /api/pedidos/mios": { body: { success: true, data: [pedido, { ...pedido, id: 8, estado: "PAGADO", metodoPago: "CREDITO", referenciaPago: "Crédito **** 4242" }] } },
    "GET /api/productos": { body: { success: true, data: [producto] } },
    "GET /api/health": { body: { success: true } },
    "POST /api/visitas": { body: { success: true, data: 1 } },
    "GET /api/admin/resumen": { body: { success: true, data: {
      clientes: 5, jefesDeTienda: 2, admins: 1, usuariosNuevos7Dias: 3, productos: 31, productosNuevos7Dias: 2,
      unidadesVendidas: 12, pedidos: 9, pedidosPagados: 7, ingresos: 45600, visitasTotales: 120, visitasHoy: 14,
      visitasUltimos7Dias: [{ dia: "2026-12-02", cantidad: 10 }, { dia: "2026-12-03", cantidad: 14 }],
      tiendas: [{ vendedorId: null, nombre: "Secret Sweet Maid (tienda oficial)", productos: 29, unidadesVendidas: 10, ingresos: 40600 },
                { vendedorId: "u1", nombre: "Nina", productos: 2, unidadesVendidas: 2, ingresos: 5000 }] } } },
    "GET /api/pedidos/clientes": { body: { success: true, data: [
      { usuarioId: "c1", nombre: "Carla Pérez", email: "carla@gmail.com", pedidos: 2, pedidosPagados: 1, unidades: 3, totalPagado: 5000, ultimaCompra: "2026-12-01T12:00:00Z" },
    ] } },
    "POST /api/admin/usuarios": { status: 201, body: { success: true, data: { id: "n1", email: "nueva@gmail.com", nombre: "Nueva", roles: ["VENDEDOR"], tipo: "VENDEDOR", nombreTienda: "Tienda Nueva" } } },
    "PUT /api/admin/usuarios/u2": { body: { success: true, data: { id: "u2", email: "carla@gmail.com", nombre: "Carla", roles: ["CLIENTE"], tipo: "CLIENTE" } } },
    "DELETE /api/admin/usuarios/u2": { body: { success: true, data: null } },
    "GET /api/admin/usuarios": { body: { success: true, data: [
      { id: "u1", email: "nina@duoc.cl", nombre: "Nina", roles: ["VENDEDOR"], tipo: "VENDEDOR", tratamiento: "OJOU", comuna: "Santiago", fechaRegistro: "2026-12-01T12:00:00Z" },
      { id: "u2", email: "carla@gmail.com", nombre: "Carla", apellidos: "Pérez", roles: ["CLIENTE"], tipo: "CLIENTE", tratamiento: "OJOU", comuna: "Maipú", fechaRegistro: null },
      { id: "u3", email: "admin@duocuc.cl", nombre: "Admin", roles: ["Admin"], tipo: "ADMIN" },
    ] } },
    "POST /api/auth/registro": { status: 201, body: { success: true, data: { id: "u2", email: "carla@gmail.com", nombre: "Carla Pérez", roles: ["CLIENTE"], requiereVerificacion: true } } },
    "GET /api/usuarios/mi": { body: { success: true, data: { id: "u1", email: "nina@duoc.cl", nombre: "Nina", roles: ["CLIENTE"], tratamiento: "OKYAKU" } } },
    "PATCH /api/usuarios/perfil": { body: { success: true, data: { id: "u1", email: "nina@duoc.cl", nombre: "Nina", roles: ["CLIENTE"], tratamiento: "OJOU" } } },
    "POST /api/pedidos/7/pagar": { body: { success: true, data: { ...pedido, estado: "PAGADO", metodoPago: "DEBITO", referenciaPago: "Débito **** 4242" } } },
    "POST /api/productos": { status: 201, body: { success: true, data: producto } },
    "POST /api/imagenes": { status: 201, body: { success: true, data: { ruta: "/api/imagenes/productos/nueva.png" } } },
  };
  vi.stubGlobal("fetch", vi.fn(async (url: string, init?: RequestInit) => {
    llamadas.push({ url, init });
    const clave = `${init?.method ?? "GET"} ${new URL(url).pathname}`;
    const r = rutas[clave] ?? { status: 404, body: { success: false, message: "no existe" } };
    return { ok: (r.status ?? 200) < 400, status: r.status ?? 200, json: async () => r.body } as Response;
  }));
});
afterEach(() => vi.unstubAllGlobals());

const app = (
  <LayoutPrincipal>
    <Rutas />
  </LayoutPrincipal>
);

describe("panel de vendedor", () => {
  it("muestra el resumen con stock bajo e ingresos", async () => {
    conSesion("Vendedor");
    renderConProviders(app, { ruta: "/vendedor" });
    expect(await screen.findByText("quedan 2")).toBeInTheDocument();
    expect(screen.getAllByText("$5.000").length).toBeGreaterThan(0);
  });

  it("la predicción cambia al elegir un producto con poco stock", async () => {
    conSesion("Vendedor");
    renderConProviders(app, { ruta: "/vendedor" });
    await screen.findByText("quedan 2");
    await userEvent.selectOptions(screen.getByLabelText("Producto"), "V1");
    expect(screen.getByText(/alcanza para/)).toHaveTextContent("menos de un día");
    expect(screen.getByText(/Productos más vendidos|Más vendidos/)).toBeInTheDocument();
  });

  it("un cliente no puede entrar al panel", () => {
    conSesion("Cliente");
    renderConProviders(app, { ruta: "/vendedor/productos" });
    expect(screen.getByText("Zona de jefes de tienda")).toBeInTheDocument();
  });

  it("mis productos: lista, valida y publica con foto subida", async () => {
    conSesion("Vendedor");
    renderConProviders(app, { ruta: "/vendedor/productos" });
    expect(await screen.findByText("Llavero Nina")).toBeInTheDocument();

    await userEvent.click(screen.getByRole("button", { name: "Agregar producto" }));
    expect(screen.getByText("El nombre del producto es obligatorio.")).toBeInTheDocument();

    const foto = new File(["x"], "foto.png", { type: "image/png" });
    await userEvent.upload(screen.getByLabelText("Elegir foto del producto"), foto);
    await screen.findByText("Cambiar foto");
    await userEvent.type(screen.getByLabelText("Nombre"), "Taza Maid");
    await userEvent.type(screen.getByLabelText("Precio (pesos)"), "4990");
    await userEvent.type(screen.getByLabelText("Stock (unidades)"), "5");
    await userEvent.type(screen.getByLabelText("Descripción"), "Taza rosada");
    await userEvent.click(screen.getByRole("button", { name: "Agregar producto" }));
    expect(await screen.findByText(/publicado en la tienda/)).toBeInTheDocument();
    const post = llamadas.find((l) => l.init?.method === "POST" && l.url.endsWith("/productos"));
    expect(JSON.parse(String(post?.init?.body))).toMatchObject({ nombre: "Taza Maid", imagen: "/api/imagenes/productos/nueva.png", destacado: false });
  });

  it("mis productos: rechaza archivos que no son foto", async () => {
    conSesion("Vendedor");
    renderConProviders(app, { ruta: "/vendedor/productos" });
    await screen.findByText("Llavero Nina");
    const pdf = new File(["x"], "doc.pdf", { type: "application/pdf" });
    await userEvent.upload(screen.getByLabelText("Elegir foto del producto"), pdf, { applyAccept: false });
    expect(await screen.findByText(/Solo se aceptan fotos/)).toBeInTheDocument();
  });

  it("mis ventas muestra los pedidos con sus productos", async () => {
    conSesion("Vendedor");
    renderConProviders(app, { ruta: "/vendedor/ventas" });
    expect(await screen.findByText("ana@gmail.com")).toBeInTheDocument();
    expect(screen.getByText("2 × Llavero Nina")).toBeInTheDocument();
  });
});

describe("admin: dashboard general y usuarios", () => {
  it("muestra tiendas, usuarios por tipo y visitas", async () => {
    conSesion("Admin");
    renderConProviders(app, { ruta: "/admin" });
    expect(await screen.findByText("Secret Sweet Maid (tienda oficial)")).toBeInTheDocument();
    expect(screen.getByText("120")).toBeInTheDocument();
    expect(screen.getByText("14 hoy")).toBeInTheDocument();
    expect(screen.getByText("$45.600")).toBeInTheDocument();
  });

  it("lista los usuarios y los filtra por tipo y texto", async () => {
    conSesion("Admin");
    renderConProviders(app, { ruta: "/admin/usuarios" });
    expect(await screen.findByText("carla@gmail.com")).toBeInTheDocument();
    expect(screen.getByText("3 de 3")).toBeInTheDocument();
    await userEvent.selectOptions(screen.getByLabelText("Tipo:"), "VENDEDOR");
    expect(screen.getByText("1 de 3")).toBeInTheDocument();
    expect(screen.queryByText("carla@gmail.com")).toBeNull();
    await userEvent.selectOptions(screen.getByLabelText("Tipo:"), "TODOS");
    await userEvent.type(screen.getByLabelText("Buscar por nombre o correo"), "pérez");
    expect(screen.getByText("1 de 3")).toBeInTheDocument();
    expect(screen.getByText("Antes del registro de fechas")).toBeInTheDocument();
  });

  it("crea una cuenta de jefe/a de tienda con nombre de tienda obligatorio", async () => {
    conSesion("Admin");
    renderConProviders(app, { ruta: "/admin/usuarios" });
    await screen.findByText("carla@gmail.com");
    await userEvent.click(screen.getByRole("button", { name: "Nueva cuenta" }));
    await userEvent.type(screen.getByLabelText("Correo"), "nueva@gmail.com");
    await userEvent.type(screen.getByLabelText("Nombre"), "Nueva");
    await userEvent.selectOptions(screen.getByLabelText("Tipo de cuenta"), "VENDEDOR");
    await userEvent.click(screen.getByRole("button", { name: "Crear cuenta" }));
    expect(screen.getByText(/nombre de la tienda/i, { selector: "p" })).toBeInTheDocument();
    await userEvent.type(screen.getByLabelText("Nombre de la tienda"), "Tienda Nueva");
    await userEvent.click(screen.getByRole("button", { name: "Crear cuenta" }));
    expect(await screen.findByText(/le llegará una contraseña temporal/)).toBeInTheDocument();
    const post = llamadas.find((l) => l.init?.method === "POST" && l.url.endsWith("/admin/usuarios"));
    expect(JSON.parse(String(post?.init?.body))).toMatchObject({ email: "nueva@gmail.com", tipo: "VENDEDOR", nombreTienda: "Tienda Nueva" });
  });

  it("edita y elimina cuentas, pero no las de admin", async () => {
    conSesion("Admin");
    vi.stubGlobal("confirm", vi.fn(() => true));
    renderConProviders(app, { ruta: "/admin/usuarios" });
    await screen.findByText("carla@gmail.com");
    expect(screen.getByText("Se maneja en Cognito")).toBeInTheDocument();
    const fila = screen.getByText("carla@gmail.com").closest("tr") as HTMLElement;
    await userEvent.click(within(fila).getByRole("button", { name: "Editar" }));
    await userEvent.click(screen.getByRole("button", { name: "Guardar cambios" }));
    expect(await screen.findByText(/actualizada/)).toBeInTheDocument();
    const fila2 = screen.getByText("carla@gmail.com").closest("tr") as HTMLElement;
    await userEvent.click(within(fila2).getByRole("button", { name: "Eliminar" }));
    expect(await screen.findByText(/eliminada/)).toBeInTheDocument();
    expect(llamadas.some((l) => l.init?.method === "DELETE" && l.url.endsWith("/admin/usuarios/u2"))).toBe(true);
  });

  it("en Mi cuenta la admin no ve 'Mi última compra' ni el trato de maid café", async () => {
    conSesion("Admin");
    renderConProviders(app, { ruta: "/cuenta" });
    expect(await screen.findByText("Mi perfil")).toBeInTheDocument();
    expect(screen.queryByText("Mi última compra")).toBeNull();
    expect(screen.queryByLabelText("¿Cómo quieres que te llamemos?")).toBeNull();
  });

  it("un jefe de tienda no entra al panel de admin", () => {
    conSesion("Vendedor");
    renderConProviders(app, { ruta: "/admin/usuarios" });
    expect(screen.queryByText("Usuarios", { selector: "h2" })).toBeNull();
  });
});

describe("registro de jefe/a de tienda", () => {
  it("pide el nombre de la tienda solo si elige jefe/a de tienda", async () => {
    localStorage.clear();
    sessionStorage.setItem("ssm_telon_abierto", "1");
    renderConProviders(app, { ruta: "/register" });
    expect(screen.queryByLabelText("Nombre de tu tienda")).toBeNull();
    expect(screen.getByLabelText("¿Cómo quieres que te llamemos?")).toBeInTheDocument();
    await userEvent.selectOptions(screen.getByLabelText("Tipo de usuario"), "vendedor");
    expect(screen.getByLabelText("Nombre de tu tienda")).toBeInTheDocument();
    // el trato de maid café es solo para clientes
    expect(screen.queryByLabelText("¿Cómo quieres que te llamemos?")).toBeNull();
    await userEvent.click(screen.getByRole("button", { name: "Crear cuenta" }));
    expect(screen.getByText("Escribe el nombre de tu tienda (mínimo 3 letras).")).toBeInTheDocument();
  });
});

describe("mis clientes (jefe/a de tienda)", () => {
  it("lista quién le compró a la tienda", async () => {
    conSesion("Vendedor");
    renderConProviders(app, { ruta: "/vendedor/clientes" });
    expect(await screen.findByText("Carla Pérez")).toBeInTheDocument();
    expect(screen.getByText("2 (1 pagados)")).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Eliminar" })).toBeNull();
  });
});

describe("páginas públicas", () => {
  it("sin sesión se ven Inicio y Eventos, pero la merch pide iniciar sesión", async () => {
    localStorage.clear();
    sessionStorage.setItem("ssm_telon_abierto", "1");
    const { unmount } = renderConProviders(app, { ruta: "/" });
    expect(screen.getByText("Bienvenida a Secret Sweet Maid")).toBeInTheDocument();
    expect(screen.queryByText("Productos destacados")).toBeNull();
    unmount();
    renderConProviders(app, { ruta: "/productos" });
    expect(await screen.findByRole("heading", { name: "Iniciar sesión" })).toBeInTheDocument();
  });

  it("la merch se puede filtrar por tienda", async () => {
    conSesion("Cliente");
    rutas["GET /api/productos"] = { body: { success: true, data: [producto, { ...producto, codigo: "X2", nombre: "Sticker oficial", vendedorId: null, vendedorNombre: null }] } };
    renderConProviders(app, { ruta: "/productos" });
    expect(await screen.findByText("Sticker oficial")).toBeInTheDocument();
    await userEvent.selectOptions(screen.getByLabelText("Tienda:"), "Nina");
    expect(screen.queryByText("Sticker oficial")).toBeNull();
    expect(screen.getByText("Llavero Nina")).toBeInTheDocument();
  });
});

describe("mi perfil de maid café", () => {
  it("el registro envía el trato elegido (Ojou-sama)", async () => {
    localStorage.clear();
    renderConProviders(app, { ruta: "/register" });
    await userEvent.type(screen.getByLabelText("RUN"), "123456785");
    await userEvent.type(screen.getByLabelText("Nombre"), "Carla");
    await userEvent.type(screen.getByLabelText("Apellidos"), "Pérez");
    await userEvent.type(screen.getByLabelText("Correo electrónico"), "carla@gmail.com");
    await userEvent.type(screen.getByLabelText("Contraseña"), "Clave1234#");
    await userEvent.type(screen.getByLabelText("Confirmar contraseña"), "Clave1234#");
    await userEvent.type(screen.getByLabelText("Fecha de nacimiento"), "2000-05-10");
    await userEvent.selectOptions(screen.getByLabelText("Tipo de usuario"), "cliente");
    await userEvent.selectOptions(screen.getByLabelText("¿Cómo quieres que te llamemos?"), "OJOU");
    await userEvent.selectOptions(screen.getByLabelText("Región"), "metropolitana");
    await userEvent.selectOptions(screen.getByLabelText("Comuna"), screen.getByLabelText("Comuna").querySelectorAll("option")[1] as HTMLOptionElement);
    await userEvent.type(screen.getByLabelText("Dirección"), "Calle Rosa 123");
    await userEvent.click(screen.getByRole("button", { name: "Crear cuenta" }));
    const registro = await vi.waitFor(() => {
      const l = llamadas.find((x) => x.url.endsWith("/auth/registro"));
      if (!l) throw new Error("sin registro");
      return l;
    });
    expect(JSON.parse(String(registro.init?.body))).toMatchObject({ tratamiento: "OJOU", roles: ["CLIENTE"] });
  });

  it("elige Ojou-sama y el menú la saluda así", async () => {
    conSesion("Cliente");
    renderConProviders(app, { ruta: "/cuenta" });
    expect(await screen.findByText("Mi perfil")).toBeInTheDocument();
    expect(screen.getByRole("banner")).toHaveTextContent("Okyaku-sama Nina");
    await userEvent.selectOptions(screen.getByLabelText("¿Cómo quieres que te llamemos?"), "OJOU");
    await userEvent.click(screen.getByRole("button", { name: "Guardar perfil" }));
    await vi.waitFor(() => expect(screen.getByRole("banner")).toHaveTextContent("Ojou-sama Nina"));
    const patch = llamadas.find((l) => l.init?.method === "PATCH");
    expect(JSON.parse(String(patch?.init?.body))).toEqual({ tratamiento: "OJOU", fotoPerfil: "" });
  });
});

describe("cliente: mis pedidos y pago", () => {
  it("lista pedidos pendientes y pagados", async () => {
    conSesion("Cliente");
    renderConProviders(app, { ruta: "/mis-pedidos" });
    expect(await screen.findByText("Pedido #7")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Pagar ahora" })).toHaveAttribute("href", "/checkout/7");
    expect(screen.getByText(/Crédito \*\*\*\* 4242/)).toBeInTheDocument();
  });

  it("paga un pedido con débito contra el backend", async () => {
    conSesion("Cliente");
    renderConProviders(app, { ruta: "/checkout/7" });
    expect(await screen.findByText("Pagar pedido #7")).toBeInTheDocument();
    await userEvent.type(screen.getByLabelText("Número de tarjeta"), "4242424242424242");
    await userEvent.type(screen.getByLabelText("Nombre del titular"), "Nina");
    await userEvent.type(screen.getByLabelText("Vencimiento (MM/AA)"), "12/39");
    await userEvent.type(screen.getByLabelText("CVV"), "123");
    await userEvent.click(screen.getByRole("button", { name: /Pagar \$/ }));
    expect(await screen.findByText("¡Pago aprobado! 💖")).toBeInTheDocument();
    const pago = llamadas.find((l) => l.url.endsWith("/pedidos/7/pagar"));
    expect(JSON.parse(String(pago?.init?.body))).toEqual({ metodo: "DEBITO", numeroTarjeta: "4242424242424242", titular: "Nina", vencimiento: "12/39", cvv: "123" });
  });

  it("un pedido que no existe avisa", async () => {
    conSesion("Cliente");
    renderConProviders(app, { ruta: "/checkout/999" });
    expect(await screen.findByText("No encontramos ese pedido.")).toBeInTheDocument();
  });
});
