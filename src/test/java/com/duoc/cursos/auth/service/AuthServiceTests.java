package com.duoc.cursos.auth.service;

import com.duoc.cursos.auth.repository.UsuarioRepository;
import org.junit.jupiter.api.Test;
import org.mockito.ArgumentCaptor;
import org.springframework.test.util.ReflectionTestUtils;
import software.amazon.awssdk.services.cognitoidentityprovider.CognitoIdentityProviderClient;
import software.amazon.awssdk.services.cognitoidentityprovider.model.AuthenticationResultType;
import software.amazon.awssdk.services.cognitoidentityprovider.model.ChallengeNameType;
import software.amazon.awssdk.services.cognitoidentityprovider.model.InitiateAuthRequest;
import software.amazon.awssdk.services.cognitoidentityprovider.model.InitiateAuthResponse;
import software.amazon.awssdk.services.cognitoidentityprovider.model.RespondToAuthChallengeRequest;
import software.amazon.awssdk.services.cognitoidentityprovider.model.RespondToAuthChallengeResponse;

import java.util.Map;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

class AuthServiceTests {

    private static final String EMAIL = "prueba@example.org";
    private static final String SESION = "sesion-original-cognito";
    private final CognitoIdentityProviderClient cognito = mock(CognitoIdentityProviderClient.class);
    private final AuthService auth = new AuthService(cognito, mock(UsuarioRepository.class));

    @Test
    void usaElCorreoSiCognitoPideElNombreYElFormularioNoLoEnvia() {
        prepararActivacion("[\"userAttributes.name\"]");

        var login = auth.login(EMAIL, "Temporal123!");
        var activacion = auth.confirmarNuevaContrasena(EMAIL, login.getSession(), "Nueva123!", null);

        assertThat(activacion.getAccessToken()).isEqualTo("token-prueba");
        assertThat(peticionEnviada().challengeResponses()).containsEntry("userAttributes.name", EMAIL);
    }

    @Test
    void usaElNombreProporcionadoAntesQueElCorreo() {
        prepararActivacion("[\"name\"]");

        var login = auth.login(EMAIL, "Temporal123!");
        auth.confirmarNuevaContrasena(EMAIL, login.getSession(), "Nueva123!", "Nombre real");

        assertThat(peticionEnviada().challengeResponses()).containsEntry("userAttributes.name", "Nombre real");
    }

    @Test
    void noEnviaUnNombreDeRespaldoCuandoCognitoNoLoPide() {
        prepararActivacion("[]");

        var login = auth.login(EMAIL, "Temporal123!");
        assertThat(login.getSession()).isEqualTo(SESION);
        auth.confirmarNuevaContrasena(EMAIL, login.getSession(), "Nueva123!", null);

        assertThat(peticionEnviada().challengeResponses()).doesNotContainKey("userAttributes.name");
    }

    private void prepararActivacion(String requeridos) {
        ReflectionTestUtils.setField(auth, "clientId", "cliente-prueba");
        when(cognito.initiateAuth(any(InitiateAuthRequest.class))).thenReturn(InitiateAuthResponse.builder()
                .challengeName(ChallengeNameType.NEW_PASSWORD_REQUIRED)
                .challengeParameters(Map.of("requiredAttributes", requeridos))
                .session(SESION)
                .build());
        when(cognito.respondToAuthChallenge(any(RespondToAuthChallengeRequest.class)))
                .thenReturn(RespondToAuthChallengeResponse.builder()
                        .authenticationResult(AuthenticationResultType.builder().accessToken("token-prueba").build())
                        .build());
    }

    private RespondToAuthChallengeRequest peticionEnviada() {
        var captura = ArgumentCaptor.forClass(RespondToAuthChallengeRequest.class);
        verify(cognito).respondToAuthChallenge(captura.capture());
        assertThat(captura.getValue().session()).isEqualTo(SESION);
        return captura.getValue();
    }
}
