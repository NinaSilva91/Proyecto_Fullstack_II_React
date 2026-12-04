// @vitest-environment jsdom
// pruebas del cliente de autenticación: tokens, desafío de clave temporal y lectura del JWT
import { beforeEach, describe, expect, it, vi } from "vitest";
import api, { decodificarPayload } from "./api";
import * as admin from "./admin";
import { enviarMensajeContacto, hayServidorContacto } from "./contacto";
import { crearPedido } from "./pedidos";
import { listarProductos } from "./productos";

const memoria = new Map<string, string>();
const base64url = (obj: object) => btoa(JSON.stringify(obj)).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
const jwt = (payload: object) => `h.${base64url(payload)}.f`;
const ok = (data: unknown) => vi.fn().mockResolvedValue({ ok: true, status: 200, json: async () => ({ success: true, data }) });

beforeEach(() => {
  memoria.clear();
  vi.stubGlobal("localStorage", {
    getItem: (k: string) => memoria.get(k) ?? null,
    setItem: (k: string, v: string) => void memoria.set(k, v),
    removeItem: (k: string) => void memoria.delete(k),
  });
});

describe("api (auth)", () => {
  it("login guarda accessToken e idToken", async () => {
    vi.stubGlobal("fetch", ok({ accessToken: "a.b.c", idToken: "d.e.f" }));
    await api.login({ email: "x@duoc.cl", password: "Clave1234#" });
    expect(memoria.get("auth_token")).toBe("a.b.c");
    expect(memoria.get("auth_id_token")).toBe("d.e.f");
  });

  it("login con desafío no guarda tokens", async () => {
    vi.stubGlobal("fetch", ok({ challengeName: "NEW_PASSWORD_REQUIRED", session: "s" }));
    const r = await api.login({ email: "x@duoc.cl", password: "x" });
    expect(r.challengeName).toBe("NEW_PASSWORD_REQUIRED");
    expect(memoria.has("auth_token")).toBe(false);
  });

  it("login sin tokens lanza error", async () => {
    vi.stubGlobal("fetch", ok({}));
    await expect(api.login({ email: "x", password: "y" })).rejects.toThrow("No se pudo iniciar sesión");
  });

  it("completarNuevaContrasena guarda el token", async () => {
    vi.stubGlobal("fetch", ok({ accessToken: "n.u.e" }));
    await api.completarNuevaContrasena("x@duoc.cl", "s", "Nueva1234#");
    expect(memoria.get("auth_token")).toBe("n.u.e");
  });

  it("logout borra el token aunque el servidor falle", async () => {
    memoria.set("auth_token", "a.b.c");
    vi.stubGlobal("fetch", vi.fn().mockRejectedValue(new Error("caído")));
    await expect(api.logout()).rejects.toThrow();
    expect(memoria.has("auth_token")).toBe(false);
  });

  it("getCurrentUser lee email, nombre y grupos de Cognito del idToken", () => {
    memoria.set("auth_id_token", jwt({ sub: "1", email: "nina@duoc.cl", name: "Nina", "cognito:groups": ["Admin"] }));
    expect(api.getCurrentUser()).toEqual({ id: "1", email: "nina@duoc.cl", nombre: "Nina", roles: ["Admin"] });
  });

  it("getCurrentUser usa username si no hay email y devuelve null sin token", () => {
    expect(api.getCurrentUser()).toBeNull();
    memoria.set("auth_token", jwt({ sub: "2", username: "ana@duoc.cl" }));
    expect(api.getCurrentUser()).toMatchObject({ email: "ana@duoc.cl", roles: [] });
  });

  it("decodificarPayload devuelve null con un token roto", () => {
    expect(decodificarPayload("x.%%%.y")).toBeNull();
  });

  it("las llamadas de mi cuenta y registro usan la ruta correcta", async () => {
    const f = ok({});
    vi.stubGlobal("fetch", f);
    await api.miPerfil();
    await api.actualizarDireccion({ direccion: "Calle 1" });
    await api.cambiarContrasena("a", "b");
    await api.solicitarCambioCorreo("n@d.cl", "a");
    await api.confirmarCambioCorreo("n@d.cl", "123");
    await api.misPedidos();
    await api.register({ email: "e", password: "p", nombre: "n", roles: ["CLIENTE"] });
    await api.confirmarRegistro("e", "1");
    await api.reenviarCodigoConfirmacion("e");
    await api.solicitarRecuperacionContrasena("e");
    await api.confirmarRecuperacionContrasena("e", "1", "p");
    const rutas = f.mock.calls.map((c) => String(c[0]).replace(/^.*\/api/, ""));
    expect(rutas).toEqual([
      "/usuarios/mi", "/usuarios/direccion", "/usuarios/cambiar-contrasena", "/usuarios/cambiar-correo/solicitar",
      "/usuarios/cambiar-correo/confirmar", "/pedidos/mios", "/auth/registro", "/auth/confirmar-registro",
      "/auth/reenviar-codigo", "/auth/olvide-contrasena/solicitar", "/auth/olvide-contrasena/confirmar",
    ]);
  });
});

describe("clients de productos, pedidos, contacto y admin", () => {
  it("listarProductos exige un arreglo", async () => {
    vi.stubGlobal("fetch", ok([{ codigo: "A" }]));
    await expect(listarProductos()).resolves.toHaveLength(1);
    vi.stubGlobal("fetch", ok({}));
    await expect(listarProductos()).rejects.toThrow("No pudimos cargar los productos");
  });

  it("crearPedido manda solo código y cantidad", async () => {
    const f = ok({ id: 7, total: 1000, estado: "CREADO", fecha: "" });
    vi.stubGlobal("fetch", f);
    await expect(crearPedido([{ codigo: "A", cantidad: 2 }])).resolves.toMatchObject({ id: 7 });
    expect(JSON.parse(f.mock.calls[0][1].body)).toEqual({ items: [{ codigo: "A", cantidad: 2 }] });
  });

  it("enviarMensajeContacto hace POST /contacto", async () => {
    const f = ok(null);
    vi.stubGlobal("fetch", f);
    await enviarMensajeContacto({ nombre: "n", email: "e", comentario: "c" });
    expect(String(f.mock.calls[0][0])).toMatch(/\/contacto$/);
    expect(typeof hayServidorContacto()).toBe("boolean");
  });

  it("mantenedores llaman a sus rutas", async () => {
    const f = ok([]);
    vi.stubGlobal("fetch", f);
    await admin.listarMensajes();
    await admin.cambiarEstadoMensaje(1, "LEIDO");
    await admin.eliminarMensaje(1);
    await admin.enviarRespuesta(1, "hola");
    const p = { codigo: "A B", nombre: "", descripcion: "", precio: 1, stock: 1, categoria: "", tipo: "", imagen: "", destacado: false };
    await admin.crearProducto(p);
    await admin.actualizarProducto("A B", p);
    await admin.eliminarProducto("A B");
    const llamadas = f.mock.calls.map((c) => `${c[1].method} ${String(c[0]).replace(/^.*\/api/, "")}`);
    expect(llamadas).toEqual([
      "GET /contacto/mensajes", "PUT /contacto/mensajes/1/estado", "DELETE /contacto/mensajes/1",
      "POST /contacto/mensajes/1/respuesta", "POST /productos", "PUT /productos/A%20B", "DELETE /productos/A%20B",
    ]);
  });
});
