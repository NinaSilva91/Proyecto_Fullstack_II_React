// clients/types.ts: TODOS los contratos (Request / Response) que la tienda intercambia con el backend fs2-api.
// Tenerlos en un solo archivo deja claro qué manda y qué recibe cada endpoint.
// Convención: XxxRequest = cuerpo que ENVÍO; XxxResponse = lo que viene dentro de "data".

// ---------- envoltorio común del backend ----------
// el backend siempre responde { success, data, message } (o { success:false, error, message })
export interface ApiResponse<T> {
  success: boolean;
  data: T;
  message?: string;
  mensaje?: string;
  error?: string; // código del error (ej: USER_NOT_CONFIRMED)
}

// ---------- autenticación (POST /auth/...) ----------
export interface LoginRequest {
  email: string;
  password: string;
}

export interface LoginResponse {
  accessToken?: string;
  idToken?: string;
  refreshToken?: string;
  expiresIn?: number;
  challengeName?: string; // NEW_PASSWORD_REQUIRED cuando la cuenta usa clave temporal
  session?: string; // lo que hay que devolver para completar el desafío
}

export interface RegistroRequest extends LoginRequest {
  nombre: string;
  roles: string[];
  run?: string;
  apellidos?: string;
  fechaNacimiento?: string;
  tipoUsuario?: string;
  region?: string;
  comuna?: string;
  direccion?: string;
  tratamiento?: string; // OJOU, GOSHUJIN u OKYAKU
  nombreTienda?: string; // obligatorio para jefes/as de tienda (único)
}

export interface UsuarioResponse {
  id: string;
  email: string;
  nombre: string;
  roles: string[];
  requiereVerificacion?: boolean; // true cuando Cognito pide verificar el email
}

export interface NuevaContrasenaRequest {
  email: string;
  session?: string;
  nuevaContrasena: string;
}

export interface ConfirmarRegistroRequest {
  email: string;
  codigo: string;
}

export interface CorreoRequest {
  email: string;
}

export interface ConfirmarRecuperacionRequest {
  email: string;
  codigo: string;
  nuevaContrasena: string;
}

// ---------- mi cuenta (/usuarios/...) ----------
export interface PerfilResponse {
  id: string;
  email: string;
  nombre: string;
  roles: string[];
  run?: string | null;
  apellidos?: string | null;
  fechaNacimiento?: string | null;
  tipoUsuario?: string | null;
  region?: string | null;
  comuna?: string | null;
  direccion?: string | null;
  tratamiento?: string | null;
  fotoPerfil?: string | null;
  nombreTienda?: string | null;
}

// PATCH /usuarios/perfil (los dos son opcionales; fotoPerfil "" quita la foto)
export interface ActualizarPerfilRequest {
  tratamiento?: string;
  fotoPerfil?: string;
}

export interface ActualizarDireccionRequest {
  direccion: string;
  region?: string;
  comuna?: string;
}

export interface CambiarContrasenaRequest {
  contrasenaActual: string;
  nuevaContrasena: string;
}

export interface SolicitarCambioCorreoRequest {
  nuevoCorreo: string;
  contrasenaActual: string;
}

export interface ConfirmarCambioCorreoRequest {
  nuevoCorreo: string;
  codigo: string;
}

// ---------- productos (/productos) ----------
export interface ProductoResponse {
  codigo: string;
  nombre: string;
  descripcion: string;
  precio: number;
  stock: number;
  stockCritico?: number;
  categoria: string;
  tipo: string;
  imagen: string;
  destacado?: boolean;
  vendedorId?: string | null; // null = producto de la tienda
  vendedorNombre?: string | null;
}

// cuerpo del POST/PUT del mantenedor de productos
export interface ProductoRequest {
  codigo: string;
  nombre: string;
  descripcion: string;
  precio: number;
  stock: number;
  stockCritico?: number | null;
  categoria: string;
  tipo: string;
  imagen: string;
  destacado: boolean;
}

// ---------- pedidos (/pedidos) ----------
export interface ItemPedidoRequest {
  codigo: string;
  cantidad: number;
}

export interface CrearPedidoRequest {
  items: ItemPedidoRequest[];
}

export type EstadoPedido = "CREADO" | "PAGADO" | string;

export interface PedidoResponse {
  id: number;
  fecha: string;
  estado: EstadoPedido;
  total: number;
  metodoPago?: MetodoPago | null;
  referenciaPago?: string | null; // ej: "Débito **** 4242" (nunca el número completo)
  fechaPago?: string | null;
}

// ---------- pago SIMULADO (POST /pedidos/{id}/pagar) ----------
export type MetodoPago = "DEBITO" | "CREDITO" | "TRANSFERENCIA";

export interface PagoRequest {
  metodo: MetodoPago;
  numeroTarjeta?: string;
  titular?: string;
  vencimiento?: string; // "MM/AA"
  cvv?: string;
}

// ---------- ventas del vendedor (GET /pedidos/ventas) ----------
export interface VentaResponse {
  pedidoId: number;
  fecha: string;
  estado: EstadoPedido;
  compradorEmail: string | null;
  lineas: LineaPedidoResponse[];
  totalVendedor: number;
}

// ---------- fotos (POST /imagenes, multipart) ----------
export interface ImagenSubidaResponse {
  ruta: string; // ej: "/api/imagenes/productos/abc.jpg"
}

export interface LineaPedidoResponse {
  codigoProducto: string;
  nombre: string;
  precioUnitario: number;
  cantidad: number;
}

export interface PedidoDetalleResponse extends PedidoResponse {
  lineas: LineaPedidoResponse[];
}

// ---------- contacto (/contacto) ----------
export interface ContactoRequest {
  nombre: string;
  email: string;
  comentario: string;
}

export type EstadoMensaje = "NUEVO" | "LEIDO";

export interface MensajeContactoResponse {
  id: number;
  nombre: string;
  email: string;
  comentario: string;
  estado: EstadoMensaje | string;
  fecha: string; // ISO (ej: 2026-11-03T14:22:05Z)
  respuesta?: string | null;
  fechaRespuesta?: string | null;
}

export interface EstadoMensajeRequest {
  estado: EstadoMensaje;
}

export interface RespuestaMensajeRequest {
  respuesta: string;
}

// ---------- panel de la admin (GET /admin/resumen y /admin/usuarios) ----------
export type TipoUsuario = "CLIENTE" | "VENDEDOR" | "ADMIN";

export interface UsuarioAdminResponse {
  id: string;
  email: string;
  nombre: string;
  apellidos?: string | null;
  roles: string[];
  tipo: TipoUsuario;
  tratamiento?: string | null;
  comuna?: string | null;
  nombreTienda?: string | null; // solo jefes/as de tienda
  fechaRegistro?: string | null; // null en cuentas creadas antes de guardar la fecha
}

// POST /admin/usuarios y PUT /admin/usuarios/{id} (solo clientes y jefes/as de tienda)
export interface UsuarioAdminRequest {
  nombre: string;
  apellidos?: string;
  tipo: "CLIENTE" | "VENDEDOR";
  nombreTienda?: string;
  tratamiento?: string;
  comuna?: string;
}

export interface CrearUsuarioAdminRequest extends UsuarioAdminRequest {
  email: string;
}

// GET /pedidos/clientes: "Mis clientes" del jefe/a de tienda
export interface ClienteTiendaResponse {
  usuarioId: string;
  nombre: string;
  email: string | null;
  pedidos: number;
  pedidosPagados: number;
  unidades: number;
  totalPagado: number;
  ultimaCompra: string;
}

export interface TiendaResumen {
  vendedorId: string | null; // null = tienda oficial
  nombre: string;
  productos: number;
  unidadesVendidas: number;
  ingresos: number;
}

export interface ResumenAdminResponse {
  clientes: number;
  jefesDeTienda: number;
  admins: number;
  usuariosNuevos7Dias: number;
  productos: number;
  productosNuevos7Dias: number;
  unidadesVendidas: number;
  pedidos: number;
  pedidosPagados: number;
  ingresos: number;
  visitasTotales: number;
  visitasHoy: number;
  visitasUltimos7Dias: { dia: string; cantidad: number }[];
  tiendas: TiendaResumen[];
}
