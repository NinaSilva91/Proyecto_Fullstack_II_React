// contexts/CatalogoContext.tsx: comparte el catálogo de productos (backend o lista local).
// Se carga UNA sola vez con el hook useProductos y lo leen Home, Productos, Detalle y Carrito.
import { type ReactNode } from "react";
import { CatalogoContext } from "./contextos";
import { useProductos } from "../hooks/useProductos";

export const CatalogoProvider = ({ children }: { children: ReactNode }) => {
  const valor = useProductos();
  return <CatalogoContext.Provider value={valor}>{children}</CatalogoContext.Provider>;
};
