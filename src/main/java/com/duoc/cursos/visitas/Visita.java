package com.duoc.cursos.visitas;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDate;

/** Contador de visitas a la página: una fila por día (zona horaria de Chile). */
@Entity
@Table(name = "visitas")
@Data
@NoArgsConstructor
public class Visita {

    @Id
    @Column(name = "dia")
    private LocalDate dia;

    @Column(name = "cantidad", nullable = false)
    private Integer cantidad = 0;

    public Visita(LocalDate dia) {
        this.dia = dia;
    }
}
