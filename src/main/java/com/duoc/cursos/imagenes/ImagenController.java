package com.duoc.cursos.imagenes;

import com.duoc.cursos.common.dto.ApiResponse;
import com.duoc.cursos.common.exception.BusinessException;
import com.duoc.cursos.common.security.UsuarioActual;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.CacheControl;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;
import software.amazon.awssdk.core.ResponseBytes;
import software.amazon.awssdk.core.sync.RequestBody;
import software.amazon.awssdk.regions.Region;
import software.amazon.awssdk.services.s3.S3Client;
import software.amazon.awssdk.services.s3.model.GetObjectRequest;
import software.amazon.awssdk.services.s3.model.GetObjectResponse;
import software.amazon.awssdk.services.s3.model.NoSuchKeyException;
import software.amazon.awssdk.services.s3.model.PutObjectRequest;

import java.io.IOException;
import java.time.Duration;
import java.util.Map;
import java.util.UUID;

/**
 * Fotos de productos y de perfil.
 *  POST /api/imagenes                    → (dueña o admin) foto de producto: "/api/imagenes/productos/xxx.jpg"
 *  POST /api/imagenes?carpeta=perfiles   → (cualquier persona con sesión) su foto de perfil
 *  GET  /api/imagenes/{...}  → (público) entrega la foto para mostrarla en la tienda
 * Las fotos se guardan en un bucket S3 PRIVADO: nadie entra directo al bucket, todo pasa por el backend.
 */
@RestController
@RequestMapping("/api/imagenes")
public class ImagenController {

    private static final Map<String, String> EXTENSIONES = Map.of(
            "image/jpeg", "jpg",
            "image/png", "png",
            "image/webp", "webp",
            "image/gif", "gif");

    private final UsuarioActual usuarioActual;
    private final String bucket;
    private final S3Client s3;

    public ImagenController(UsuarioActual usuarioActual,
                            @Value("${app.imagenes.bucket:}") String bucket,
                            @Value("${aws.cognito.region}") String region) {
        this.usuarioActual = usuarioActual;
        this.bucket = bucket;
        this.s3 = S3Client.builder().region(Region.of(region)).build();
    }

    @PostMapping(consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity<ApiResponse<Map<String, String>>> subir(@AuthenticationPrincipal Jwt jwt,
                                                                   @RequestParam("archivo") MultipartFile archivo,
                                                                   @RequestParam(value = "carpeta", defaultValue = "productos") String carpeta)
            throws IOException {
        boolean esPerfil = "perfiles".equals(carpeta);
        if (esPerfil) {
            usuarioActual.de(jwt); // basta con tener sesión
        } else {
            usuarioActual.exigirAdminOVendedor(jwt);
        }
        if (bucket == null || bucket.isBlank()) {
            throw new BusinessException("SIN_ALMACENAMIENTO", "El servidor no tiene configurado dónde guardar fotos.");
        }
        if (archivo == null || archivo.isEmpty()) {
            throw new BusinessException("ARCHIVO_VACIO", "Elige una foto para subir.");
        }
        String extension = EXTENSIONES.get(archivo.getContentType());
        if (extension == null) {
            throw new BusinessException("FORMATO_NO_PERMITIDO", "Solo se aceptan fotos JPG, PNG, WEBP o GIF.");
        }
        String clave = (esPerfil ? "perfiles/" : "productos/") + UUID.randomUUID() + "." + extension;
        s3.putObject(PutObjectRequest.builder()
                        .bucket(bucket)
                        .key(clave)
                        .contentType(archivo.getContentType())
                        .build(),
                RequestBody.fromBytes(archivo.getBytes()));
        return ResponseEntity.status(201)
                .body(ApiResponse.ok(Map.of("ruta", "/api/imagenes/" + clave), "Foto subida"));
    }

    @GetMapping("/{carpeta:productos|perfiles}/{nombre:.+}")
    public ResponseEntity<byte[]> ver(@PathVariable String carpeta, @PathVariable String nombre) {
        if (bucket == null || bucket.isBlank() || nombre.contains("/") || nombre.contains("..")) {
            return ResponseEntity.notFound().build();
        }
        try {
            ResponseBytes<GetObjectResponse> objeto = s3.getObjectAsBytes(GetObjectRequest.builder()
                    .bucket(bucket)
                    .key(carpeta + "/" + nombre)
                    .build());
            String tipo = objeto.response().contentType();
            return ResponseEntity.ok()
                    .contentType(MediaType.parseMediaType(tipo != null ? tipo : "application/octet-stream"))
                    .cacheControl(CacheControl.maxAge(Duration.ofDays(7)).cachePublic())
                    .body(objeto.asByteArray());
        } catch (NoSuchKeyException e) {
            return ResponseEntity.notFound().build();
        }
    }
}
