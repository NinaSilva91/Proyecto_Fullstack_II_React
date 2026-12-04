// utils/productoForm.ts: reglas del formulario de productos (lo usan la admin y los vendedores).
import type { ProductoAdmin } from "../clients/admin";

export type ModoGestion = "admin" | "vendedor";

export const PRODUCTO_VACIO: ProductoAdmin = {
  codigo: "",
  nombre: "",
  descripcion: "",
  precio: 0,
  stock: 0,
  stockCritico: null,
  categoria: "grupal",
  tipo: "sticker",
  imagen: "",
  destacado: false,
};

export const TIPOS = [
  { valor: "sticker", etiqueta: "Sticker" },
  { valor: "sticker-xl", etiqueta: "Sticker XL" },
  { valor: "photocard", etiqueta: "Photocard" },
  { valor: "chapita", etiqueta: "Chapita" },
  { valor: "llavero", etiqueta: "Llavero" },
  { valor: "cartas", etiqueta: "Cartas" },
  { valor: "separador", etiqueta: "Separador" },
  { valor: "polera", etiqueta: "Polera" },
  { valor: "taza", etiqueta: "Taza" },
  { valor: "accesorio", etiqueta: "Accesorio" },
  { valor: "figure", etiqueta: "Figura" },
  { valor: "otro", etiqueta: "Otro" },
];

// código automático para vendedores que no quieren inventar uno (máx. 20 caracteres)
export const codigoAutomatico = (ahora: number = Date.now()): string => `V${ahora.toString(36).toUpperCase()}`;

export const validarProducto = (form: ProductoAdmin): string => {
  if (!form.nombre.trim()) return "El nombre del producto es obligatorio.";
  if (!form.descripcion.trim()) return "La descripción es obligatoria.";
  if (!Number.isFinite(form.precio) || form.precio <= 0) return "El precio debe ser mayor a cero.";
  if (!Number.isFinite(form.stock) || form.stock < 0) return "El stock no puede ser negativo.";
  if (form.stockCritico != null && (!Number.isFinite(form.stockCritico) || form.stockCritico < 0)) {
    return "El stock crítico no puede ser negativo (o déjalo vacío).";
  }
  if (!form.imagen.trim()) return "Sube una foto del producto.";
  return "";
};

