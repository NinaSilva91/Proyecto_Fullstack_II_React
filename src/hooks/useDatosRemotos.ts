// hooks/useDatosRemotos.ts: carga datos del backend una vez (con estado de carga y error).
// Lo usan "Mis pedidos", los pedidos de la tienda y el dashboard para no repetir el mismo useEffect.
import { useCallback, useEffect, useState } from "react";
import { entorno } from "../config/entorno";

export interface DatosRemotos<T> {
  datos: T;
  cargando: boolean;
  error: string;
  recargar: () => Promise<void>;
}

export const useDatosRemotos = <T,>(cargar: () => Promise<T>, inicial: T, mensajeSinBackend = ""): DatosRemotos<T> => {
  const [datos, setDatos] = useState<T>(inicial);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState("");

  const recargar = useCallback(async () => {
    if (!entorno.apiUrl) {
      setError(mensajeSinBackend || "Esta sección necesita el servidor de la tienda.");
      setCargando(false);
      return;
    }
    setCargando(true);
    try {
      setDatos(await cargar());
      setError("");
    } catch (problema) {
      setError(problema instanceof Error ? problema.message : "No pudimos cargar la información.");
    } finally {
      setCargando(false);
    }
  }, [cargar, mensajeSinBackend]);

  useEffect(() => {
    void recargar();
  }, [recargar]);

  return { datos, cargando, error, recargar };
};
