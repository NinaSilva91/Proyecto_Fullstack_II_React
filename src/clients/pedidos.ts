// clients/pedidos.ts: manda el carrito al backend para crear el pedido (POST /api/pedidos).
// El backend recalcula el total con sus precios, revisa el stock y descuenta unidades:
// lo que dice la pantalla nunca es la "verdad" final.
import { http } from "./http";
import type { CrearPedidoRequest, ItemPedidoRequest, PedidoResponse } from "./types";

// alias para no cambiar las páginas que ya usaban estos nombres
export type Pedido = PedidoResponse;
export type IntentoPedido = ItemPedidoRequest;

export const crearPedido = (items: ItemPedidoRequest[]): Promise<PedidoResponse> =>
  http.post<PedidoResponse, CrearPedidoRequest>("/pedidos", { items }, {
    codigoError: "PEDIDO_FALLIDO",
    mensajeError: "No se pudo registrar el pedido.",
  });
