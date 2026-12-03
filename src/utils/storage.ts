// storage.ts: acá puse todo lo que lee y guarda en LocalStorage (la "libretita" del navegador):
// el carrito, los usuarios registrados y la sesión.
// Uso try/catch en todo para que la tienda no se caiga si el navegador bloquea el almacenamiento.
import type { ItemCarrito } from "./carrito";
import type { Tratamiento } from "./tratamiento";

// dejé la misma clave del carrito que usaba antes, así no se pierde lo que ya estaba guardado
const CLAVE_CARRITO = "ssm_carrito";
const CLAVE_USUARIOS = "ssm_usuarios";
const CLAVE_SESION = "ssm_sesion";
// aviso de "cuenta creada" entre el registro y el login (punto 2 de las mejoras)
const CLAVE_CUENTA_CREADA = "ssm_cuenta_creada";

export interface Usuario {
  run: string;
  nombre: string;
  apellidos: string;
  correo: string;
  fechaNacimiento: string;
  tipoUsuario: string;
  region: string;
  comuna: string;
  direccion: string;
  tratamiento?: Tratamiento;
}

// los 3 roles de la tienda (en Cognito son los grupos Admin, VENDEDOR y CLIENTE)
export type Rol = "Admin" | "Vendedor" | "Cliente";

// lo que guardo de la persona que inició sesión
export interface Sesion {
  nombre: string;
  correo: string;
  rol: Rol;
  tratamiento?: Tratamiento; // cómo la saluda la tienda (Ojou-sama, Goshujin-sama u Okyaku-sama)
  foto?: string; // foto de perfil
  tienda?: string; // jefes/as de tienda: el nombre de SU tienda
}

const leer = <T,>(clave: string, porDefecto: T): T => {
  try {
    const texto = localStorage.getItem(clave);
    return texto ? (JSON.parse(texto) as T) : porDefecto;
  } catch {
    return porDefecto;
  }
};

const guardar = (clave: string, valor: unknown): boolean => {
  try {
    localStorage.setItem(clave, JSON.stringify(valor));
    return true;
  } catch {
    return false;
  }
};

export const leerCarrito = (): ItemCarrito[] => leer<ItemCarrito[]>(CLAVE_CARRITO, []);
export const guardarCarrito = (carrito: ItemCarrito[]): void => {
  guardar(CLAVE_CARRITO, carrito);
};

export const leerSesion = (): Sesion | null => leer<Sesion | null>(CLAVE_SESION, null);
export const guardarSesion = (sesion: Sesion): void => {
  guardar(CLAVE_SESION, sesion);
};
export const borrarSesion = (): void => {
  try {
    localStorage.removeItem(CLAVE_SESION);
  } catch {
    /* si no se puede borrar, no pasa nada grave */
  }
};

export const leerUsuarios = (): Usuario[] => leer<Usuario[]>(CLAVE_USUARIOS, []);

// ---------- Aviso de "cuenta creada" (registro -> login) ----------
// El registro deja acá el correo de la cuenta recién creada y va directo a /login;
// el login LO LEYÓ UNA SOLA VEZ (borrándolo) y muestra el recuadro de confirmación.

// lo que anoto cuando la cuenta quedó correctamente creada/confirmada
export interface CuentaCreada {
  correo: string;
}

export const anotarCuentaCreada = (correo: string): void => {
  const ok = guardar(CLAVE_CUENTA_CREADA, { correo } satisfies CuentaCreada);
  if (!ok) return; // si el navegador bloquea el guardado, el login simplemente no muestra el recuadro
};

// lo lee el login: devuelve el aviso (o null) y SIEMPRE lo borra, así no se repite al recargar
export const leerYBorrarCuentaCreada = (): CuentaCreada | null => {
  const datos = leer<CuentaCreada | null>(CLAVE_CUENTA_CREADA, null);
  try {
    localStorage.removeItem(CLAVE_CUENTA_CREADA);
  } catch {
    /* si no se puede borrar, igual ya lo leímos */
  }
  return datos;
};

// devuelve "" si salió bien, o el mensaje del problema (por ejemplo, correo o RUN repetido)
export const registrarUsuario = (usuario: Usuario): string => {
  const usuarios = leerUsuarios();
  if (usuarios.some((u) => u.correo.toLowerCase() === usuario.correo.toLowerCase())) {
    return "Ese correo ya está registrado. ¡Inicia sesión!";
  }
  if (usuarios.some((u) => u.run === usuario.run)) {
    return "Ese RUN ya está registrado.";
  }
  return guardar(CLAVE_USUARIOS, [...usuarios, usuario])
    ? ""
    : "No se pudo guardar tu cuenta en este navegador.";
};

// ---------- Destino después del login (páginas seguras) ----------
// RutaProtegida anota a qué página quería entrar la persona sin sesión;
// el login la lee UNA vez (y la borra) para devolverla ahí después de entrar.
const CLAVE_DESTINO = "ssm_destino_login";

export const guardarDestinoTrasLogin = (ruta: string): void => {
  guardar(CLAVE_DESTINO, ruta);
};

export const leerYBorrarDestinoTrasLogin = (): string | null => {
  const ruta = leer<string | null>(CLAVE_DESTINO, null);
  try {
    localStorage.removeItem(CLAVE_DESTINO);
  } catch {
    /* si no se puede borrar, igual ya lo leímos */
  }
  // solo acepto rutas internas ("/algo"), nunca direcciones externas
  return ruta && ruta.startsWith("/") && !ruta.startsWith("//") ? ruta : null;
};

// ---------- Pedido de demostración (modo sin backend) ----------
// Sin servidor, "Finalizar compra" deja el pedido acá para que /checkout/demo lo pueda pagar.
const CLAVE_PEDIDO_DEMO = "ssm_pedido_demo";

export interface PedidoDemo {
  id: number;
  fecha: string;
  estado: string;
  total: number;
  metodoPago?: "DEBITO" | "CREDITO" | "TRANSFERENCIA" | null;
  referenciaPago?: string | null;
}

export const guardarPedidoDemo = (pedido: PedidoDemo): void => {
  guardar(CLAVE_PEDIDO_DEMO, pedido);
};
export const leerPedidoDemo = (): PedidoDemo | null => leer<PedidoDemo | null>(CLAVE_PEDIDO_DEMO, null);
