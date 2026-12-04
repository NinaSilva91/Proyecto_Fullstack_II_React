package com.duoc.cursos.contacto;

import com.duoc.cursos.common.dto.ApiResponse;
import com.duoc.cursos.common.security.UsuarioActual;
import com.duoc.cursos.contacto.dto.ContactoRequest;
import com.duoc.cursos.contacto.dto.EstadoMensajeRequest;
import com.duoc.cursos.contacto.dto.MensajeContactoResponse;
import com.duoc.cursos.contacto.dto.RespuestaMensajeRequest;
import com.duoc.cursos.contacto.model.MensajeContacto;
import com.duoc.cursos.contacto.repository.MensajeContactoRepository;
import com.duoc.cursos.notification.dto.NotificationRequest;
import com.duoc.cursos.notification.dto.NotificationResponse;
import com.duoc.cursos.notification.service.NotificationService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.time.Instant;
import java.util.List;

/**
 * Recibe los mensajes del formulario público "Contáctanos" y expone la bandeja para Admin.
 * El mensaje se guarda en la base y además se intenta enviar por ntfy (si falla el
 * envío, el mensaje igual queda guardado).
 */
@RestController
@RequestMapping("/api/contacto")
@RequiredArgsConstructor
@Slf4j
public class ContactoController {

    private static final String MENSAJE_NO_ENCONTRADO = "El mensaje no existe (quizás lo borraron).";

    private final MensajeContactoRepository mensajeContactoRepository;
    private final NotificationService notificationService;
    private final UsuarioActual usuarioActual;

    @PostMapping
    public ResponseEntity<ApiResponse<Void>> enviarMensaje(@Valid @RequestBody ContactoRequest request) {
        MensajeContacto mensaje = new MensajeContacto();
        mensaje.setNombre(request.getNombre().trim());
        mensaje.setEmail(request.getEmail().trim());
        mensaje.setComentario(request.getComentario().trim());
        mensajeContactoRepository.save(mensaje);

        try {
            NotificationRequest notificacion = new NotificationRequest();
            notificacion.setEmail(mensaje.getEmail());
            notificacion.setTitle("Nuevo mensaje de contacto: " + mensaje.getNombre());
            notificacion.setMessage(mensaje.getComentario());
            notificacion.setTags("store");
            NotificationResponse response = notificationService.sendNotification(notificacion);
            if (!response.isSuccess()) {
                log.warn("Mensaje de contacto guardado, pero no se pudo notificar por ntfy: {}", response.getMessage());
            }
        } catch (Exception e) {
            log.warn("No se pudo enviar la notificación de contacto", e);
        }

        return ResponseEntity.ok(ApiResponse.ok(null, "¡Gracias! Tu mensaje fue enviado."));
    }

    @GetMapping("/mensajes")
    public ResponseEntity<ApiResponse<List<MensajeContactoResponse>>> listarMensajes(@AuthenticationPrincipal Jwt jwt) {
        usuarioActual.exigirAdmin(jwt);
        return ResponseEntity.ok(ApiResponse.ok(mensajeContactoRepository.findAllByOrderByFechaDesc()
                .stream()
                .map(MensajeContactoResponse::desde)
                .toList()));
    }

    @PutMapping("/mensajes/{id}/estado")
    public ResponseEntity<ApiResponse<MensajeContactoResponse>> cambiarEstado(
            @AuthenticationPrincipal Jwt jwt, @PathVariable Long id, @Valid @RequestBody EstadoMensajeRequest request) {
        usuarioActual.exigirAdmin(jwt);
        return mensajeContactoRepository.findById(id)
                .map(mensaje -> {
                    mensaje.setEstado("LEIDO".equalsIgnoreCase(request.estado().trim()) ? "LEIDO" : "NUEVO");
                    return ResponseEntity.ok(ApiResponse.ok(
                            MensajeContactoResponse.desde(mensajeContactoRepository.save(mensaje)), "Estado actualizado."));
                })
                .orElseGet(() -> ResponseEntity.status(HttpStatus.NOT_FOUND).body(ApiResponse.error(MENSAJE_NO_ENCONTRADO)));
    }

    @PostMapping("/mensajes/{id}/respuesta")
    public ResponseEntity<ApiResponse<MensajeContactoResponse>> responderMensaje(
            @AuthenticationPrincipal Jwt jwt, @PathVariable Long id, @Valid @RequestBody RespuestaMensajeRequest request) {
        usuarioActual.exigirAdmin(jwt);
        return mensajeContactoRepository.findById(id)
                .map(mensaje -> {
                    mensaje.setRespuesta(request.respuesta().trim());
                    mensaje.setFechaRespuesta(Instant.now());
                    mensaje.setEstado("LEIDO");
                    return ResponseEntity.ok(ApiResponse.ok(
                            MensajeContactoResponse.desde(mensajeContactoRepository.save(mensaje)), "Respuesta guardada."));
                })
                .orElseGet(() -> ResponseEntity.status(HttpStatus.NOT_FOUND).body(ApiResponse.error(MENSAJE_NO_ENCONTRADO)));
    }

    @DeleteMapping("/mensajes/{id}")
    public ResponseEntity<ApiResponse<Void>> eliminarMensaje(@AuthenticationPrincipal Jwt jwt, @PathVariable Long id) {
        usuarioActual.exigirAdmin(jwt);
        if (!mensajeContactoRepository.existsById(id)) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body(ApiResponse.error(MENSAJE_NO_ENCONTRADO));
        }
        mensajeContactoRepository.deleteById(id);
        return ResponseEntity.ok(ApiResponse.ok(null, "Mensaje eliminado."));
    }
}
