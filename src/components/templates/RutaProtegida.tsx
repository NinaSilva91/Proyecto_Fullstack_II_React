// TEMPLATE RutaProtegida.tsx: "portero" de las páginas que exigen login activo.
// Si no hay sesión, no muestra la página: redirige a /login y guarda a dónde quería ir,
// así después de iniciar sesión vuelve sola a esa página.
// (Para las páginas de administradora además existe RequiereAdmin, que revisa el rol.)
import { useEffect, type ReactNode } from "react";
import { Redirect, useLocation } from "wouter";
import { useSesionContext } from "../../hooks/useSesionContext";
import { guardarDestinoTrasLogin } from "../../utils/storage";

interface RutaProtegidaProps {
  children: ReactNode;
}

const RutaProtegida = ({ children }: RutaProtegidaProps) => {
  const { sesion, cargando } = useSesionContext();
  const [ubicacion] = useLocation();

  useEffect(() => {
    if (!cargando && !sesion) guardarDestinoTrasLogin(ubicacion);
  }, [cargando, sesion, ubicacion]);

  // mientras Cognito revisa la sesión no decido nada (si no, echaría a alguien que sí inició)
  if (cargando) return <p className="mx-auto max-w-6xl font-semibold">Revisando tu sesión…</p>;
  if (!sesion) return <Redirect to="/login" replace />;
  return <>{children}</>;
};

export default RutaProtegida;
