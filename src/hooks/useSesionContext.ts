// hooks/useSesionContext.ts: atajo para leer el SesionContext.
// Si alguien lo usa fuera de su Provider, aviso con un error claro en vez de fallar en silencio.
import { useContext } from "react";
import { SesionContext } from "../contexts/contextos";
import type { UsoSesion } from "./useSesion";

export const useSesionContext = (): UsoSesion => {
  const valor = useContext(SesionContext);
  if (!valor) throw new Error("useSesionContext debe usarse dentro de <SesionProvider>");
  return valor;
};
