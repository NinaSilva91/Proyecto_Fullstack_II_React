package com.duoc.cursos.auth.model;

import java.util.Locale;
import java.util.Set;

/**
 * Cómo saluda la tienda a cada persona (cultura maid café):
 *  OJOU     → Ojou-sama (señorita)
 *  GOSHUJIN → Goshujin-sama (amo)
 *  OKYAKU   → Okyaku-sama (invitado/a de honor, sin género)
 */
public final class Tratamiento {
    public static final Set<String> VALIDOS = Set.of("OJOU", "GOSHUJIN", "OKYAKU");

    private Tratamiento() {
    }

    /** Devuelve el valor en mayúsculas si es válido; si no viene o no es válido usa OKYAKU. */
    public static String normalizar(String valor) {
        if (valor == null || valor.isBlank()) {
            return "OKYAKU";
        }
        String v = valor.trim().toUpperCase(Locale.ROOT);
        return VALIDOS.contains(v) ? v : "OKYAKU";
    }
}
