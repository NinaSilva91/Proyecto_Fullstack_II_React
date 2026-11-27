package com.duoc.cursos.pedidos.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;

/**
 * Datos del pago SIMULADO. La tarjeta NUNCA se guarda: solo se valida su forma
 * (algoritmo de Luhn y fecha de vencimiento) y se guardan sus últimos 4 dígitos.
 */
public record PagoRequest(
        @NotBlank @Pattern(regexp = "DEBITO|CREDITO|TRANSFERENCIA", message = "Método de pago no válido")
        String metodo,
        String numeroTarjeta,
        String titular,
        String vencimiento, // "MM/AA"
        String cvv
) {
}
