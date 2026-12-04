package com.scp.scpapi.projetos.tipos_projeto;

import java.util.Set;
import java.util.LinkedHashSet;
import com.fasterxml.jackson.annotation.JsonIgnore;
import com.scp.scpapi.projetos.ProjetoModelo;
import jakarta.persistence.*;
import lombok.Getter;
import lombok.Setter;

@Entity
@Table(name = "sem_financiamento")
@Getter
@Setter
public class SemFinanciamento {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @OneToOne
    @JoinColumn(name = "projeto_id")
    @JsonIgnore
    private ProjetoModelo projeto;

    @Column(columnDefinition = "TEXT")
    private String resumo;

    @Column(columnDefinition = "TEXT")
    private String introducao;

    @Column(columnDefinition = "TEXT")
    private String objetivos;

    @Column(columnDefinition = "TEXT")
    private String metodologia;

    @Column(columnDefinition = "TEXT")
    private String resultados;

    @Column(columnDefinition = "TEXT")
    private String parceria;

    @Column(columnDefinition = "TEXT")
    private String referencia;

    @ElementCollection(fetch = FetchType.EAGER) 
    @CollectionTable(name = "sem_financiamento_palavras", joinColumns = @JoinColumn(name = "sem_financiamento_id"))
    @Column(name = "palavra_chave")
    private Set<String> palavrasChave = new LinkedHashSet<>();
}