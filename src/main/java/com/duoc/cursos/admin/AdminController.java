package com.duoc.cursos.admin;

import com.duoc.cursos.common.dto.ApiResponse;
import com.duoc.cursos.common.security.UsuarioActual;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

/**
 * Panel de la ADMIN (dueña de la plataforma). Solo rol Admin.
 *  GET /api/admin/resumen  → números generales, tiendas y visitas
 *  GET /api/admin/usuarios → lista de usuarios con su tipo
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
}
