package com.scp.scpapi.usuarios.subclasses;

import com.fasterxml.jackson.annotation.JsonAlias;
import com.fasterxml.jackson.annotation.JsonIgnore;
import com.scp.scpapi.usuarios.UsuarioModelo;
import com.scp.scpapi.usuarios.enums.ENivelCursoMatricula;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.FetchType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.MapsId;
import jakarta.persistence.OneToOne;
import jakarta.persistence.Table;
import lombok.Data;
import lombok.EqualsAndHashCode; 

@Entity
@Table(name = "Matricula")
@Data
@EqualsAndHashCode(onlyExplicitlyIncluded = true)
public class MatriculaUsuario {

    @Id
    @Column(name = "id_usuario")
    @EqualsAndHashCode.Include 
    private Long id;

    @MapsId
    @OneToOne(optional = false, fetch = FetchType.LAZY)
    @JoinColumn(name = "id_usuario", referencedColumnName = "id_usuario")
    @JsonIgnore 
    private UsuarioModelo usuario;

    @Column(name = "nome_curso_matricula", nullable = false, length = 255)
    private String nomeCurso;

    @Enumerated(EnumType.STRING)
    @Column(name = "nivel_curso_matricula", nullable = false, length = 100)
    @JsonAlias({"nivel"})
    private ENivelCursoMatricula nivelCurso;

    @Column(name = "orientador_matricula", length = 100)
    private String matriculaOrientador;

    @Column(name = "faculdade_matricula", length = 100)
    private String faculdade;

    public MatriculaUsuario() {
    }

    public MatriculaUsuario(UsuarioModelo usuario, String nomeCursoMatricula,
            ENivelCursoMatricula nivelCursoMatricula) {
        this.usuario = usuario;
        this.nomeCurso = nomeCursoMatricula;
        this.nivelCurso = nivelCursoMatricula;
    }
}