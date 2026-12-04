package com.scp.scpapi.projetos;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.LinkedHashSet;
import java.util.List;
import java.util.Set;

import com.fasterxml.jackson.annotation.JsonIgnore;
import com.fasterxml.jackson.annotation.JsonInclude;
import com.scp.scpapi.membros.Membros; // Supondo que ela já exista, mesmo que vc não queira editar
import com.scp.scpapi.ods.Ods;
import com.scp.scpapi.projetos.Enum.EFinanciamento;
import com.scp.scpapi.projetos.Enum.EStatusProjeto;
import com.scp.scpapi.projetos.Enum.ETipoProjeto;
import com.scp.scpapi.projetos.Enum.StatusRascunho;
import com.scp.scpapi.projetos.arquivos.ArquivosModelo;
import com.scp.scpapi.projetos.tipos_projeto.ComFinanciamento;
import com.scp.scpapi.projetos.tipos_projeto.SemFinanciamento;

import jakarta.persistence.CascadeType;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.JoinTable;
import jakarta.persistence.ManyToMany;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.OneToMany;
import jakarta.persistence.OneToOne;
import jakarta.persistence.Table;
import lombok.Data;
import lombok.EqualsAndHashCode;
import lombok.NoArgsConstructor;

@Entity
@Table(name = "projetos")
@NoArgsConstructor
@Data
@JsonInclude(JsonInclude.Include.NON_NULL)
@EqualsAndHashCode(onlyExplicitlyIncluded = true)
public class ProjetoModelo {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    // AQUI: O Hash será gerado apenas com base neste número
    @EqualsAndHashCode.Include
    private Long id;

    @Column(nullable = false)
    private String titulo;

    private LocalDate dataInicio;
    private LocalDate dataFim;
    private String centroLotacao;
    private String programaPos;
    private Long coordenadorId;

    @Enumerated(EnumType.STRING)
    @Column(name = "tipo", length = 50)
    private ETipoProjeto tipo;

    @Enumerated(EnumType.STRING)
    private EStatusProjeto status;

    @Enumerated(EnumType.STRING)
    private EFinanciamento tipoFinanciamento;

    @Enumerated(EnumType.STRING)
    private StatusRascunho statusRascunho;

    @Column(columnDefinition = "TEXT")
    private String feedback;

    private String nomeCursoPos;
    private LocalDateTime dataAtualizacao;

    @Column(name = "edital_id")
    private Long edital;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "projeto_pai_id")
    private ProjetoModelo projetoPai;

    @OneToMany(mappedBy = "projeto", cascade = CascadeType.ALL, orphanRemoval = true)
    private Set<ArquivosModelo> arquivos = new LinkedHashSet<>();

    @OneToMany(mappedBy = "projetoPai", cascade = CascadeType.ALL)
    @JsonIgnore
    private List<ProjetoModelo> subProjetos = new ArrayList<>();

    @OneToOne(mappedBy = "projeto", cascade = CascadeType.ALL, orphanRemoval = true)
    private ComFinanciamento comFinanciamento;

    @OneToOne(mappedBy = "projeto", cascade = CascadeType.ALL, orphanRemoval = true)
    private SemFinanciamento semFinanciamento;

    @Column(name = "inclui_pcd")
    private boolean incluiPcd;

    @ManyToMany
    @JoinTable(name = "projeto_ods", joinColumns = @JoinColumn(name = "projeto_id"), inverseJoinColumns = @JoinColumn(name = "id_ods"))
    private Set<Ods> ods = new LinkedHashSet<>();

    @OneToMany(mappedBy = "projeto", cascade = CascadeType.ALL, orphanRemoval = true)
    // O HashCode não entrará aqui, salvando sua aplicação do erro
    private List<Membros> membros = new ArrayList<Membros>();

    // Métodos auxiliares
    public void setComFinanciamento(ComFinanciamento com) {
        if (com == null) {
            if (this.comFinanciamento != null) {
                this.comFinanciamento.setProjeto(null);
            }
        } else {
            com.setProjeto(this);
        }
        this.comFinanciamento = com;
    }

    public void setSemFinanciamento(SemFinanciamento sem) {
        if (sem == null) {
            if (this.semFinanciamento != null) {
                this.semFinanciamento.setProjeto(null);
            }
        } else {
            sem.setProjeto(this);
        }
        this.semFinanciamento = sem;
    }

    public void adicionarMembro(Membros membro) {
        membros.add(membro);
        membro.setProjeto(this);
    }

    public void adicionarArquivo(ArquivosModelo arquivo) {
        arquivos.add(arquivo);
        arquivo.setProjeto(this);
    }
}