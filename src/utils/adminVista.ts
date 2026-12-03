// utils/adminVista.ts: ayudas del panel de la admin (funciones puras, fáciles de probar).
import type { TipoUsuario, UsuarioAdminResponse } from "../clients/types";
import type { Barra } from "./dashboard";

export const ETIQUETA_TIPO: Record<TipoUsuario, string> = {
  CLIENTE: "Cliente",
  VENDEDOR: "Jefe/a de tienda",
  ADMIN: "Admin",
};

// "2026-12-03" → "03/12"
export const etiquetaDia = (iso: string): string => {
  const [, mes, dia] = iso.split("-");
  return `${dia}/${mes}`;
};

export const barrasVisitas = (dias: { dia: string; cantidad: number }[]): Barra[] =>
  dias.map((d) => ({ etiqueta: etiquetaDia(d.dia), valor: d.cantidad }));

// filtra la lista de usuarios por tipo y por texto (nombre o correo)
export const filtrarUsuarios = (
  usuarios: UsuarioAdminResponse[],
  tipo: TipoUsuario | "TODOS",
  texto: string,
): UsuarioAdminResponse[] => {
  const t = texto.trim().toLowerCase();
  return usuarios.filter(
    (u) =>
      (tipo === "TODOS" || u.tipo === tipo) &&
      (!t || `${u.nombre} ${u.apellidos ?? ""} ${u.email}`.toLowerCase().includes(t)),
  );
};
