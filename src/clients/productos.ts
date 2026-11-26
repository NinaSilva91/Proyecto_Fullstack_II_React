// clients/productos.ts: catálogo público (GET /api/productos).
import { esArreglo, http } from "./http";
import type { ProductoResponse } from "./types";

export const listarProductos = (): Promise<ProductoResponse[]> =>
  http.get<ProductoResponse[]>("/productos", {
    codigoError: "CATALOGO_FALLIDO",
    mensajeError: "No pudimos cargar los productos. Ya volvemos.",
    validar: esArreglo,
  });
