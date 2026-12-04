package com.duoc.cursos.contacto.dto;

import com.duoc.cursos.contacto.model.MensajeContacto;

import java.time.Instant;

public record MensajeContactoResponse(
        Long id,
        String nombre,
        String email,
        String comentario,
        String estado,
        Instant fecha,
        String respuesta,
        Instant fechaRespuesta
) {
    public static MensajeContactoResponse desde(MensajeContacto mensaje) {
        String estado = mensaje.getEstado() == null || mensaje.getEstado().isBlank()
                ? "NUEVO" : mensaje.getEstado();
        return new MensajeContactoResponse(mensaje.getId(), mensaje.getNombre(), mensaje.getEmail(),
                mensaje.getComentario(), estado, mensaje.getFecha(), mensaje.getRespuesta(), mensaje.getFechaRespuesta());
    }
}
