// utils/dashboard.ts: cálculos del DASHBOARD de la dueña de la tienda (funciones puras, fáciles de probar).
// Usa solo la información que ya existe: el catálogo (productos) y los pedidos (ventas).
import type { ProductoResponse, VentaResponse } from "../clients/types";

const DIA_MS = 24 * 60 * 60 * 1000;

export interface ResumenVentas {
  pedidos: number;
  pagados: number;
  pendientes: number;
  ingresos: number; // solo lo PAGADO
  ticketPromedio: number; // ingreso promedio por pedido pagado
  unidadesVendidas: number; // unidades en pedidos pagados
}

const pagadas = (ventas: VentaResponse[]) => ventas.filter((v) => v.estado === "PAGADO");

export const resumenVentas = (ventas: VentaResponse[]): ResumenVentas => {
  const ok = pagadas(ventas);
  const ingresos = ok.reduce((suma, v) => suma + v.totalVendedor, 0);
  return {
    pedidos: ventas.length,
    pagados: ok.length,
    pendientes: ventas.length - ok.length,
    ingresos,
    ticketPromedio: ok.length ? Math.round(ingresos / ok.length) : 0,
    unidadesVendidas: ok.reduce((suma, v) => suma + v.lineas.reduce((s, l) => s + l.cantidad, 0), 0),
  };
};

// cuánto vale todo lo que hay en bodega (precio × stock)
export const valorInventario = (productos: ProductoResponse[]): number =>
  productos.reduce((suma, p) => suma + p.precio * p.stock, 0);

export interface Barra {
  etiqueta: string;
  valor: number;
}

const claveDia = (fecha: Date) =>
  `${fecha.getFullYear()}-${String(fecha.getMonth() + 1).padStart(2, "0")}-${String(fecha.getDate()).padStart(2, "0")}`;

// ingresos pagados de los últimos N días (incluido hoy), un valor por día, del más antiguo al más nuevo
export const ventasPorDia = (ventas: VentaResponse[], dias = 7, hoy = new Date()): Barra[] => {
  const totales = new Map<string, number>();
  for (const v of pagadas(ventas)) {
    const clave = claveDia(new Date(v.fecha));
    totales.set(clave, (totales.get(clave) ?? 0) + v.totalVendedor);
  }
  return Array.from({ length: dias }, (_, i) => {
    const fecha = new Date(hoy.getTime() - (dias - 1 - i) * DIA_MS);
    const etiqueta = `${String(fecha.getDate()).padStart(2, "0")}/${String(fecha.getMonth() + 1).padStart(2, "0")}`;
    return { etiqueta, valor: totales.get(claveDia(fecha)) ?? 0 };
  });
};

// productos más vendidos (por unidades pagadas)
export const masVendidos = (ventas: VentaResponse[], cuantos = 5): Barra[] => {
  const unidades = new Map<string, number>();
  for (const v of pagadas(ventas)) {
    for (const l of v.lineas) unidades.set(l.nombre, (unidades.get(l.nombre) ?? 0) + l.cantidad);
  }
  return [...unidades.entries()]
    .map(([etiqueta, valor]) => ({ etiqueta, valor }))
    .sort((a, b) => b.valor - a.valor)
    .slice(0, cuantos);
};

// cuántos productos hay por categoría
export const productosPorCategoria = (productos: ProductoResponse[]): Barra[] => {
  const cuenta = new Map<string, number>();
  for (const p of productos) {
    const cat = p.categoria || "sin categoría";
    cuenta.set(cat, (cuenta.get(cat) ?? 0) + 1);
  }
  return [...cuenta.entries()].map(([etiqueta, valor]) => ({ etiqueta, valor })).sort((a, b) => b.valor - a.valor);
};

// promedio de ingresos por día desde la primera venta pagada hasta hoy
export const promedioDiario = (ventas: VentaResponse[], hoy = new Date()): number => {
  const ok = pagadas(ventas);
  if (ok.length === 0) return 0;
  const primera = Math.min(...ok.map((v) => new Date(v.fecha).getTime()));
  const dias = Math.max(1, Math.ceil((hoy.getTime() - primera) / DIA_MS));
  return Math.round(ok.reduce((s, v) => s + v.totalVendedor, 0) / dias);
};

export interface Prediccion {
  porDia: number;
  porSemana: number;
  porMes: number;
  diasDeStock: number | null; // cuántos días alcanza el stock a ese ritmo (null = no hay límite que calcular)
}

// PREDICCIÓN: si vendo "unidadesPorDia" de un producto con ese precio, cuánto ganaría.
// Si se acaba el stock antes, la semana y el mes se cortan ahí (no puedo vender lo que no tengo).
export const predecirGanancia = (precio: number, unidadesPorDia: number, stock: number | null): Prediccion => {
  const porDia = Math.max(0, precio) * Math.max(0, unidadesPorDia);
  if (unidadesPorDia <= 0) return { porDia: 0, porSemana: 0, porMes: 0, diasDeStock: null };
  const tope = (dias: number) =>
    stock === null ? porDia * dias : Math.max(0, precio) * Math.min(unidadesPorDia * dias, Math.max(0, stock));
  return {
    porDia: stock === null ? porDia : Math.max(0, precio) * Math.min(unidadesPorDia, Math.max(0, stock)),
    porSemana: tope(7),
    porMes: tope(30),
    diasDeStock: stock === null ? null : Math.floor(Math.max(0, stock) / unidadesPorDia),
  };
};
