// @vitest-environment jsdom
// pruebas del cliente HTTP genérico: token, errores del backend, errores de red y validación de forma
import { afterEach, describe, expect, it, vi } from "vitest";
import { ApiError, MENSAJE_SIN_CONEXION, http, servidorResponde } from "./http";

const memoria = new Map<string, string>();
vi.stubGlobal("localStorage", {
  getItem: (k: string) => memoria.get(k) ?? null,
  setItem: (k: string, v: string) => void memoria.set(k, v),
  removeItem: (k: string) => void memoria.delete(k),
});

const responder = (status: number, cuerpo: unknown) =>
  vi.fn().mockResolvedValue({ ok: status < 400, status, json: async () => cuerpo });

afterEach(() => {
  memoria.clear();
  vi.unstubAllGlobals();
  vi.stubGlobal("localStorage", {
    getItem: (k: string) => memoria.get(k) ?? null,
    setItem: (k: string, v: string) => void memoria.set(k, v),
    removeItem: (k: string) => void memoria.delete(k),
  });
});

describe("http", () => {
  it("devuelve data cuando el backend responde success", async () => {
    vi.stubGlobal("fetch", responder(200, { success: true, data: [1, 2] }));
    await expect(http.get<number[]>("/x")).resolves.toEqual([1, 2]);
  });

  it("manda el token como Bearer y el cuerpo como JSON", async () => {
    memoria.set("auth_token", "a.b.c");
    const fetchFalso = responder(200, { success: true, data: { id: 1 } });
    vi.stubGlobal("fetch", fetchFalso);
    await http.post("/pedidos", { items: [] });
    const [url, init] = fetchFalso.mock.calls[0];
    expect(url).toMatch(/\/pedidos$/);
    expect(init.method).toBe("POST");
    expect(init.headers.Authorization).toBe("Bearer a.b.c");
    expect(init.body).toBe(JSON.stringify({ items: [] }));
  });

  it("ignora tokens que no son JWT", async () => {
    memoria.set("auth_token", "basura");
    const fetchFalso = responder(200, { success: true, data: null });
    vi.stubGlobal("fetch", fetchFalso);
    await http.get("/x");
    expect(fetchFalso.mock.calls[0][1].headers.Authorization).toBeUndefined();
  });

  it("usa el código y mensaje del backend cuando falla", async () => {
    vi.stubGlobal("fetch", responder(400, { success: false, error: "SIN_STOCK", message: "No hay stock" }));
    await expect(http.post("/pedidos", {})).rejects.toMatchObject({ codigo: "SIN_STOCK", message: "No hay stock", status: 400 });
  });

  it("avisa sesión expirada con 401", async () => {
    vi.stubGlobal("fetch", responder(401, null));
    await expect(http.get("/usuarios/mi")).rejects.toThrow("Tu sesión expiró");
  });

  it("usa el mensaje por defecto de la llamada", async () => {
    vi.stubGlobal("fetch", responder(500, {}));
    await expect(http.get("/x", { codigoError: "C", mensajeError: "Falló X" })).rejects.toMatchObject({ codigo: "C", message: "Falló X" });
  });

  it("rechaza si la validación de forma no se cumple", async () => {
    vi.stubGlobal("fetch", responder(200, { success: true, data: "no es lista" }));
    await expect(http.get("/x", { validar: Array.isArray })).rejects.toBeInstanceOf(ApiError);
  });

  it("traduce el error de red a un mensaje amigable", async () => {
    vi.stubGlobal("fetch", vi.fn().mockRejectedValue(new TypeError("Failed to fetch")));
    await expect(http.delete("/x")).rejects.toMatchObject({ codigo: "SIN_CONEXION", message: MENSAJE_SIN_CONEXION });
  });

  it("put y patch usan su método", async () => {
    const fetchFalso = responder(200, { success: true, data: {} });
    vi.stubGlobal("fetch", fetchFalso);
    await http.put("/a", { x: 1 });
    await http.patch("/b", { y: 2 });
    expect(fetchFalso.mock.calls.map((c) => c[1].method)).toEqual(["PUT", "PATCH"]);
  });

  it("servidorResponde refleja /health", async () => {
    vi.stubGlobal("fetch", responder(200, {}));
    await expect(servidorResponde()).resolves.toBe(true);
    vi.stubGlobal("fetch", vi.fn().mockRejectedValue(new Error("x")));
    await expect(servidorResponde()).resolves.toBe(false);
  });
});
