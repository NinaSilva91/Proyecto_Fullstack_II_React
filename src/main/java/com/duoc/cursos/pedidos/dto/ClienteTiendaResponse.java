package com.duoc.cursos.pedidos.dto;

import java.time.Instant;

/** "Mis clientes" del jefe/a de tienda: quién le compró, cuántas veces y cuánto (solo sus productos). */
public record ClienteTiendaResponse(String usuarioId, String nombre, String email, int pedidos, int pedidosPagados,
                                    int unidades, int totalPagado, Instant ultimaCompra) {
}
