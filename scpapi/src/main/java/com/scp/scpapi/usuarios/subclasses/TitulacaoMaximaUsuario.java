package com.scp.scpapi.usuarios.subclasses;

import com.fasterxml.jackson.annotation.JsonAlias;
import com.fasterxml.jackson.annotation.JsonIgnore;
import com.scp.scpapi.usuarios.UsuarioModelo;
import com.scp.scpapi.usuarios.enums.ENivelTitulacaoMaxima;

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

@Entity
@Table(name = "titulacao")
@Data
public class TitulacaoMaximaUsuario {

    @Id
    @Column(name = "id_usuario")
    private Long id;

    @MapsId
    @OneToOne(optional = false, fetch = FetchType.LAZY)
    @JoinColumn(name = "id_usuario", referencedColumnName = "id_usuario")
    @JsonIgnore // evita recursão na serialização
    private UsuarioModelo usuario;

    @Column(name = "nome_curso", length = 45)
    @JsonAlias({"curso", "nomeCurso"})
    private String nomeCurso;

    @Enumerated(EnumType.STRING)
    @Column(name = "nivel_titulacao_maxima", nullable = false, length = 30)
    @JsonAlias({"nivel", "nivelTitulo"})
    private ENivelTitulacaoMaxima nivelTitulo;

    @Column(name = "descricao_titulacao_maxima", length = 45)
    @JsonAlias({"descricao", "descricaoTitulacaoMaxima"})
    private String descricaoTitulacaoMaxima;

    public TitulacaoMaximaUsuario() {
    }

    public TitulacaoMaximaUsuario(UsuarioModelo usuario, ENivelTitulacaoMaxima nivel, String descricaoTitulacaoMaxima) {
        this.usuario = usuario;
        this.nivelTitulo = nivel;
        this.descricaoTitulacaoMaxima = descricaoTitulacaoMaxima;
    }
}
