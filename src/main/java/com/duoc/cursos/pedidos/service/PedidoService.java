package com.duoc.cursos.pedidos.service;

import com.duoc.cursos.common.exception.BusinessException;
import com.duoc.cursos.common.exception.ResourceNotFoundException;
import com.duoc.cursos.pedidos.dto.PagoRequest;
import com.duoc.cursos.pedidos.dto.PedidoRequest;
import com.duoc.cursos.pedidos.dto.PedidoResponse;
import com.duoc.cursos.pedidos.dto.VentaResponse;
import com.duoc.cursos.pedidos.model.ItemPedido;
import com.duoc.cursos.pedidos.model.Pedido;
import com.duoc.cursos.pedidos.repository.PedidoRepository;
import com.duoc.cursos.productos.model.Producto;
import com.duoc.cursos.productos.repository.ProductoRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.time.YearMonth;
import java.util.LinkedHashMap;
import java.util.List;

@Service
@RequiredArgsConstructor
public class PedidoService {

    private final PedidoRepository pedidoRepository;
    private final ProductoRepository productoRepository;
    private final com.duoc.cursos.auth.repository.UsuarioRepository usuarioRepository;

    /**
     * Crea el pedido del carrito: valida stock, descuenta unidades y calcula el
     * total con los precios guardados en la base (nunca los que manda el cliente).
     */
    @Transactional
    public PedidoResponse crear(String usuarioId, String usuarioEmail, PedidoRequest request) {
        // junto cantidades por producto (por si el mismo código viene repetido)
        var cantidades = new LinkedHashMap<String, Integer>();
        for (var item : request.items()) {
            if (item.cantidad() == null || item.cantidad() <= 0) {
                throw new BusinessException("CANTIDAD_INVALIDA", "Cantidad inválida para el producto: " + item.codigo());
            }
            cantidades.merge(item.codigo(), item.cantidad(), Integer::sum);
        }

        Pedido pedido = new Pedido();
        pedido.setUsuarioId(usuarioId);
        pedido.setUsuarioEmail(usuarioEmail);
        int total = 0;

        for (var entrada : cantidades.entrySet()) {
            String codigo = entrada.getKey();
            int cantidad = entrada.getValue();

            Producto producto = productoRepository.findByCodigo(codigo)
                    .orElseThrow(() -> new ResourceNotFoundException("Producto", "codigo", codigo));

            if (producto.getStock() < cantidad) {
                throw new BusinessException("STOCK_INSUFICIENTE",
                        "No hay stock suficiente de " + producto.getNombre() + " (disponible: " + producto.getStock() + ")");
            }
            producto.setStock(producto.getStock() - cantidad);

            ItemPedido linea = new ItemPedido();
            linea.setPedido(pedido);
            linea.setCodigoProducto(producto.getCodigo());
            linea.setNombre(producto.getNombre());
            linea.setPrecioUnitario(producto.getPrecio());
            linea.setCantidad(cantidad);
            linea.setVendedorId(producto.getVendedorId());
            pedido.getLineas().add(linea);
            total += producto.getPrecio() * cantidad;
        }

        pedido.setTotal(total);
        return aResponse(pedidoRepository.save(pedido));
    }

    @Transactional(readOnly = true)
    public List<PedidoResponse> listarDelUsuario(String usuarioId) {
        return pedidoRepository.findByUsuarioIdOrderByFechaDesc(usuarioId).stream()
                .map(PedidoService::aResponse)
                .toList();
    }

    /**
     * Pago SIMULADO: no se cobra dinero real. Para tarjeta se valida el número con el
     * algoritmo de Luhn y que no esté vencida; se guardan solo los últimos 4 dígitos.
     * Tarjetas que terminan en 0000 se rechazan a propósito (para mostrar un pago fallido).
     */
    @Transactional
    public PedidoResponse pagar(Long pedidoId, String usuarioId, PagoRequest pago) {
        Pedido pedido = pedidoRepository.findById(pedidoId)
                .orElseThrow(() -> new ResourceNotFoundException("Pedido", "id", String.valueOf(pedidoId)));
        if (!pedido.getUsuarioId().equals(usuarioId)) {
            throw new BusinessException("PROHIBIDO", "Ese pedido no es tuyo.");
        }
        if (Pedido.ESTADO_PAGADO.equals(pedido.getEstado())) {
            throw new BusinessException("YA_PAGADO", "Este pedido ya estaba pagado.");
        }
        String referencia;
        if ("TRANSFERENCIA".equals(pago.metodo())) {
            referencia = "Transferencia TR-" + pedido.getId();
        } else {
            String numero = pago.numeroTarjeta() == null ? "" : pago.numeroTarjeta().replaceAll("\\s|-", "");
            if (!numero.matches("\\d{13,19}") || !luhnValido(numero)) {
                throw new BusinessException("TARJETA_INVALIDA", "El número de tarjeta no es válido.");
            }
            if (pago.titular() == null || pago.titular().isBlank()) {
                throw new BusinessException("TITULAR_REQUERIDO", "Escribe el nombre del titular.");
            }
            if (pago.cvv() == null || !pago.cvv().matches("\\d{3,4}")) {
                throw new BusinessException("CVV_INVALIDO", "El CVV debe tener 3 o 4 números.");
            }
            if (!vigente(pago.vencimiento())) {
                throw new BusinessException("TARJETA_VENCIDA", "La tarjeta está vencida o la fecha no es válida (MM/AA).");
            }
            if (numero.endsWith("0000")) {
                throw new BusinessException("PAGO_RECHAZADO", "El banco rechazó el pago (tarjeta de prueba de rechazo).");
            }
            String tipo = "DEBITO".equals(pago.metodo()) ? "Débito" : "Crédito";
            referencia = tipo + " **** " + numero.substring(numero.length() - 4);
        }
        pedido.setEstado(Pedido.ESTADO_PAGADO);
        pedido.setMetodoPago(pago.metodo());
        pedido.setReferenciaPago(referencia);
        pedido.setFechaPago(Instant.now());
        return aResponse(pedidoRepository.save(pedido));
    }

    /** "Mis ventas" del vendedor: pedidos con sus productos (solo sus líneas). La admin ve todo. */
    @Transactional(readOnly = true)
    public List<VentaResponse> ventas(String vendedorId, boolean esAdmin) {
        List<Pedido> pedidos = esAdmin
                ? pedidoRepository.findAllByOrderByFechaDesc()
                : pedidoRepository.findDistinctByLineasVendedorIdOrderByFechaDesc(vendedorId);
        return pedidos.stream().map(p -> {
            var lineas = p.getLineas().stream()
                    .filter(l -> esAdmin || vendedorId.equals(l.getVendedorId()))
                    .map(l -> new PedidoResponse.Linea(l.getCodigoProducto(), l.getNombre(),
                            l.getPrecioUnitario(), l.getCantidad()))
                    .toList();
            int total = lineas.stream().mapToInt(l -> l.precioUnitario() * l.cantidad()).sum();
            return new VentaResponse(p.getId(), p.getFecha(), p.getEstado(), p.getUsuarioEmail(), lineas, total);
        }).toList();
    }

    /** Clientes que compraron productos de la tienda (o de todas, si es la admin). */
    @Transactional(readOnly = true)
    public List<com.duoc.cursos.pedidos.dto.ClienteTiendaResponse> clientes(String vendedorId, boolean esAdmin) {
        List<Pedido> pedidos = esAdmin
                ? pedidoRepository.findAllByOrderByFechaDesc()
                : pedidoRepository.findDistinctByLineasVendedorIdOrderByFechaDesc(vendedorId);
        // usuarioId -> [pedidos, pagados, unidades, total]; y la fecha más reciente
        java.util.Map<String, int[]> numeros = new LinkedHashMap<>();
        java.util.Map<String, Instant> ultima = new java.util.HashMap<>();
        java.util.Map<String, String> correo = new java.util.HashMap<>();
        for (Pedido p : pedidos) {
            int[] n = numeros.computeIfAbsent(p.getUsuarioId(), k -> new int[4]);
            boolean pagado = Pedido.ESTADO_PAGADO.equals(p.getEstado());
            n[0]++;
            if (pagado) n[1]++;
            for (ItemPedido l : p.getLineas()) {
                if (!esAdmin && !vendedorId.equals(l.getVendedorId())) continue;
                n[2] += l.getCantidad();
                if (pagado) n[3] += l.getPrecioUnitario() * l.getCantidad();
            }
            ultima.merge(p.getUsuarioId(), p.getFecha(), (a, b) -> a.isAfter(b) ? a : b);
            correo.putIfAbsent(p.getUsuarioId(), p.getUsuarioEmail());
        }
        List<com.duoc.cursos.pedidos.dto.ClienteTiendaResponse> lista = new java.util.ArrayList<>();
        numeros.forEach((id, n) -> {
            var u = usuarioRepository.findById(id).orElse(null);
            String nombre = u == null ? "(cuenta eliminada)"
                    : (u.getNombre() + (u.getApellidos() != null ? " " + u.getApellidos() : ""));
            lista.add(new com.duoc.cursos.pedidos.dto.ClienteTiendaResponse(id, nombre,
                    u != null ? u.getEmail() : correo.get(id), n[0], n[1], n[2], n[3], ultima.get(id)));
        });
        lista.sort(java.util.Comparator.comparingInt(com.duoc.cursos.pedidos.dto.ClienteTiendaResponse::totalPagado).reversed());
        return lista;
    }

    static boolean luhnValido(String numero) {
        int suma = 0;
        boolean doblar = false;
        for (int i = numero.length() - 1; i >= 0; i--) {
            int d = numero.charAt(i) - '0';
            if (doblar) {
                d *= 2;
                if (d > 9) d -= 9;
            }
            suma += d;
            doblar = !doblar;
        }
        return suma % 10 == 0;
    }

    static boolean vigente(String vencimiento) {
        if (vencimiento == null || !vencimiento.matches("(0[1-9]|1[0-2])/\\d{2}")) {
            return false;
        }
        int mes = Integer.parseInt(vencimiento.substring(0, 2));
        int anio = 2000 + Integer.parseInt(vencimiento.substring(3));
        return !YearMonth.of(anio, mes).isBefore(YearMonth.now());
    }

    private static PedidoResponse aResponse(Pedido pedido) {
        return new PedidoResponse(
                pedido.getId(),
                pedido.getFecha(),
                pedido.getEstado(),
                pedido.getTotal(),
                pedido.getLineas().stream()
                        .map(l -> new PedidoResponse.Linea(l.getCodigoProducto(), l.getNombre(),
                                l.getPrecioUnitario(), l.getCantidad()))
                        .toList(),
                pedido.getMetodoPago(),
                pedido.getReferenciaPago(),
                pedido.getFechaPago()
        );
    }
}
