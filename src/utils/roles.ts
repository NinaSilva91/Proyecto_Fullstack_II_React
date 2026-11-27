// utils/roles.ts: traduce los grupos de Cognito / roles de la base al rol de la tienda.
// Si alguien tiene varios, gana el más alto: Admin > Vendedor > Cliente.
import type { Rol } from "./storage";

export const rolDesdeRoles = (roles: readonly string[] | null | undefined): Rol => {
  const normalizados = (roles ?? []).map((r) => r.toUpperCase());
  if (normalizados.includes("ADMIN")) return "Admin";
  if (normalizados.includes("VENDEDOR")) return "Vendedor";
  return "Cliente";
};

export const etiquetaRol = (rol: Rol): string =>
  rol === "Admin" ? "Administrador/a" : rol === "Vendedor" ? "Dueño/a de la tienda" : "Cliente";

export const puedeVender = (rol: Rol | undefined): boolean => rol === "Admin" || rol === "Vendedor";
