package com.duoc.cursos.productos;

import com.duoc.cursos.common.dto.ApiResponse;
import com.duoc.cursos.common.security.UsuarioActual;
import com.duoc.cursos.productos.dto.ProductoRequest;
import com.duoc.cursos.productos.dto.ProductoResponse;
import com.duoc.cursos.productos.service.ProductoService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.*;

import java.util.List;

/**
 * Catálogo. Ver productos es público; crear/editar/borrar pide sesión con rol
 * Admin (todo el catálogo) o VENDEDOR (solo sus productos).
 */
@RestController
@RequestMapping("/api/productos")
@RequiredArgsConstructor
public class ProductoController {

    private final ProductoService productoService;
    private final UsuarioActual usuarioActual;

    @GetMapping
    public ResponseEntity<ApiResponse<List<ProductoResponse>>> listar() {
        return ResponseEntity.ok(ApiResponse.ok(productoService.listar()));
    }

    // "Mis productos" del panel de vendedor
    @GetMapping("/mios")
    public ResponseEntity<ApiResponse<List<ProductoResponse>>> listarMios(@AuthenticationPrincipal Jwt jwt) {
        UsuarioActual.Datos quien = usuarioActual.exigirAdminOVendedor(jwt);
        return ResponseEntity.ok(ApiResponse.ok(productoService.listarDelVendedor(quien.id())));
    }

    @GetMapping("/{codigo}")
    public ResponseEntity<ApiResponse<ProductoResponse>> obtener(@PathVariable String codigo) {
        return ResponseEntity.ok(ApiResponse.ok(productoService.obtenerPorCodigo(codigo)));
    }

    @PostMapping
    public ResponseEntity<ApiResponse<ProductoResponse>> crear(@AuthenticationPrincipal Jwt jwt,
                                                               @Valid @RequestBody ProductoRequest request) {
        UsuarioActual.Datos quien = usuarioActual.exigirAdminOVendedor(jwt);
        return ResponseEntity.status(201)
                .body(ApiResponse.ok(productoService.crear(request, quien), "Producto creado exitosamente"));
    }

    @PutMapping("/{codigo}")
    public ResponseEntity<ApiResponse<ProductoResponse>> actualizar(@AuthenticationPrincipal Jwt jwt,
                                                                    @PathVariable String codigo,
                                                                    @Valid @RequestBody ProductoRequest request) {
        UsuarioActual.Datos quien = usuarioActual.exigirAdminOVendedor(jwt);
        return ResponseEntity.ok(ApiResponse.ok(productoService.actualizar(codigo, request, quien),
                "Producto actualizado exitosamente"));
    }

    @DeleteMapping("/{codigo}")
    public ResponseEntity<ApiResponse<Void>> eliminar(@AuthenticationPrincipal Jwt jwt, @PathVariable String codigo) {
        UsuarioActual.Datos quien = usuarioActual.exigirAdminOVendedor(jwt);
        productoService.eliminar(codigo, quien);
        return ResponseEntity.ok(ApiResponse.ok(null, "Producto eliminado exitosamente"));
    }
}
