// utils/imagen.ts: las fotos pueden venir de 2 lugares:
//  - "/imgs/shikku.webp"            → carpeta public/ de la web (fotos originales de la tienda)
//  - "/api/imagenes/productos/x.jpg" → fotos que subió un vendedor (las entrega el backend desde S3)
// Para las segundas le antepongo la dirección del backend (sin el /api final).
import { entorno } from "../config/entorno";

export const urlImagen = (ruta: string, apiUrl: string = entorno.apiUrl): string => {
  if (!ruta) return ruta;
  if (ruta.startsWith("/api/") && apiUrl) return apiUrl.replace(/\/api\/?$/, "") + ruta;
  return ruta;
};
