// clients/vendedor.ts: llamadas del PANEL DE VENDEDOR (también sirven para la admin).
//  - GET  /productos/mios   → los productos que publicó este vendedor
//  - POST /imagenes         → sube una foto (multipart) y devuelve su ruta
//  - GET  /pedidos/ventas   → pedidos que incluyen productos de este vendedor
//  - GET  /pedidos/clientes → los clientes que le compraron
// Crear/editar/borrar productos reutiliza clients/admin.ts: el backend decide qué puede tocar cada rol.
import { esArreglo, http, subirArchivo } from "./http";
import type { ClienteTiendaResponse, ImagenSubidaResponse, ProductoResponse, VentaResponse } from "./types";

export const listarMisProductos = () =>
  http.get<ProductoResponse[]>("/productos/mios", {
    codigoError: "MIS_PRODUCTOS_FALLIDO",
    mensajeError: "No pudimos cargar tus productos.",
    validar: esArreglo,
  });

export const LIMITE_FOTO_MB = 3;
export const TIPOS_FOTO = ["image/jpeg", "image/png", "image/webp", "image/gif"];

// carpeta "productos" (solo la dueña) o "perfiles" (cualquier persona con sesión)
export const subirImagen = async (archivo: File, carpeta: "productos" | "perfiles" = "productos"): Promise<string> => {
  if (!TIPOS_FOTO.includes(archivo.type)) {
    throw new Error("Solo se aceptan fotos JPG, PNG, WEBP o GIF.");
  }
  if (archivo.size > LIMITE_FOTO_MB * 1024 * 1024) {
    throw new Error(`La foto no puede pesar más de ${LIMITE_FOTO_MB} MB.`);
  }
  const datos = new FormData();
  datos.append("archivo", archivo);
  const respuesta = await subirArchivo<ImagenSubidaResponse>(carpeta === "perfiles" ? "/imagenes?carpeta=perfiles" : "/imagenes", datos, {
    mensajeError: "No pudimos subir la foto.",
  });
  return respuesta.ruta;
};

export const listarVentas = () =>
  http.get<VentaResponse[]>("/pedidos/ventas", {
    codigoError: "VENTAS_FALLIDO",
    mensajeError: "No pudimos cargar tus ventas.",
    validar: esArreglo,
  });

// "Mis clientes": quién le compró a la tienda (solo sus productos)
export const listarClientes = () =>
  http.get<ClienteTiendaResponse[]>("/pedidos/clientes", {
    codigoError: "CLIENTES_FALLIDO",
    mensajeError: "No pudimos cargar tus clientes.",
    validar: esArreglo,
  });
