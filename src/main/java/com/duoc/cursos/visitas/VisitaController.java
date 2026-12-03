package com.duoc.cursos.visitas;

import com.duoc.cursos.common.dto.ApiResponse;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.time.LocalDate;
import java.time.ZoneId;

/**
 * POST /api/visitas (público): la página lo llama una vez por visita (por pestaña del navegador)
 * y se suma 1 al contador del día. La admin ve el total en su dashboard.
 */
@RestController
@RequestMapping("/api/visitas")
@RequiredArgsConstructor
public class VisitaController {

    public static final ZoneId CHILE = ZoneId.of("America/Santiago");

    private final VisitaRepository visitaRepository;

    @PostMapping
    @Transactional
    public ResponseEntity<ApiResponse<Integer>> registrar() {
        LocalDate hoy = LocalDate.now(CHILE);
        Visita visita = visitaRepository.findById(hoy).orElseGet(() -> new Visita(hoy));
        visita.setCantidad(visita.getCantidad() + 1);
        visitaRepository.save(visita);
        return ResponseEntity.ok(ApiResponse.ok(visita.getCantidad(), "Visita registrada"));
    }
}
