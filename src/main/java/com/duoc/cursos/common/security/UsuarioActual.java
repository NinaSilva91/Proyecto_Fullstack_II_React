package com.duoc.cursos.common.security;

import com.duoc.cursos.auth.model.Usuario;
import com.duoc.cursos.auth.repository.UsuarioRepository;
import com.duoc.cursos.common.exception.BusinessException;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.stereotype.Component;

import java.util.HashSet;
import java.util.List;
import java.util.Locale;
import java.util.Set;

/**
 * Quién está haciendo la petición y qué roles tiene.
 * Los roles salen de dos lugares y se juntan:
 *  - el claim "cognito:groups" del token de Cognito (Admin, CLIENTE, VENDEDOR)
 *  - la tabla usuario_roles de la base (por si el grupo no se pudo asignar en Cognito)
 * Siempre se comparan en MAYÚSCULAS ("Admin" y "ADMIN" son lo mismo).
 */
@Component
public class UsuarioActual {

    public static final String ADMIN = "ADMIN";
    public static final String VENDEDOR = "VENDEDOR";
    public static final String CLIENTE = "CLIENTE";

    private final UsuarioRepository usuarioRepository;

    public UsuarioActual(UsuarioRepository usuarioRepository) {
        this.usuarioRepository = usuarioRepository;
    }

    public record Datos(String id, String email, String nombre, Set<String> roles, String tienda) {
        public boolean esAdmin() {
            return roles.contains(ADMIN);
        }

        public boolean esVendedor() {
            return roles.contains(VENDEDOR);
        }


    }

    public Datos de(Jwt jwt) {
        if (jwt == null) {
            throw new BusinessException("NO_AUTENTICADO", "Debes iniciar sesión.");
        }
        Set<String> roles = new HashSet<>();
        List<String> grupos = jwt.getClaimAsStringList("cognito:groups");
        if (grupos != null) {
            grupos.forEach(g -> roles.add(g.toUpperCase(Locale.ROOT)));
        }
        Usuario usuario = usuarioRepository.findById(jwt.getSubject()).orElse(null);
        if (usuario != null) {
            // Cognito manda: si el token trae grupos y la base guarda otros (por ejemplo, la admin
            // cambió el rol en Cognito), la base se actualiza para que las listas muestren el tipo correcto
            if (!roles.isEmpty() && !roles.equals(mayusculas(usuario.getRoles()))) {
                usuario.setRoles(new HashSet<>(roles));
                usuarioRepository.save(usuario);
            } else if (roles.isEmpty()) {
                roles.addAll(mayusculas(usuario.getRoles()));
            }
        }
        String email = usuario != null ? usuario.getEmail() : jwt.getClaimAsString("email");
        String nombre = usuario != null ? usuario.getNombre() : null;
        String tienda = usuario != null ? usuario.getNombreTienda() : null;
        return new Datos(jwt.getSubject(), email, nombre, roles, tienda);
    }

    private static Set<String> mayusculas(Set<String> valores) {
        Set<String> r = new HashSet<>();
        if (valores != null) valores.forEach(v -> r.add(v.toUpperCase(Locale.ROOT)));
        return r;
    }

    /** Lanza 403 si la persona no es Admin. */
    public Datos exigirAdmin(Jwt jwt) {
        Datos datos = de(jwt);
        if (!datos.esAdmin()) {
            throw new BusinessException("PROHIBIDO", "Solo la administración de la plataforma puede ver esto.");
        }
        return datos;
    }

    /** Lanza 403 si la persona no es Admin ni Vendedor. */
    public Datos exigirAdminOVendedor(Jwt jwt) {
        Datos datos = de(jwt);
        if (!datos.esAdmin() && !datos.esVendedor()) {
            throw new BusinessException("PROHIBIDO", "Solo un vendedor o la administradora pueden hacer esto.");
        }
        return datos;
    }
}
