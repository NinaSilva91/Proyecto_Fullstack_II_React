// clients/contacto.ts: manda el mensaje del formulario "Contáctanos" (POST /api/contacto).
// Sin backend configurado la página hace su aviso de éxito local, sin llamadas.
import { entorno } from "../config/entorno";
import { http } from "./http";
import type { ContactoRequest } from "./types";

export type MensajeContacto = ContactoRequest;

export const hayServidorContacto = (): boolean => Boolean(entorno.apiUrl);

export const enviarMensajeContacto = async (mensaje: ContactoRequest): Promise<void> => {
  await http.post<void, ContactoRequest>("/contacto", mensaje, {
    codigoError: "CONTACTO_FALLIDO",
    mensajeError: "No se pudo enviar el mensaje.",
  });
};
