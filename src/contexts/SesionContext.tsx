// contexts/SesionContext.tsx: comparte "quién inició sesión" con TODA la tienda.
// Antes App.tsx pasaba la sesión por props página por página (prop drilling).
// Ahora el SesionProvider envuelve la app una sola vez y cualquier componente la lee con useSesionContext().
// La lógica (modo local o Cognito) sigue viviendo en el hook useSesion: el Context solo la reparte.
import { type ReactNode } from "react";
import { SesionContext } from "./contextos";
import { useSesion } from "../hooks/useSesion";

export const SesionProvider = ({ children }: { children: ReactNode }) => {
  const valor = useSesion();
  return <SesionContext.Provider value={valor}>{children}</SesionContext.Provider>;
};
