package com.duoc.cursos.admin;

import com.duoc.cursos.common.dto.ApiResponse;
import com.duoc.cursos.common.security.UsuarioActual;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

/**
 * Panel de la ADMIN (dueña de la plataforma). Solo rol Admin.
 *  GET /api/admin/resumen  → números generales, tiendas y visitas
 *  GET /api/admin/usuarios → lista de usuarios con su tipo
 *  POST /api/admin/usuarios, PUT /api/admin/usuarios/{id}, DELETE /api/admin/usuarios/{id}
 *      → crear, editar y eliminar cuentas de clientes y jefes/as de tienda (Cognito + base)
 */
@RestController
@RequestMapping("/api/admin")
@RequiredArgsConstructor
public class AdminController {

    private final UsuarioActual usuarioActual;
    private final AdminService adminService;

    @GetMapping("/resumen")
    public ResponseEntity<ApiResponse<AdminDtos.Resumen>> resumen(@AuthenticationPrincipal Jwt jwt) {
        usuarioActual.exigirAdmin(jwt);
        return ResponseEntity.ok(ApiResponse.ok(adminService.resumen()));
    }

    @GetMapping("/usuarios")
    public ResponseEntity<ApiResponse<List<AdminDtos.UsuarioFila>>> usuarios(@AuthenticationPrincipal Jwt jwt) {
        usuarioActual.exigirAdmin(jwt);
        return ResponseEntity.ok(ApiResponse.ok(adminService.usuarios()));
    }

    @PostMapping("/usuarios")
    public ResponseEntity<ApiResponse<AdminDtos.UsuarioFila>> crear(@AuthenticationPrincipal Jwt jwt,
                                                                    @Valid @RequestBody AdminDtos.CrearUsuario req) {
        usuarioActual.exigirAdmin(jwt);
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.ok(adminService.crear(req), "Cuenta creada: le llegará una contraseña temporal al correo"));
    }

    @PutMapping("/usuarios/{id}")
    public ResponseEntity<ApiResponse<AdminDtos.UsuarioFila>> editar(@AuthenticationPrincipal Jwt jwt, @PathVariable String id,
                                                                     @Valid @RequestBody AdminDtos.EditarUsuario req) {
        usuarioActual.exigirAdmin(jwt);
        return ResponseEntity.ok(ApiResponse.ok(adminService.editar(id, req), "Cuenta actualizada"));
    }

    @DeleteMapping("/usuarios/{id}")
    public ResponseEntity<ApiResponse<Void>> eliminar(@AuthenticationPrincipal Jwt jwt, @PathVariable String id) {
        UsuarioActual.Datos admin = usuarioActual.exigirAdmin(jwt);
        adminService.eliminar(id, admin.id());
        return ResponseEntity.ok(ApiResponse.ok(null, "Cuenta eliminada"));
    }
}
