package com.duoc.cursos.auth.service;

import com.duoc.cursos.auth.repository.UsuarioRepository;
import com.duoc.cursos.common.exception.BusinessException;

import java.util.HashSet;
import java.util.Locale;
import java.util.Set;

/** Reglas de roles y tiendas que comparten el registro y el panel de la admin. */
public final class Roles {

    public static final String CLIENTE = "CLIENTE";
    public static final String VENDEDOR = "VENDEDOR";

    private Roles() {
    }

    /** Desde la página solo se acepta CLIENTE o VENDEDOR; cualquier otro (por ejemplo "Admin") se ignora. */
    public static Set<String> permitidosEnRegistro(Set<String> pedidos) {
        Set<String> r = new HashSet<>();
        if (pedidos != null) {
            for (String p : pedidos) {
                String v = p == null ? "" : p.trim().toUpperCase(Locale.ROOT);
                if (VENDEDOR.equals(v)) r.add(VENDEDOR);
                else if (CLIENTE.equals(v)) r.add(CLIENTE);
            }
        }
        if (r.contains(VENDEDOR)) r.remove(CLIENTE); // un jefe/a de tienda no es además cliente
        if (r.isEmpty()) r.add(CLIENTE);
        return r;
    }

    /**
     * Un jefe/a de tienda necesita un nombre de tienda ÚNICO (1 jefe/a = 1 tienda).
     * Devuelve el nombre limpio, o null si la persona no es jefe/a de tienda.
     * idActual: al editar, la propia cuenta no cuenta como "repetida".
     */
    public static String validarTienda(Set<String> roles, String nombreTienda, UsuarioRepository repo, String idActual) {
        if (!roles.contains(VENDEDOR)) return null;
        String nombre = nombreTienda == null ? "" : nombreTienda.trim().replaceAll("\\s+", " ");
        if (nombre.length() < 3) {
            throw new BusinessException("TIENDA_REQUERIDA", "Escribe el nombre de tu tienda (mínimo 3 letras).");
        }
        repo.findByNombreTiendaIgnoreCase(nombre).ifPresent(otro -> {
            if (!otro.getId().equals(idActual)) {
                throw new BusinessException("TIENDA_DUPLICADA", "Ya existe una tienda llamada \"" + nombre + "\". Elige otro nombre.");
            }
        });
        return nombre;
    }
}
