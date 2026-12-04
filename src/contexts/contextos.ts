// contexts/contextos.ts: acá CREO los 3 contextos (los "canales" que comparten datos).
// Los Providers (quién pone los datos) están en sus propios archivos .tsx
// y los hooks para leerlos están en src/hooks (useSesionContext, useCatalogo, useCarrito).
import { createContext } from "react";
import type { Producto } from "../data/productos";
import type { EstadoProductos } from "../hooks/useProductos";
import type { UsoSesion } from "../hooks/useSesion";
import type { ItemCarrito } from "../utils/carrito";

export const SesionContext = createContext<UsoSesion | null>(null);
export const CatalogoContext = createContext<EstadoProductos | null>(null);

export interface UsoCarrito {
  items: ItemCarrito[];
  unidades: number; // para el numerito del menú
  total: number;
  agregar: (producto: Producto, cantidad?: number) => void;
  cambiarCantidad: (codigo: string, cantidad: number) => void;
  quitar: (codigo: string) => void;
  vaciar: () => void;
}

export const CarritoContext = createContext<UsoCarrito | null>(null);
