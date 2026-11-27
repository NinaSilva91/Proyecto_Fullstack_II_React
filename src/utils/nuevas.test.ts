// @vitest-environment jsdom
// pruebas de las funciones nuevas: roles, pago simulado, fotos, ventas y formulario de productos
import { describe, expect, it } from "vitest";
import { etiquetaRol, puedeVender, rolDesdeRoles } from "./roles";
import { formatearTarjeta, luhnValido, validarTarjeta, vencimientoValido } from "./pago";
import { urlImagen } from "./imagen";
import { stockBajo, totalPagado } from "./ventas";
import { codigoAutomatico, PRODUCTO_VACIO, validarProducto } from "./productoForm";
import { formatearFechaHora, textoEstado, textoMetodo } from "./formato";

describe("roles", () => {
  it("elige el rol más alto", () => {
    expect(rolDesdeRoles(["CLIENTE", "Admin"])).toBe("Admin");
    expect(rolDesdeRoles(["vendedor"])).toBe("Vendedor");
    expect(rolDesdeRoles([])).toBe("Cliente");
    expect(rolDesdeRoles(undefined)).toBe("Cliente");
  });
  it("etiquetas y permisos", () => {
    expect(etiquetaRol("Vendedor")).toBe("Dueño/a de la tienda");
    expect(etiquetaRol("Cliente")).toBe("Cliente");
    expect(puedeVender("Admin")).toBe(true);
    expect(puedeVender("Cliente")).toBe(false);
  });
});

describe("pago simulado", () => {
  it("valida tarjetas con Luhn", () => {
    expect(luhnValido("4242 4242 4242 4242")).toBe(true);
    expect(luhnValido("4111000000080000")).toBe(true);
    expect(luhnValido("4242424242424241")).toBe(false);
    expect(luhnValido("123")).toBe(false);
  });
  it("revisa el vencimiento", () => {
    const hoy = new Date(2026, 10, 27);
    expect(vencimientoValido("11/26", hoy)).toBe(true);
    expect(vencimientoValido("10/26", hoy)).toBe(false);
    expect(vencimientoValido("01/30", hoy)).toBe(true);
    expect(vencimientoValido("13/30", hoy)).toBe(false);
  });
  it("formatea y junta errores", () => {
    expect(formatearTarjeta("4242424242424242")).toBe("4242 4242 4242 4242");
    expect(Object.keys(validarTarjeta({ numero: "", titular: "", vencimiento: "", cvv: "" }))).toEqual([
      "numero",
      "titular",
      "vencimiento",
      "cvv",
    ]);
    expect(validarTarjeta({ numero: "4242424242424242", titular: "Nina", vencimiento: "12/39", cvv: "123" })).toEqual({});
  });
});

describe("fotos, ventas y productos", () => {
  it("urlImagen antepone el backend solo a las fotos subidas", () => {
    expect(urlImagen("/imgs/a.webp", "https://x/api")).toBe("/imgs/a.webp");
    expect(urlImagen("/api/imagenes/productos/a.jpg", "https://x/api")).toBe("https://x/api/imagenes/productos/a.jpg");
    expect(urlImagen("/api/imagenes/productos/a.jpg", "")).toBe("/api/imagenes/productos/a.jpg");
    expect(urlImagen("")).toBe("");
  });
  it("totalPagado suma solo lo pagado y stockBajo detecta productos por agotarse", () => {
    const venta = (estado: string, totalVendedor: number) => ({ pedidoId: 1, fecha: "", estado, compradorEmail: null, lineas: [], totalVendedor });
    expect(totalPagado([venta("PAGADO", 1000), venta("CREADO", 500)])).toBe(1000);
    const p = (stock: number, stockCritico?: number) => ({ ...PRODUCTO_VACIO, stock, stockCritico, destacado: false });
    expect(stockBajo([p(2), p(10), p(4, 5)]).map((x) => x.stock)).toEqual([2, 4]);
  });
  it("valida el formulario de producto", () => {
    expect(validarProducto(PRODUCTO_VACIO)).toMatch(/nombre/);
    const ok = { ...PRODUCTO_VACIO, nombre: "Taza", descripcion: "Linda", precio: 1000, stock: 2, imagen: "/imgs/a.webp" };
    expect(validarProducto(ok)).toBe("");
    expect(validarProducto({ ...ok, precio: 0 })).toMatch(/precio/);
    expect(validarProducto({ ...ok, stock: -1 })).toMatch(/stock/);
    expect(validarProducto({ ...ok, stockCritico: -2 })).toMatch(/crítico/);
    expect(validarProducto({ ...ok, imagen: "" })).toMatch(/foto/);
    expect(codigoAutomatico(0)).toBe("V0");
    expect(codigoAutomatico().length).toBeLessThanOrEqual(20);
  });
  it("textos de pedidos", () => {
    expect(textoEstado("PAGADO")).toMatch(/Pagado/);
    expect(textoEstado("CREADO")).toMatch(/Pendiente/);
    expect(textoMetodo("CREDITO")).toBe("Tarjeta de crédito");
    expect(textoMetodo(null)).toBe("—");
    expect(formatearFechaHora("2026-11-27T12:00:00Z")).toMatch(/2026/);
  });
});
