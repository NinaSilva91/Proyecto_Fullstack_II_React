// @vitest-environment jsdom
// pruebas del panel de vendedor, mis pedidos y pago CON backend (fetch simulado)
import { screen } from "@testing-library/react";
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
    expect(screen.getByText("Zona de la dueña de la tienda")).toBeInTheDocument();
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
