package com.scp.scpapi.usuarios.subclasses;

import java.time.LocalDate;

import com.fasterxml.jackson.annotation.JsonIgnore;
import com.scp.scpapi.usuarios.UsuarioModelo;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.MapsId;
import jakarta.persistence.OneToOne;
import jakarta.persistence.Table;
import lombok.Data;
import lombok.NoArgsConstructor;

@Entity
@Table(name = "estrangeiro")
@Data
// @EqualsAndHashCode(callSuper = true)
@NoArgsConstructor
public class EstrangeiroUsuario {

    @Id
    @Column(name = "id_usuario")
    private Long id;

    @Column(name = "pais_emissor", nullable = false, length = 255)
    private String paisEmissor;

    @Column(name = "numero_passaporte", nullable = false, length = 20)
    private String numeroPassaporte;

    @Column(name = "data_validade_passaporte", nullable = false)
    private LocalDate dataValidadePassaporte;

    @MapsId
    @OneToOne(optional = false, fetch = FetchType.LAZY)
    @JoinColumn(name = "id_usuario", referencedColumnName = "id_usuario")
    @JsonIgnore
    private UsuarioModelo usuario;

}