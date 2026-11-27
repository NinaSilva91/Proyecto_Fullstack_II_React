// clients/api.ts: cliente de AUTENTICACIÓN y MI CUENTA contra el backend fs2-api.
// El backend habla con AWS Cognito por nosotros: el navegador nunca se conecta directo a Cognito
// (salvo el modo Hosted UI opcional de useSesion).
//  - register crea la cuenta en Cognito + perfil en la base; si Cognito pide verificar, el front pide el código.
//  - login valida contra Cognito; con clave temporal responde el desafío NEW_PASSWORD_REQUIRED.
import {
  ApiError,
  CLAVE_ID_TOKEN,
  borrarToken,
  guardarToken,
  http,
  leerToken,
  servidorResponde,
} from "./http";
import type {
  ActualizarDireccionRequest,
  CambiarContrasenaRequest,
  ConfirmarCambioCorreoRequest,
  ConfirmarRecuperacionRequest,
  ConfirmarRegistroRequest,
  CorreoRequest,
  LoginRequest,
  LoginResponse,
  NuevaContrasenaRequest,
  PedidoDetalleResponse,
  PerfilResponse,
  ActualizarPerfilRequest,
  RegistroRequest,
  SolicitarCambioCorreoRequest,
  UsuarioResponse,
} from "./types";

// re-exporto lo que las páginas ya importaban desde acá (así no cambian sus imports de tipos)
export { ApiError, baseApi, borrarToken, envolverErrorRed, guardarToken, headersApi } from "./http";
export type User = UsuarioResponse;
export type AuthResponse = LoginResponse;
export type LoginCredentials = LoginRequest;
export type RegisterCredentials = RegistroRequest;
export type Perfil = PerfilResponse;
export type PedidoDetalle = PedidoDetalleResponse;
export type { LineaPedidoResponse as LineaPedido } from "./types";

export const guardarIdToken = (token: string): void => guardarToken(token, CLAVE_ID_TOKEN);

// guarda los tokens que devuelve Cognito (vía backend) al terminar un login
const guardarTokens = (datos: LoginResponse, codigo: string, mensaje: string): LoginResponse => {
  if (!datos?.accessToken) throw new ApiError(codigo, mensaje);
  guardarToken(datos.accessToken);
  if (datos.idToken) guardarIdToken(datos.idToken); // el idToken trae email, name y cognito:groups
  return datos;
};

// el payload del JWT viene en base64url (con - y _), por eso lo convierto antes de usar atob
export const decodificarPayload = (token: string): Record<string, unknown> | null => {
  try {
    const base64 = token.split(".")[1].replace(/-/g, "+").replace(/_/g, "/");
    return JSON.parse(atob(base64)) as Record<string, unknown>;
  } catch {
    return null;
  }
};

const api = {
  async login(credenciales: LoginRequest): Promise<LoginResponse> {
    const datos = await http.post<LoginResponse, LoginRequest>("/auth/login", credenciales);
    if (datos?.challengeName) return datos; // desafío: todavía sin tokens
    return guardarTokens(datos, "LOGIN_SIN_TOKENS", "No se pudo iniciar sesión");
  },

  async completarNuevaContrasena(email: string, session: string | undefined, nuevaContrasena: string): Promise<LoginResponse> {
    const datos = await http.post<LoginResponse, NuevaContrasenaRequest>("/auth/nueva-contrasena", {
      email,
      session,
      nuevaContrasena,
    });
    return guardarTokens(datos, "ACTIVACION_FALLIDA", "No se pudo activar la cuenta");
  },

  async confirmarRegistro(email: string, codigo: string): Promise<void> {
    await http.post<void, ConfirmarRegistroRequest>("/auth/confirmar-registro", { email, codigo });
  },

  async reenviarCodigoConfirmacion(email: string): Promise<void> {
    await http.post<void, CorreoRequest>("/auth/reenviar-codigo", { email });
  },

  // ---------- olvidé mi contraseña (2 pasos, el código llega al correo) ----------
  async solicitarRecuperacionContrasena(email: string): Promise<void> {
    await http.post<void, CorreoRequest>("/auth/olvide-contrasena/solicitar", { email });
  },

  async confirmarRecuperacionContrasena(email: string, codigo: string, nuevaContrasena: string): Promise<void> {
    await http.post<void, ConfirmarRecuperacionRequest>("/auth/olvide-contrasena/confirmar", {
      email,
      codigo,
      nuevaContrasena,
    });
  },

  // ---------- mi cuenta ----------
  miPerfil: () => http.get<PerfilResponse>("/usuarios/mi"),

  actualizarPerfil: (datos: ActualizarPerfilRequest) =>
    http.patch<PerfilResponse, ActualizarPerfilRequest>("/usuarios/perfil", datos),

  actualizarDireccion: (datos: ActualizarDireccionRequest) =>
    http.patch<PerfilResponse, ActualizarDireccionRequest>("/usuarios/direccion", datos),

  cambiarContrasena: (contrasenaActual: string, nuevaContrasena: string) =>
    http.post<void, CambiarContrasenaRequest>("/usuarios/cambiar-contrasena", { contrasenaActual, nuevaContrasena }),

  solicitarCambioCorreo: (nuevoCorreo: string, contrasenaActual: string) =>
    http.post<void, SolicitarCambioCorreoRequest>("/usuarios/cambiar-correo/solicitar", { nuevoCorreo, contrasenaActual }),

  confirmarCambioCorreo: (nuevoCorreo: string, codigo: string) =>
    http.post<void, ConfirmarCambioCorreoRequest>("/usuarios/cambiar-correo/confirmar", { nuevoCorreo, codigo }),

  // el backend las ordena de la más reciente a la más antigua
  misPedidos: () => http.get<PedidoDetalleResponse[]>("/pedidos/mios"),

  register: (credenciales: RegistroRequest) => http.post<UsuarioResponse, RegistroRequest>("/auth/registro", credenciales),

  async logout(): Promise<void> {
    try {
      await http.post<unknown>("/auth/logout");
    } finally {
      borrarToken(); // aunque el servidor falle, igual borro el token de este navegador
    }
  },

  estaDisponible: servidorResponde,

  // saco los datos de la persona desde el token guardado (sin preguntarle al servidor).
  // Prefiero el idToken (trae email, name y cognito:groups); si no, uso el accessToken.
  getCurrentUser(): UsuarioResponse | null {
    const token = leerToken(CLAVE_ID_TOKEN) || leerToken();
    const payload = token ? decodificarPayload(token) : null;
    if (!payload) return null;
    const username = typeof payload.username === "string" ? payload.username : "";
    const grupos = payload["cognito:groups"] ?? payload.roles;
    return {
      id: String(payload.sub ?? ""),
      email: String(payload.email ?? (username.includes("@") ? username : "")),
      nombre: String(payload.name ?? ""),
      roles: Array.isArray(grupos) ? (grupos as string[]) : [],
    };
  },
};

export default api;
