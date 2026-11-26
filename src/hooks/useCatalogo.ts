// hooks/useCatalogo.ts: atajo para leer el CatalogoContext.
// Si alguien lo usa fuera de su Provider, aviso con un error claro en vez de fallar en silencio.
import { useContext } from "react";
import { CatalogoContext } from "../contexts/contextos";
import type { EstadoProductos } from "./useProductos";

export const useCatalogo = (): EstadoProductos => {
  const valor = useContext(CatalogoContext);
  if (!valor) throw new Error("useCatalogo debe usarse dentro de <CatalogoProvider>");
  return valor;
};
