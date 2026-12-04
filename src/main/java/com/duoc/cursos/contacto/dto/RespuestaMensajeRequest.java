package com.duoc.cursos.contacto.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record RespuestaMensajeRequest(
        @NotBlank(message = "Escribe una respuesta antes de guardar.")
        @Size(max = 2000, message = "La respuesta no puede exceder 2000 caracteres.")
        String respuesta
) {
}
