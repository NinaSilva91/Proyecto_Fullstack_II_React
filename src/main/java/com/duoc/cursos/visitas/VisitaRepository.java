package com.duoc.cursos.visitas;

import org.springframework.data.jpa.repository.JpaRepository;

import java.time.LocalDate;
import java.util.List;

public interface VisitaRepository extends JpaRepository<Visita, LocalDate> {
    List<Visita> findByDiaGreaterThanEqualOrderByDia(LocalDate desde);
}
