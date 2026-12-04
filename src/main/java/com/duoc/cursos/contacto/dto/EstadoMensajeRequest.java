package com.duoc.cursos.contacto.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

public record EstadoMensajeRequest(
        @NotBlank
        @Size(max = 20)
        @Pattern(regexp = "(?i)\\s*(NUEVO|LEIDO)\\s*", message = "El estado debe ser NUEVO o LEIDO.")
        String estado
) {
}
