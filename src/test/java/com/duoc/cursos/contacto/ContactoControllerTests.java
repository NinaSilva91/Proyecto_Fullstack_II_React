package com.duoc.cursos.contacto;

import com.duoc.cursos.auth.repository.UsuarioRepository;
import com.duoc.cursos.common.security.UsuarioActual;
import com.duoc.cursos.config.GlobalExceptionHandler;
import com.duoc.cursos.contacto.model.MensajeContacto;
import com.duoc.cursos.contacto.repository.MensajeContactoRepository;
import com.duoc.cursos.notification.service.NotificationService;
import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.http.MediaType;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.security.oauth2.server.resource.authentication.JwtAuthenticationToken;
import org.springframework.security.web.method.annotation.AuthenticationPrincipalArgumentResolver;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.setup.MockMvcBuilders;

import java.util.List;
import java.util.Optional;

import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.verifyNoInteractions;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

class ContactoControllerTests {

    private static final String BANDEJA = "/api/contacto/mensajes";
    private final MensajeContactoRepository mensajes = mock(MensajeContactoRepository.class);
    private MockMvc mvc;

    @BeforeEach
    void preparar() {
        var usuarioActual = new UsuarioActual(mock(UsuarioRepository.class));
        mvc = MockMvcBuilders.standaloneSetup(new ContactoController(mensajes, mock(NotificationService.class), usuarioActual))
                .setCustomArgumentResolvers(new AuthenticationPrincipalArgumentResolver())
                .setControllerAdvice(new GlobalExceptionHandler())
                .build();
    }

    @AfterEach
    void limpiarSesion() {
        SecurityContextHolder.clearContext();
    }

    @Test
    void adminPuedeListarCambiarEstadoGuardarRespuestaYEliminar() throws Exception {
        iniciarSesion("Admin");
        var mensaje = new MensajeContacto();
        mensaje.setId(1L);
        mensaje.setComentario("¿Cuándo abre la tienda?");
        when(mensajes.findAllByOrderByFechaDesc()).thenReturn(List.of(mensaje));
        when(mensajes.findById(1L)).thenReturn(Optional.of(mensaje));
        when(mensajes.save(any(MensajeContacto.class))).thenAnswer(llamada -> llamada.getArgument(0));
        when(mensajes.existsById(1L)).thenReturn(true);

        mvc.perform(get(BANDEJA))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data[0].estado").value("NUEVO"));
        mvc.perform(put(BANDEJA + "/1/estado").contentType(MediaType.APPLICATION_JSON)
                        .content("{\"estado\":\"LEIDO\"}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.estado").value("LEIDO"));
        mvc.perform(post(BANDEJA + "/1/respuesta").contentType(MediaType.APPLICATION_JSON)
                        .content("{\"respuesta\":\"  A las diez.  \"}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.respuesta").value("A las diez."))
                .andExpect(jsonPath("$.data.fechaRespuesta").exists());
        mvc.perform(delete(BANDEJA + "/1")).andExpect(status().isOk());
        verify(mensajes).deleteById(1L);
    }

    @Test
    void clienteNoPuedeConsultarNiModificarLaBandeja() throws Exception {
        iniciarSesion("CLIENTE");
        mvc.perform(get(BANDEJA)).andExpect(status().isForbidden());
        mvc.perform(put(BANDEJA + "/1/estado").contentType(MediaType.APPLICATION_JSON)
                        .content("{\"estado\":\"LEIDO\"}"))
                .andExpect(status().isForbidden());
        mvc.perform(post(BANDEJA + "/1/respuesta").contentType(MediaType.APPLICATION_JSON)
                        .content("{\"respuesta\":\"Respuesta\"}"))
                .andExpect(status().isForbidden());
        mvc.perform(delete(BANDEJA + "/1")).andExpect(status().isForbidden());
        verifyNoInteractions(mensajes);
    }

    @Test
    void mensajeInexistenteDevuelveUnAvisoClaro() throws Exception {
        iniciarSesion("Admin");
        mvc.perform(delete(BANDEJA + "/1"))
                .andExpect(status().isNotFound())
                .andExpect(jsonPath("$.success").value(false))
                .andExpect(jsonPath("$.message").value("El mensaje no existe (quizás lo borraron)."));
    }

    private void iniciarSesion(String grupo) {
        Jwt jwt = Jwt.withTokenValue("token-prueba").header("alg", "RS256").subject("usuario")
                .claim("cognito:groups", List.of(grupo)).build();
        SecurityContextHolder.getContext().setAuthentication(new JwtAuthenticationToken(jwt));
    }
}
