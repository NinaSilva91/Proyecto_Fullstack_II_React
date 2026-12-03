package com.duoc.cursos.productos.service;

import com.duoc.cursos.common.exception.BusinessException;
import com.duoc.cursos.common.exception.ResourceNotFoundException;
import com.duoc.cursos.common.security.UsuarioActual;
import com.duoc.cursos.productos.dto.ProductoRequest;
import com.duoc.cursos.productos.dto.ProductoResponse;
import com.duoc.cursos.productos.model.Producto;
import com.duoc.cursos.productos.repository.ProductoRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

/**
 * Reglas del catálogo:
 *  - cualquiera puede ver los productos
 *  - cada JEFE/A DE TIENDA (rol VENDEDOR) crea, edita y borra SOLO los productos de su tienda
 *  - la ADMIN (dueña de la plataforma) puede tocar cualquier producto y decidir los destacados
 */
@Service
@RequiredArgsConstructor
public class ProductoService {

    private final ProductoRepository productoRepository;

    @Transactional(readOnly = true)
    public List<ProductoResponse> listar() {
        return productoRepository.findAll().stream()
                .map(ProductoService::aResponse)
                .toList();
    }

    @Transactional(readOnly = true)
    public List<ProductoResponse> listarDelVendedor(String vendedorId) {
        return productoRepository.findByVendedorIdOrderByNombre(vendedorId).stream()
                .map(ProductoService::aResponse)
                .toList();
    }

    @Transactional(readOnly = true)
    public ProductoResponse obtenerPorCodigo(String codigo) {
        return productoRepository.findByCodigo(codigo)
                .map(ProductoService::aResponse)
                .orElseThrow(() -> new ResourceNotFoundException("Producto", "codigo", codigo));
    }

    @Transactional
    public ProductoResponse crear(ProductoRequest request, UsuarioActual.Datos quien) {
        if (productoRepository.existsByCodigo(request.getCodigo())) {
            throw new BusinessException("CODIGO_DUPLICADO",
                    "Ya existe un producto con el código: " + request.getCodigo());
        }
        Producto producto = aplicar(new Producto(), request);
        // si lo crea un vendedor, el producto queda a su nombre; si lo crea la admin, es de la tienda
        if (!quien.esAdmin()) {
            producto.setVendedorId(quien.id());
            producto.setVendedorNombre(quien.tienda() != null ? quien.tienda()
                    : (quien.nombre() != null ? quien.nombre() : quien.email()));
            producto.setDestacado(false); // solo la admin decide qué se destaca en el inicio
        }
        return aResponse(productoRepository.save(producto));
    }

    @Transactional
    public ProductoResponse actualizar(String codigo, ProductoRequest request, UsuarioActual.Datos quien) {
        Producto producto = buscarPropio(codigo, quien);
        // si cambia el código, verifico que el nuevo no esté ocupado por otro
        if (!codigo.equals(request.getCodigo()) && productoRepository.existsByCodigo(request.getCodigo())) {
            throw new BusinessException("CODIGO_DUPLICADO",
                    "Ya existe un producto con el código: " + request.getCodigo());
        }
        boolean destacadoAntes = Boolean.TRUE.equals(producto.getDestacado());
        aplicar(producto, request);
        if (!quien.esAdmin()) {
            producto.setDestacado(destacadoAntes);
        }
        return aResponse(productoRepository.save(producto));
    }

    @Transactional
    public void eliminar(String codigo, UsuarioActual.Datos quien) {
        productoRepository.delete(buscarPropio(codigo, quien));
    }

    // la admin puede tocar todo; un jefe de tienda solo lo de su tienda
    private Producto buscarPropio(String codigo, UsuarioActual.Datos quien) {
        Producto producto = productoRepository.findByCodigo(codigo)
                .orElseThrow(() -> new ResourceNotFoundException("Producto", "codigo", codigo));
        if (!quien.esAdmin() && !quien.id().equals(producto.getVendedorId())) {
            throw new BusinessException("PROHIBIDO", "Solo puedes modificar los productos de tu tienda.");
        }
        return producto;
    }

    private static Producto aplicar(Producto producto, ProductoRequest request) {
        producto.setCodigo(request.getCodigo());
        producto.setNombre(request.getNombre());
        producto.setDescripcion(request.getDescripcion());
        producto.setPrecio(request.getPrecio());
        producto.setStock(request.getStock());
        producto.setStockCritico(request.getStockCritico());
        producto.setCategoria(request.getCategoria());
        producto.setTipo(request.getTipo());
        producto.setImagen(request.getImagen());
        producto.setDestacado(Boolean.TRUE.equals(request.getDestacado()));
        return producto;
    }

    private static ProductoResponse aResponse(Producto p) {
        return new ProductoResponse(p.getId(), p.getCodigo(), p.getNombre(), p.getDescripcion(),
                p.getPrecio(), p.getStock(), p.getStockCritico(), p.getCategoria(), p.getTipo(),
                p.getImagen(), p.getDestacado(), p.getVendedorId(), p.getVendedorNombre());
    }
}
