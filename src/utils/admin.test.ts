import { afterEach, describe, expect, it, vi } from "vitest";
import type { UsuarioAdminResponse } from "../clients/types";
import { barrasVisitas, etiquetaDia, filtrarUsuarios, formularioUsuarioVacio, validarFormularioUsuario } from "./adminVista";

vi.mock("../config/entorno", () => ({ entorno: { apiUrl: "https://api.test/api" } }));
import { registrarVisita } from "./visitas";

const u = (id: string, tipo: UsuarioAdminResponse["tipo"], nombre: string, email: string): UsuarioAdminResponse =>
  ({ id, tipo, nombre, email, roles: [tipo] });

describe("vista de la admin", () => {
  it("arma las barras de visitas con etiquetas dd/mm", () => {
    expect(etiquetaDia("2026-12-03")).toBe("03/12");
    expect(barrasVisitas([{ dia: "2026-12-03", cantidad: 4 }])).toEqual([{ etiqueta: "03/12", valor: 4 }]);
  });

  it("filtra usuarios por tipo y por texto", () => {
    const lista = [u("1", "CLIENTE", "Carla", "carla@gmail.com"), u("2", "VENDEDOR", "Nina", "nina@duoc.cl"), u("3", "ADMIN", "Ana", "ana@x.cl")];
    expect(filtrarUsuarios(lista, "TODOS", "")).toHaveLength(3);
    expect(filtrarUsuarios(lista, "VENDEDOR", "").map((x) => x.id)).toEqual(["2"]);
    expect(filtrarUsuarios(lista, "TODOS", "DUOC").map((x) => x.id)).toEqual(["2"]);
  });
});

describe("formulario de cuentas", () => {
  it("pide correo al crear, y nombre de tienda solo a jefes/as", () => {
    const f = { ...formularioUsuarioVacio(), nombre: "Ana" };
    expect(validarFormularioUsuario(f, false).email).not.toBe("");
    expect(validarFormularioUsuario(f, true).email).toBe("");
    expect(validarFormularioUsuario({ ...f, tipo: "VENDEDOR" }, true).nombreTienda).toMatch(/tienda/);
    expect(validarFormularioUsuario({ ...f, tipo: "VENDEDOR", nombreTienda: "Kawaii" }, true).nombreTienda).toBe("");
  });
});

describe("contador de visitas", () => {
  afterEach(() => vi.unstubAllGlobals());

  it("cuenta una sola visita por pestaña y no falla si el servidor está apagado", async () => {
    const memoria = new Map<string, string>();
    vi.stubGlobal("sessionStorage", { getItem: (k: string) => memoria.get(k) ?? null, setItem: (k: string, v: string) => void memoria.set(k, v) });
    const fetch = vi.fn(async () => ({ ok: true, status: 200, json: async () => ({ success: true, data: 1 }) }));
    vi.stubGlobal("fetch", fetch);
    expect(await registrarVisita()).toBe(true);
    expect(await registrarVisita()).toBe(false);
    expect(fetch).toHaveBeenCalledTimes(1);

    memoria.clear();
    vi.stubGlobal("fetch", vi.fn(async () => { throw new Error("sin red"); }));
    expect(await registrarVisita()).toBe(false);
  });
});
