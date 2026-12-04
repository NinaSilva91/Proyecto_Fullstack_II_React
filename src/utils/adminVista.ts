// utils/adminVista.ts: ayudas del panel de la admin (funciones puras, fáciles de probar).
import type { TipoUsuario, UsuarioAdminResponse } from "../clients/types";
import { validarCorreo } from "./validators";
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

// ---- formulario de cuenta (crear / editar) ----
export interface FormularioUsuario {
  email: string;
  nombre: string;
  apellidos: string;
  tipo: "CLIENTE" | "VENDEDOR";
  nombreTienda: string;
  tratamiento: string;
  comuna: string;
}

export const formularioUsuarioVacio = (): FormularioUsuario => ({
  email: "",
  nombre: "",
  apellidos: "",
  tipo: "CLIENTE",
  nombreTienda: "",
  tratamiento: "OKYAKU",
  comuna: "",
});

// al editar no se valida el correo (no se cambia); un jefe/a de tienda necesita nombre de tienda
export const validarFormularioUsuario = (
  f: FormularioUsuario,
  editando: boolean,
): Partial<Record<keyof FormularioUsuario, string>> => ({
  email: editando ? "" : validarCorreo(f.email),
  nombre: f.nombre.trim().length < 2 ? "Escribe el nombre." : "",
  nombreTienda: f.tipo === "VENDEDOR" && f.nombreTienda.trim().length < 3 ? "Escribe el nombre de la tienda (mínimo 3 letras)." : "",
});
