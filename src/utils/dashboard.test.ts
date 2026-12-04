import { describe, expect, it } from "vitest";
import type { ProductoResponse, VentaResponse } from "../clients/types";
import {
  masVendidos, predecirGanancia, productosPorCategoria, promedioDiario, resumenVentas, valorInventario, ventasPorDia,
} from "./dashboard";

const hoy = new Date("2026-11-27T15:00:00");
const venta = (id: number, fecha: string, estado: "PAGADO" | "CREADO", lineas: [string, number, number][]): VentaResponse => ({
  pedidoId: id, fecha, estado, compradorEmail: null,
  lineas: lineas.map(([nombre, precioUnitario, cantidad]) => ({ codigoProducto: nombre, nombre, precioUnitario, cantidad })),
  totalVendedor: lineas.reduce((s, [, p, c]) => s + p * c, 0),
});
const ventas = [
  venta(1, "2026-11-27T12:00:00", "PAGADO", [["Taza", 5000, 2]]),
  venta(2, "2026-11-25T12:00:00", "PAGADO", [["Sticker", 300, 5], ["Taza", 5000, 1]]),
  venta(3, "2026-11-27T13:00:00", "CREADO", [["Taza", 5000, 9]]),
];
const prod = (codigo: string, precio: number, stock: number, categoria: string) =>
  ({ codigo, nombre: codigo, descripcion: "", precio, stock, categoria, tipo: "x", imagen: "" }) as ProductoResponse;

describe("dashboard", () => {
  it("resume solo lo pagado", () => {
    expect(resumenVentas(ventas)).toEqual({ pedidos: 3, pagados: 2, pendientes: 1, ingresos: 16500, ticketPromedio: 8250, unidadesVendidas: 8 });
    expect(resumenVentas([]).ticketPromedio).toBe(0);
  });

  it("agrupa ingresos por día y los más vendidos", () => {
    const dias = ventasPorDia(ventas, 7, hoy);
    expect(dias).toHaveLength(7);
    expect(dias[6]).toEqual({ etiqueta: "27/11", valor: 10000 });
    expect(dias[4]).toEqual({ etiqueta: "25/11", valor: 6500 });
    expect(masVendidos(ventas)).toEqual([{ etiqueta: "Sticker", valor: 5 }, { etiqueta: "Taza", valor: 3 }]);
  });

  it("calcula inventario, categorías y promedio diario", () => {
    const productos = [prod("a", 1000, 3, "maid"), prod("b", 500, 2, "maid"), prod("c", 200, 1, "")];
    expect(valorInventario(productos)).toBe(4200);
    expect(productosPorCategoria(productos)).toEqual([{ etiqueta: "maid", valor: 2 }, { etiqueta: "sin categoría", valor: 1 }]);
    expect(promedioDiario(ventas, hoy)).toBe(Math.round(16500 / 3));
    expect(promedioDiario([], hoy)).toBe(0);
  });

  it("predice ganancias y se corta cuando se acaba el stock", () => {
    expect(predecirGanancia(1000, 5, null)).toEqual({ porDia: 5000, porSemana: 35000, porMes: 150000, diasDeStock: null });
    expect(predecirGanancia(1000, 5, 12)).toEqual({ porDia: 5000, porSemana: 12000, porMes: 12000, diasDeStock: 2 });
    expect(predecirGanancia(1000, 0, 12).porMes).toBe(0);
  });
});
