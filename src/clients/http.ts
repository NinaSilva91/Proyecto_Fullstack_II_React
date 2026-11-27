// clients/http.ts: el ÚNICO lugar donde la tienda usa fetch.
// Todos los clients (auth, productos, pedidos, contacto, admin) pasan por acá, así:
//  - el token de la sesión se agrega siempre igual (Authorization: Bearer ...)
//  - los errores de red y del backend se traducen a un ApiError con mensaje amigable
//  - cada llamada declara el tipo de lo que manda (TReq) y de lo que recibe (TRes)
import { entorno } from "../config/entorno";
import type { ApiResponse } from "./types";

// si no hay VITE_API_URL uso la dirección de desarrollo del backend (localhost:8080)
const BASE = entorno.apiUrl || "http://localhost:8080/api";
export const baseApi = (): string => BASE;

export const CLAVE_TOKEN = "auth_token";
export const CLAVE_ID_TOKEN = "auth_id_token";

// error del backend con su código (ej: USER_NOT_CONFIRMED) para que las páginas sepan qué mostrar
export class ApiError extends Error {
  codigo: string;
  status?: number;
  constructor(codigo: string, mensaje: string, status?: number) {
    super(mensaje);
    this.name = "ApiError";
    this.codigo = codigo;
    this.status = status;
  }
}

export const MENSAJE_SIN_CONEXION =
  "No pudimos comunicarnos con la tienda. Revisa tu acceso a internet o inténtalo en un momento.";

// cuando fetch no logra enviar nada lanza "Failed to fetch" (en inglés): lo traduzco una sola vez
export const envolverErrorRed = (): never => {
  throw new ApiError("SIN_CONEXION", MENSAJE_SIN_CONEXION);
};

// ---------- token ----------
// un JWT siempre tiene 3 partes separadas por puntos; si no, lo descarto
const esJwt = (token: string | null): token is string => !!token && token.split(".").length === 3;

export const leerToken = (clave = CLAVE_TOKEN): string | null => {
  try {
    const token = localStorage.getItem(clave);
    return esJwt(token) ? token : null;
  } catch {
    return null;
  }
};

export const guardarToken = (token: string, clave = CLAVE_TOKEN): void => {
  try {
    localStorage.setItem(clave, token);
  } catch {
    /* si el navegador bloquea el almacenamiento, no pasa nada grave */
  }
};

export const borrarToken = (): void => {
  try {
    localStorage.removeItem(CLAVE_TOKEN);
    localStorage.removeItem(CLAVE_ID_TOKEN);
  } catch {
    /* igual que arriba */
  }
};

export const headersApi = (): HeadersInit => {
  const token = leerToken();
  return token
    ? { "Content-Type": "application/json", Authorization: `Bearer ${token}` }
    : { "Content-Type": "application/json" };
};

// ---------- petición genérica ----------
export interface OpcionesPeticion {
  codigoError?: string; // código si el backend no manda uno
  mensajeError?: string; // mensaje si el backend no manda uno
  validar?: (data: unknown) => boolean; // revisión extra de la forma de "data" (ej: que sea arreglo)
}

type Metodo = "GET" | "POST" | "PUT" | "PATCH" | "DELETE";

export const peticion = async <TRes, TReq = undefined>(
  metodo: Metodo,
  ruta: string,
  cuerpo?: TReq,
  opciones: OpcionesPeticion = {},
): Promise<TRes> => {
  const respuesta = await fetch(`${BASE}${ruta}`, {
    method: metodo,
    headers: headersApi(),
    body: cuerpo === undefined ? undefined : JSON.stringify(cuerpo),
  }).catch(envolverErrorRed);

  let json: ApiResponse<TRes> | null = null;
  try {
    json = (await respuesta.json()) as ApiResponse<TRes>;
  } catch {
    /* si no vino JSON sigo con null y decido abajo */
  }

  const valido = respuesta.ok && json?.success !== false && (!opciones.validar || opciones.validar(json?.data));
  if (!valido) {
    const porDefecto =
      respuesta.status === 401
        ? "Tu sesión expiró: vuelve a iniciar sesión."
        : (opciones.mensajeError ?? "No pudimos completar tu solicitud. Inténtalo de nuevo.");
    throw new ApiError(
      json?.error ?? opciones.codigoError ?? "ERROR",
      json?.message || json?.mensaje || porDefecto,
      respuesta.status,
    );
  }
  return json?.data as TRes;
};

// atajos con tipos: http.get<Respuesta>(...), http.post<Respuesta, Pedido>(...)
export const http = {
  get: <TRes>(ruta: string, op?: OpcionesPeticion) => peticion<TRes>("GET", ruta, undefined, op),
  post: <TRes, TReq = unknown>(ruta: string, cuerpo?: TReq, op?: OpcionesPeticion) =>
    peticion<TRes, TReq>("POST", ruta, cuerpo, op),
  put: <TRes, TReq = unknown>(ruta: string, cuerpo: TReq, op?: OpcionesPeticion) =>
    peticion<TRes, TReq>("PUT", ruta, cuerpo, op),
  patch: <TRes, TReq = unknown>(ruta: string, cuerpo: TReq, op?: OpcionesPeticion) =>
    peticion<TRes, TReq>("PATCH", ruta, cuerpo, op),
  delete: <TRes = void>(ruta: string, op?: OpcionesPeticion) => peticion<TRes>("DELETE", ruta, undefined, op),
};

export const esArreglo = (data: unknown): boolean => Array.isArray(data);

// GET /health: solo dice si el servidor está vivo (no revisa la sesión)
export const servidorResponde = async (): Promise<boolean> => {
  try {
    const respuesta = await fetch(`${BASE}/health`, { headers: headersApi() });
    return respuesta.ok;
  } catch {
    return false;
  }
};

// POST multipart (para subir fotos): NO pongo Content-Type, el navegador lo arma con el "boundary"
export const subirArchivo = async <TRes>(ruta: string, datos: FormData, op: OpcionesPeticion = {}): Promise<TRes> => {
  const token = leerToken();
  const respuesta = await fetch(`${BASE}${ruta}`, {
    method: "POST",
    headers: token ? { Authorization: `Bearer ${token}` } : {},
    body: datos,
  }).catch(envolverErrorRed);
  let json: ApiResponse<TRes> | null = null;
  try {
    json = (await respuesta.json()) as ApiResponse<TRes>;
  } catch {
    /* sin JSON: decido abajo */
  }
  if (!respuesta.ok || json?.success === false) {
    throw new ApiError(
      json?.error ?? op.codigoError ?? "ERROR",
      json?.message || json?.mensaje || op.mensajeError || "No pudimos subir el archivo.",
      respuesta.status,
    );
  }
  return json?.data as TRes;
};
