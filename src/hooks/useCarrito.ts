// hooks/useCarrito.ts: atajo para leer el CarritoContext.
// Si alguien lo usa fuera de su Provider, aviso con un error claro en vez de fallar en silencio.
import { useContext } from "react";
import { CarritoContext } from "../contexts/contextos";
import type { UsoCarrito } from "../contexts/contextos";

export const useCarrito = (): UsoCarrito => {
  const valor = useContext(CarritoContext);
  if (!valor) throw new Error("useCarrito debe usarse dentro de <CarritoProvider>");
  return valor;
};
