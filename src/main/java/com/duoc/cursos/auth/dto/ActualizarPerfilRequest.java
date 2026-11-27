package com.duoc.cursos.auth.dto;

import jakarta.validation.constraints.Size;
import lombok.Data;

/** PATCH /api/usuarios/perfil: tratamiento (OJOU, GOSHUJIN, OKYAKU) y foto de perfil. Ambos opcionales. */
@Data
public class ActualizarPerfilRequest {

    @Size(max = 20)
    private String tratamiento;

    @Size(max = 255)
    private String fotoPerfil; // "" para quitar la foto
}
