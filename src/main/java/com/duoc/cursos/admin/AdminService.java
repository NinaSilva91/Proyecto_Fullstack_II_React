package com.duoc.cursos.admin;

import com.duoc.cursos.auth.model.Usuario;
import com.duoc.cursos.auth.repository.UsuarioRepository;
import com.duoc.cursos.pedidos.model.Pedido;
import com.duoc.cursos.pedidos.repository.PedidoRepository;
import com.duoc.cursos.productos.model.Producto;
import com.duoc.cursos.productos.repository.ProductoRepository;
import com.duoc.cursos.visitas.Visita;
import com.duoc.cursos.visitas.VisitaController;
import com.duoc.cursos.visitas.VisitaRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Duration;
import java.time.Instant;
import java.time.LocalDate;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.HashMap;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.Set;

/** Calcula los números del panel de la admin con lo que ya está en la base de datos. */
@Service
@RequiredArgsConstructor
public class AdminService {

    static final String TIENDA_OFICIAL = "Secret Sweet Maid (tienda oficial)";

    private final UsuarioRepository usuarioRepository;
    private final ProductoRepository productoRepository;
    private final PedidoRepository pedidoRepository;
    private final VisitaRepository visitaRepository;

    /** Tipo principal de un usuario: ADMIN gana a VENDEDOR, que gana a CLIENTE. */
    static String tipo(Set<String> roles) {
        Set<String> r = new java.util.HashSet<>();
        if (roles != null) roles.forEach(x -> r.add(x.toUpperCase()));
        if (r.contains("ADMIN")) return "ADMIN";
        if (r.contains("VENDEDOR")) return "VENDEDOR";
        return "CLIENTE";
    }

    @Transactional(readOnly = true)
    public List<AdminDtos.UsuarioFila> usuarios() {
        return usuarioRepository.findAll().stream()
                .sorted(Comparator.comparing(Usuario::getFechaRegistro, Comparator.nullsLast(Comparator.<Instant>reverseOrder()))
                        .thenComparing(Usuario::getEmail))
                .map(u -> new AdminDtos.UsuarioFila(u.getId(), u.getEmail(), u.getNombre(), u.getApellidos(),
                        u.getRoles(), tipo(u.getRoles()), u.getTratamiento(), u.getComuna(), u.getFechaRegistro()))
                .toList();
    }

    @Transactional(readOnly = true)
    public AdminDtos.Resumen resumen() {
        Instant hace7 = Instant.now().minus(Duration.ofDays(7));

        // ---- usuarios ----
        List<Usuario> usuarios = usuarioRepository.findAll();
        int clientes = 0, jefes = 0, admins = 0, nuevos = 0;
        Map<String, String> nombrePorId = new HashMap<>();
        for (Usuario u : usuarios) {
            switch (tipo(u.getRoles())) {
                case "ADMIN" -> admins++;
                case "VENDEDOR" -> jefes++;
                default -> clientes++;
            }
            if (u.getFechaRegistro() != null && u.getFechaRegistro().isAfter(hace7)) nuevos++;
            nombrePorId.put(u.getId(), u.getNombre());
        }

        // ---- productos y tiendas ----
        List<Producto> productos = productoRepository.findAll();
        Map<String, int[]> porTienda = new LinkedHashMap<>(); // clave vendedorId ("" = oficial) → [productos, unidades, ingresos]
        Map<String, String> nombreTienda = new HashMap<>();
        int productosNuevos = 0;
        for (Producto p : productos) {
            String clave = p.getVendedorId() == null ? "" : p.getVendedorId();
            porTienda.computeIfAbsent(clave, k -> new int[3])[0]++;
            nombreTienda.putIfAbsent(clave, p.getVendedorId() == null ? TIENDA_OFICIAL
                    : (p.getVendedorNombre() != null ? p.getVendedorNombre() : nombrePorId.get(p.getVendedorId())));
            if (p.getFechaCreacion() != null && p.getFechaCreacion().isAfter(hace7)) productosNuevos++;
        }
        // los jefes de tienda sin productos igual aparecen como tienda
        for (Usuario u : usuarios) {
            if ("VENDEDOR".equals(tipo(u.getRoles()))) {
                porTienda.computeIfAbsent(u.getId(), k -> new int[3]);
                nombreTienda.putIfAbsent(u.getId(), u.getNombre());
            }
        }

        // ---- pedidos (solo los pagados cuentan como venta) ----
        List<Pedido> pedidos = pedidoRepository.findAllByOrderByFechaDesc();
        int pagados = 0, ingresos = 0, unidades = 0;
        for (Pedido pedido : pedidos) {
            if (!Pedido.ESTADO_PAGADO.equals(pedido.getEstado())) continue;
            pagados++;
            for (var l : pedido.getLineas()) {
                int monto = l.getPrecioUnitario() * l.getCantidad();
                ingresos += monto;
                unidades += l.getCantidad();
                String clave = l.getVendedorId() == null ? "" : l.getVendedorId();
                int[] t = porTienda.computeIfAbsent(clave, k -> new int[3]);
                nombreTienda.putIfAbsent(clave, clave.isEmpty() ? TIENDA_OFICIAL : nombrePorId.getOrDefault(clave, "Tienda"));
                t[1] += l.getCantidad();
                t[2] += monto;
            }
        }
        List<AdminDtos.Tienda> tiendas = new ArrayList<>();
        porTienda.forEach((clave, v) -> tiendas.add(new AdminDtos.Tienda(clave.isEmpty() ? null : clave,
                nombreTienda.getOrDefault(clave, "Tienda"), v[0], v[1], v[2])));
        tiendas.sort(Comparator.comparingInt(AdminDtos.Tienda::ingresos).reversed()
                .thenComparing(AdminDtos.Tienda::nombre, Comparator.nullsLast(Comparator.<String>naturalOrder())));

        // ---- visitas ----
        LocalDate hoy = LocalDate.now(VisitaController.CHILE);
        List<Visita> todas = visitaRepository.findAll();
        int totales = todas.stream().mapToInt(Visita::getCantidad).sum();
        Map<LocalDate, Integer> porDia = new HashMap<>();
        todas.forEach(v -> porDia.put(v.getDia(), v.getCantidad()));
        List<AdminDtos.VisitaDia> ultimos7 = new ArrayList<>();
        for (int i = 6; i >= 0; i--) {
            LocalDate d = hoy.minusDays(i);
            ultimos7.add(new AdminDtos.VisitaDia(d, porDia.getOrDefault(d, 0)));
        }

        return new AdminDtos.Resumen(clientes, jefes, admins, nuevos,
                productos.size(), productosNuevos, unidades,
                pedidos.size(), pagados, ingresos,
                totales, porDia.getOrDefault(hoy, 0), ultimos7, tiendas);
    }
}
