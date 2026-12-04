// utils/ventas.ts: cálculos del panel de vendedor (funciones puras, fáciles de probar).
import type { ProductoResponse, VentaResponse } from "../clients/types";

// suma solo lo que ya está PAGADO (lo pendiente todavía no es plata en la mano)
export const totalPagado = (ventas: VentaResponse[]): number =>
  ventas.filter((v) => v.estado === "PAGADO").reduce((suma, v) => suma + v.totalVendedor, 0);

// productos con poco stock: bajo su "stock crítico" o, si no tienen, con 3 o menos unidades
export const stockBajo = (productos: ProductoResponse[]): ProductoResponse[] =>
  productos.filter((p) => p.stock <= (p.stockCritico ?? 3));

