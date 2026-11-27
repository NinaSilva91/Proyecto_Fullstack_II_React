package com.duoc.cursos.pedidos.dto;

import java.time.Instant;
import java.util.List;

/** Un pedido visto por un vendedor: solo las líneas de SUS productos. */
public record VentaResponse(
        Long pedidoId,
        Instant fecha,
        String estado,
        String compradorEmail,
        List<PedidoResponse.Linea> lineas,
        Integer totalVendedor
) {
}
