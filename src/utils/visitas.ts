// utils/visitas.ts: CONTADOR DE VISITAS a la página.
// Cada vez que alguien abre la página (una vez por pestaña del navegador) aviso al backend
// con POST /api/visitas; el backend suma 1 al contador del día y la admin lo ve en su dashboard.
// Si no hay backend (modo demostración) o el lab de AWS está apagado, no pasa nada.
import { http } from "../clients/http";
import { entorno } from "../config/entorno";

const CLAVE = "ssm_visita_contada";

export const registrarVisita = async (): Promise<boolean> => {
  if (!entorno.apiUrl) return false;
  try {
    if (sessionStorage.getItem(CLAVE) === "1") return false; // ya la conté en esta pestaña
    sessionStorage.setItem(CLAVE, "1");
    await http.post<number, Record<string, never>>("/visitas", {}, { codigoError: "VISITA", mensajeError: "" });
    return true;
  } catch {
    return false; // una visita sin contar no debe molestar a nadie
  }
};
