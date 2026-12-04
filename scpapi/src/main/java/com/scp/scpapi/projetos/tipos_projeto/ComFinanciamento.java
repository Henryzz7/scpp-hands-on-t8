package com.scp.scpapi.projetos.tipos_projeto;

import java.util.LinkedHashSet;
import java.util.Set;

import com.fasterxml.jackson.annotation.JsonIgnore;
import com.scp.scpapi.projetos.ProjetoModelo;

import jakarta.persistence.CollectionTable;
import jakarta.persistence.Column;
import jakarta.persistence.ElementCollection;
import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.OneToOne;
import jakarta.persistence.Table;
import lombok.Getter;
import lombok.Setter;

@Entity
@Table(name = "com_financiamento")
@Getter
@Setter
public class ComFinanciamento {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @OneToOne
    @JoinColumn(name = "projeto_id")
    @JsonIgnore
    private ProjetoModelo projeto;

    private String agenciaFinanciadora;
    private Double valorFomento;

    @Column(columnDefinition = "TEXT")
    private String resumo;

    @ElementCollection(fetch = FetchType.EAGER)
    @CollectionTable(name = "com_financiamento_palavras", joinColumns = @JoinColumn(name = "com_financiamento_id"))
    @Column(name = "palavra_chave")
    private Set<String> palavrasChave = new LinkedHashSet<>();
}