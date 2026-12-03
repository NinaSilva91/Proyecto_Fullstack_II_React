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
import com.duoc.cursos.auth.model.Tratamiento;
import com.duoc.cursos.auth.service.Roles;
import com.duoc.cursos.common.exception.BusinessException;
import com.duoc.cursos.common.exception.ResourceNotFoundException;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import software.amazon.awssdk.services.cognitoidentityprovider.CognitoIdentityProviderClient;
import software.amazon.awssdk.services.cognitoidentityprovider.model.AdminAddUserToGroupRequest;
import software.amazon.awssdk.services.cognitoidentityprovider.model.AdminCreateUserRequest;
import software.amazon.awssdk.services.cognitoidentityprovider.model.AdminCreateUserResponse;
import software.amazon.awssdk.services.cognitoidentityprovider.model.AdminDeleteUserRequest;
import software.amazon.awssdk.services.cognitoidentityprovider.model.AdminRemoveUserFromGroupRequest;
import software.amazon.awssdk.services.cognitoidentityprovider.model.AdminUpdateUserAttributesRequest;
import software.amazon.awssdk.services.cognitoidentityprovider.model.AttributeType;
import software.amazon.awssdk.services.cognitoidentityprovider.model.CognitoIdentityProviderException;
import software.amazon.awssdk.services.cognitoidentityprovider.model.DeliveryMediumType;
import software.amazon.awssdk.services.cognitoidentityprovider.model.UserNotFoundException;
import software.amazon.awssdk.services.cognitoidentityprovider.model.UsernameExistsException;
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
@Slf4j
@Service
@RequiredArgsConstructor
public class AdminService {

    static final String TIENDA_OFICIAL = "Secret Sweet Maid (tienda oficial)";

    private final UsuarioRepository usuarioRepository;
    private final ProductoRepository productoRepository;
    private final PedidoRepository pedidoRepository;
    private final VisitaRepository visitaRepository;
    private final CognitoIdentityProviderClient cognito;

    @Value("${aws.cognito.user-pool-id}")
    private String userPoolId;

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
                .map(AdminService::fila)
                .toList();
    }

    static AdminDtos.UsuarioFila fila(Usuario u) {
        return new AdminDtos.UsuarioFila(u.getId(), u.getEmail(), u.getNombre(), u.getApellidos(), u.getRoles(),
                tipo(u.getRoles()), u.getTratamiento(), u.getComuna(), u.getNombreTienda(), u.getFechaRegistro());
    }

    // ================= gestión de cuentas (solo clientes y jefes/as de tienda) =================

    /** Solo se administran CLIENTE y VENDEDOR; las cuentas admin se manejan en Cognito. */
    static String tipoPermitido(String tipo) {
        String t = tipo == null ? "" : tipo.trim().toUpperCase();
        if (!Roles.CLIENTE.equals(t) && !Roles.VENDEDOR.equals(t)) {
            throw new BusinessException("TIPO_INVALIDO", "El tipo debe ser CLIENTE o VENDEDOR (jefe/a de tienda).");
        }
        return t;
    }

    private static AttributeType atributo(String nombre, String valor) {
        return AttributeType.builder().name(nombre).value(valor).build();
    }

    private static BusinessException errorCognito(CognitoIdentityProviderException e) {
        String detalle = e.awsErrorDetails() != null ? e.awsErrorDetails().errorMessage() : e.getMessage();
        return new BusinessException("COGNITO", "Cognito no aceptó el cambio: " + detalle);
    }

    /**
     * La admin crea una cuenta: Cognito le envía al correo una CONTRASEÑA TEMPORAL;
     * al entrar por primera vez la página le pide crear su propia contraseña.
     */
    @Transactional
    public AdminDtos.UsuarioFila crear(AdminDtos.CrearUsuario req) {
        String tipo = tipoPermitido(req.tipo());
        String email = req.email().trim().toLowerCase();
        if (usuarioRepository.existsByEmail(email)) {
            throw new BusinessException("EMAIL_DUPLICADO", "Ya existe una cuenta con ese correo.");
        }
        Set<String> roles = new java.util.HashSet<>(Set.of(tipo));
        String tienda = Roles.validarTienda(roles, req.nombreTienda(), usuarioRepository, null);
        String sub;
        try {
            AdminCreateUserResponse r = cognito.adminCreateUser(AdminCreateUserRequest.builder()
                    .userPoolId(userPoolId)
                    .username(email)
                    .userAttributes(atributo("email", email), atributo("email_verified", "true"),
                            atributo("name", req.nombre().trim()))
                    .desiredDeliveryMediums(DeliveryMediumType.EMAIL)
                    .build());
            sub = r.user().attributes().stream().filter(a -> "sub".equals(a.name()))
                    .map(AttributeType::value).findFirst().orElse(r.user().username());
            cognito.adminAddUserToGroup(AdminAddUserToGroupRequest.builder()
                    .userPoolId(userPoolId).username(email).groupName(tipo).build());
        } catch (UsernameExistsException e) {
            throw new BusinessException("EMAIL_DUPLICADO", "Ese correo ya tiene cuenta en Cognito.");
        } catch (CognitoIdentityProviderException e) {
            throw errorCognito(e);
        }
        Usuario u = new Usuario();
        u.setId(sub);
        u.setEmail(email);
        u.setNombre(req.nombre().trim());
        u.setApellidos(vacioANull(req.apellidos()));
        u.setRoles(roles);
        u.setTipoUsuario(Roles.VENDEDOR.equals(tipo) ? "vendedor" : "cliente");
        u.setTratamiento(Tratamiento.normalizar(req.tratamiento()));
        u.setComuna(vacioANull(req.comuna()));
        u.setNombreTienda(tienda);
        return fila(usuarioRepository.save(u));
    }

    @Transactional
    public AdminDtos.UsuarioFila editar(String id, AdminDtos.EditarUsuario req) {
        Usuario u = usuarioRepository.findById(id).orElseThrow(() -> new ResourceNotFoundException("Usuario", "id", id));
        String actual = tipo(u.getRoles());
        if ("ADMIN".equals(actual)) {
            throw new BusinessException("PROHIBIDO", "Las cuentas admin se administran directamente en Cognito.");
        }
        String nuevo = tipoPermitido(req.tipo());
        Set<String> roles = new java.util.HashSet<>(Set.of(nuevo));
        String tienda = Roles.validarTienda(roles, req.nombreTienda(), usuarioRepository, id);
        try {
            if (!actual.equals(nuevo)) {
                try {
                    cognito.adminRemoveUserFromGroup(AdminRemoveUserFromGroupRequest.builder()
                            .userPoolId(userPoolId).username(u.getEmail()).groupName(actual).build());
                } catch (CognitoIdentityProviderException e) {
                    log.warn("No se pudo quitar el grupo {} a {}: {}", actual, u.getEmail(), e.getMessage());
                }
                cognito.adminAddUserToGroup(AdminAddUserToGroupRequest.builder()
                        .userPoolId(userPoolId).username(u.getEmail()).groupName(nuevo).build());
            }
            cognito.adminUpdateUserAttributes(AdminUpdateUserAttributesRequest.builder()
                    .userPoolId(userPoolId).username(u.getEmail())
                    .userAttributes(atributo("name", req.nombre().trim())).build());
        } catch (UserNotFoundException e) {
            log.warn("La cuenta {} no existe en Cognito; solo se actualiza la base.", u.getEmail());
        } catch (CognitoIdentityProviderException e) {
            throw errorCognito(e);
        }
        u.setNombre(req.nombre().trim());
        u.setApellidos(vacioANull(req.apellidos()));
        u.setRoles(roles);
        u.setTipoUsuario(Roles.VENDEDOR.equals(nuevo) ? "vendedor" : "cliente");
        u.setTratamiento(Tratamiento.normalizar(req.tratamiento()));
        u.setComuna(vacioANull(req.comuna()));
        u.setNombreTienda(tienda);
        // si cambió el nombre de la tienda, sus productos lo muestran al tiro
        if (tienda != null) {
            List<Producto> suyos = productoRepository.findByVendedorIdOrderByNombre(id);
            suyos.forEach(p -> p.setVendedorNombre(tienda));
            productoRepository.saveAll(suyos);
        }
        return fila(usuarioRepository.save(u));
    }

    /** Elimina la cuenta en Cognito y en la base. Si era jefe/a de tienda, su tienda cierra (se borran sus productos). */
    @Transactional
    public void eliminar(String id, String idAdmin) {
        if (id.equals(idAdmin)) {
            throw new BusinessException("PROHIBIDO", "No puedes eliminar tu propia cuenta.");
        }
        Usuario u = usuarioRepository.findById(id).orElseThrow(() -> new ResourceNotFoundException("Usuario", "id", id));
        if ("ADMIN".equals(tipo(u.getRoles()))) {
            throw new BusinessException("PROHIBIDO", "Las cuentas admin se administran directamente en Cognito.");
        }
        try {
            cognito.adminDeleteUser(AdminDeleteUserRequest.builder().userPoolId(userPoolId).username(u.getEmail()).build());
        } catch (UserNotFoundException e) {
            log.warn("La cuenta {} ya no existía en Cognito.", u.getEmail());
        } catch (CognitoIdentityProviderException e) {
            throw errorCognito(e);
        }
        productoRepository.deleteAll(productoRepository.findByVendedorIdOrderByNombre(id));
        usuarioRepository.delete(u);
    }

    private static String vacioANull(String v) {
        return v == null || v.isBlank() ? null : v.trim();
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
                // el nombre oficial de la tienda manda sobre el que quedó guardado en los productos
                nombreTienda.put(u.getId(), u.getNombreTienda() != null ? u.getNombreTienda() : u.getNombre());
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
