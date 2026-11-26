// @vitest-environment jsdom
// pruebas de páginas con React Testing Library: flujos reales de la tienda en modo local (sin backend)
import { act, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { Rutas } from "../App";
import { productos } from "../data/productos";
import { conSesion, renderConProviders } from "../test/renderConProviders";
import LayoutPrincipal from "../components/templates/LayoutPrincipal";

const app = (
  <LayoutPrincipal>
    <Rutas />
  </LayoutPrincipal>
);

describe("Login", () => {
  it("muestra los errores si envío vacío", async () => {
    renderConProviders(app, { ruta: "/login" });
    await userEvent.click(screen.getByRole("button", { name: /iniciar sesión|ingresar/i }));
    expect(screen.getByText("Revisa los campos marcados en rojo.")).toBeInTheDocument();
    expect(screen.getByText("El correo es obligatorio.")).toBeInTheDocument();
  });

  it("admin de prueba entra y vuelve a la página segura que pidió", async () => {
    vi.useFakeTimers({ shouldAdvanceTime: true });
    const { historial } = renderConProviders(app, { ruta: "/cuenta" });
    // /cuenta sin sesión → redirige al login
    await screen.findByLabelText("Correo electrónico");
    await userEvent.type(screen.getByLabelText("Correo electrónico"), "admin@gmail.com");
    await userEvent.type(screen.getByLabelText("Contraseña"), "1234");
    await userEvent.click(screen.getByRole("button", { name: /iniciar sesión|ingresar/i }));
    expect(screen.getByText("¡Bienvenida/o administrador/a!")).toBeInTheDocument();
    await act(async () => {
      vi.advanceTimersByTime(1000);
    });
    expect(historial.at(-1)).toBe("/cuenta");
    vi.useRealTimers();
  });
});

describe("Catálogo y carrito", () => {
  it("filtra la merch por maid", async () => {
    renderConProviders(app, { ruta: "/productos" });
    const total = screen.getAllByRole("article").length;
    await userEvent.selectOptions(document.getElementById("filtro-categoria") as HTMLSelectElement, "shikku");
    const filtrados = screen.getAllByRole("article");
    expect(filtrados.length).toBeLessThan(total);
    expect(filtrados.length).toBe(productos.filter((p) => p.categoria === "shikku").length);
  });

  it("agrega desde el detalle y el menú muestra las unidades", async () => {
    const p = productos[0];
    renderConProviders(app, { ruta: `/productos/${p.codigo}` });
    expect(screen.getByRole("heading", { name: p.nombre })).toBeInTheDocument();
    await userEvent.click(screen.getAllByRole("button", { name: "Agregar al carrito" })[0]);
    expect(screen.getByLabelText("Productos en el carrito")).toHaveTextContent("1");
  });

  it("producto inexistente muestra aviso", () => {
    renderConProviders(app, { ruta: "/productos/NOEXISTE" });
    expect(screen.getAllByRole("link", { name: /catálogo|merch|volver/i }).length).toBeGreaterThan(0);
    expect(screen.queryByRole("button", { name: "Agregar al carrito" })).toBeNull();
  });

  it("carrito: pide login para comprar y con sesión finaliza la compra demo", async () => {
    const p = productos[0];
    localStorage.setItem("ssm_carrito", JSON.stringify([{ ...p, cantidad: 2 }]));
    const { unmount } = renderConProviders(app, { ruta: "/carrito" });
    expect(screen.getByRole("link", { name: "inicia sesión" })).toBeInTheDocument();
    unmount();

    conSesion();
    renderConProviders(app, { ruta: "/carrito" });
    expect(screen.getByText(/Total:/)).toBeInTheDocument();
    await userEvent.click(screen.getByRole("button", { name: "Finalizar compra" }));
    expect(screen.getByText(/Gracias por tu compra, Nina/)).toBeInTheDocument();
    expect(screen.getByLabelText("Productos en el carrito")).toHaveTextContent("0");
  });

  it("carrito: quitar y vaciar", async () => {
    localStorage.setItem(
      "ssm_carrito",
      JSON.stringify([{ ...productos[0], cantidad: 1 }, { ...productos[1], cantidad: 1 }]),
    );
    renderConProviders(app, { ruta: "/carrito" });
    await userEvent.click(screen.getAllByRole("button", { name: "Quitar" })[0]);
    expect(screen.getAllByRole("button", { name: "Quitar" })).toHaveLength(1);
    await userEvent.click(screen.getByRole("button", { name: "Vaciar carrito" }));
    expect(screen.getByText("Tu carrito está vacío.")).toBeInTheDocument();
  });
});

describe("Formularios", () => {
  it("contacto valida y luego envía (modo local)", async () => {
    renderConProviders(app, { ruta: "/contacto" });
    const form = screen.getByLabelText("Comentario").closest("form")!;
    await userEvent.click(within(form).getByRole("button"));
    expect(screen.getByText("Cuéntanos algo antes de enviar.")).toBeInTheDocument();
    await userEvent.type(screen.getByLabelText("Nombre"), "Nina");
    await userEvent.type(screen.getByLabelText("Correo electrónico"), "nina@duoc.cl");
    await userEvent.type(screen.getByLabelText("Comentario"), "Hola!");
    await userEvent.click(within(form).getByRole("button"));
    expect(screen.getByText("¡Gracias! Tu mensaje fue enviado.")).toBeInTheDocument();
  });

  it("registro marca los campos obligatorios", async () => {
    renderConProviders(app, { ruta: "/register" });
    const form = screen.getByLabelText("RUN").closest("form")!;
    await userEvent.click(within(form).getByRole("button", { name: /crear|registr/i }));
    expect(screen.getByText("Revisa los campos marcados en rojo.")).toBeInTheDocument();
  });
});

describe("Páginas seguras y otras", () => {
  it("mi cuenta con sesión muestra su página", async () => {
    conSesion();
    renderConProviders(app, { ruta: "/cuenta" });
    await waitFor(() => expect(screen.getByRole("heading", { name: /mi cuenta/i })).toBeInTheDocument());
  });

  it("la administradora ve el panel", () => {
    conSesion("Admin");
    renderConProviders(app, { ruta: "/admin" });
    expect(screen.getAllByRole("link", { name: /productos/i }).length).toBeGreaterThan(0);
  });

  it("ruta desconocida muestra 404", () => {
    renderConProviders(app, { ruta: "/no-existe" });
    expect(screen.getByText(/404|no encontr|no existe/i)).toBeInTheDocument();
  });
});
