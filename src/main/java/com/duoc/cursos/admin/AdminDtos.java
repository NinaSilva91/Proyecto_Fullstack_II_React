package com.duoc.cursos.admin;

import java.time.Instant;
import java.time.LocalDate;
import java.util.List;
import java.util.Set;

/** Respuestas del panel de la admin. */
public final class AdminDtos {

    private AdminDtos() {
    }

    public record UsuarioFila(String id, String email, String nombre, String apellidos, Set<String> roles,
                              String tipo, String tratamiento, String comuna, Instant fechaRegistro) {
    }

    /** Una tienda = un jefe/a de tienda (rol VENDEDOR). Los productos sin vendedor son de la tienda oficial. */
    public record Tienda(String vendedorId, String nombre, int productos, int unidadesVendidas, int ingresos) {
    }

    public record VisitaDia(LocalDate dia, int cantidad) {
    }

    public record Resumen(
            int clientes, int jefesDeTienda, int admins, int usuariosNuevos7Dias,
            int productos, int productosNuevos7Dias, int unidadesVendidas,
            int pedidos, int pedidosPagados, int ingresos,
            int visitasTotales, int visitasHoy, List<VisitaDia> visitasUltimos7Dias,
            List<Tienda> tiendas) {
    }
}
