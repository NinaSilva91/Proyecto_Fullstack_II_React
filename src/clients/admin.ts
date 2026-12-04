// clients/admin.ts: llamadas del área de administradora (dashboard general, usuarios, productos y mensajes).
// Solo funcionan con sesión de rol Admin: http.ts manda el token y el backend responde 401/403 si no vale.
import { esArreglo, http } from "./http";
import type {
  EstadoMensaje,
  EstadoMensajeRequest,
  MensajeContactoResponse,
  ProductoRequest,
  ProductoResponse,
  CrearUsuarioAdminRequest,
  ResumenAdminResponse,
  UsuarioAdminRequest,
  UsuarioAdminResponse,
  RespuestaMensajeRequest,
} from "./types";

// alias para no cambiar las páginas que ya usaban estos nombres
export type MensajeContactoAdmin = MensajeContactoResponse;
export type ProductoAdmin = ProductoRequest;

const codigoUrl = (codigo: string) => `/productos/${encodeURIComponent(codigo)}`;

// ---------- mensajes de contacto ----------
export const listarMensajes = () =>
  http.get<MensajeContactoResponse[]>("/contacto/mensajes", {
    codigoError: "MENSAJES_FALLIDO",
    mensajeError: "No pudimos cargar los mensajes. Inténtalo de nuevo.",
    validar: esArreglo,
  });

export const cambiarEstadoMensaje = (id: number, estado: EstadoMensaje) =>
  http.put<MensajeContactoResponse, EstadoMensajeRequest>(`/contacto/mensajes/${id}/estado`, { estado }, {
    codigoError: "ESTADO_FALLIDO",
    mensajeError: "No pudimos actualizar el mensaje.",
  });

export const eliminarMensaje = (id: number) =>
  http.delete(`/contacto/mensajes/${id}`, { codigoError: "BORRADO_FALLIDO", mensajeError: "No pudimos eliminar el mensaje." });

export const enviarRespuesta = (id: number, texto: string) =>
  http.post<MensajeContactoResponse, RespuestaMensajeRequest>(`/contacto/mensajes/${id}/respuesta`, { respuesta: texto }, {
    codigoError: "RESPUESTA_FALLIDA",
    mensajeError: "No pudimos guardar la respuesta.",
  });

// ---------- productos (mantenedor del catálogo) ----------
export const crearProducto = (producto: ProductoRequest) =>
  http.post<ProductoResponse, ProductoRequest>("/productos", producto, {
    codigoError: "CREAR_FALLIDO",
    mensajeError: "No pudimos crear el producto.",
  });

export const actualizarProducto = (codigo: string, producto: ProductoRequest) =>
  http.put<ProductoResponse, ProductoRequest>(codigoUrl(codigo), producto, {
    codigoError: "ACTUALIZAR_FALLIDO",
    mensajeError: "No pudimos actualizar el producto.",
  });

export const eliminarProducto = (codigo: string) =>
  http.delete(codigoUrl(codigo), { codigoError: "BORRADO_FALLIDO", mensajeError: "No pudimos eliminar el producto." });

// ---------- dashboard general y usuarios ----------
export const obtenerResumenAdmin = () =>
  http.get<ResumenAdminResponse>("/admin/resumen", {
    codigoError: "RESUMEN_FALLIDO",
    mensajeError: "No pudimos cargar el dashboard general.",
  });

export const listarUsuarios = () =>
  http.get<UsuarioAdminResponse[]>("/admin/usuarios", {
    codigoError: "USUARIOS_FALLIDO",
    mensajeError: "No pudimos cargar la lista de usuarios.",
    validar: esArreglo,
  });

// la admin crea, edita y elimina cuentas de clientes y jefes/as de tienda (Cognito + base)
export const crearUsuario = (datos: CrearUsuarioAdminRequest) =>
  http.post<UsuarioAdminResponse, CrearUsuarioAdminRequest>("/admin/usuarios", datos, {
    codigoError: "CREAR_USUARIO_FALLIDO",
    mensajeError: "No pudimos crear la cuenta.",
  });

export const editarUsuario = (id: string, datos: UsuarioAdminRequest) =>
  http.put<UsuarioAdminResponse, UsuarioAdminRequest>(`/admin/usuarios/${encodeURIComponent(id)}`, datos, {
    codigoError: "EDITAR_USUARIO_FALLIDO",
    mensajeError: "No pudimos guardar los cambios de la cuenta.",
  });

export const eliminarUsuario = (id: string) =>
  http.delete(`/admin/usuarios/${encodeURIComponent(id)}`, {
    codigoError: "ELIMINAR_USUARIO_FALLIDO",
    mensajeError: "No pudimos eliminar la cuenta.",
  });
