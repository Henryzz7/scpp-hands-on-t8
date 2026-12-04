package com.scp.scpapi.usuarios;

import java.io.Serializable;
import java.time.LocalDate;
import java.util.UUID;

import com.fasterxml.jackson.annotation.JsonAlias;
import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import com.fasterxml.jackson.annotation.JsonProperty;
import com.scp.scpapi.usuarios.enums.ENacionalidade;
import com.scp.scpapi.usuarios.enums.EPossuiDeficiencia;
import com.scp.scpapi.usuarios.enums.ERelacaoUfacUsuario;
import com.scp.scpapi.usuarios.enums.EStatus;
import com.scp.scpapi.usuarios.enums.ETipoUsuario;
import com.scp.scpapi.usuarios.enums.EVinculo;
import com.scp.scpapi.usuarios.subclasses.BrasileiroUsuario;
import com.scp.scpapi.usuarios.subclasses.EstrangeiroUsuario;
import com.scp.scpapi.usuarios.subclasses.MatriculaUsuario;
import com.scp.scpapi.usuarios.subclasses.TitulacaoMaximaUsuario;

import jakarta.persistence.CascadeType;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.OneToOne;
import jakarta.persistence.Table;
import lombok.AccessLevel;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.EqualsAndHashCode; // Import Adicionado
import lombok.NoArgsConstructor;
import lombok.Setter;
import lombok.ToString;

@Data
@Entity
@NoArgsConstructor
@AllArgsConstructor
@Table(name = "Usuario")
@EqualsAndHashCode(onlyExplicitlyIncluded = true)
public class UsuarioModelo implements Serializable {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(nullable = false, name = "id_usuario")
    @EqualsAndHashCode.Include
    private Long id;

    @Column(nullable = false, name = "nome_usuario")
    private String nome;

    @Column(nullable = false, name = "email_usuario")
    private String email;

    @Column(nullable = false, name = "senha_usuario")
    private String senha;

    @Setter(AccessLevel.NONE)
    @Column(unique = true, name = "id_publico_usuario")
    private String idPublico;

    @Column(nullable = false, name = "tipo_usuario")
    @Enumerated(EnumType.STRING)
    private ETipoUsuario tipo;

    @Column(nullable = false, name = "status_usuario")
    @Enumerated(EnumType.STRING)
    private EStatus status;

    @Column(name = "data_nascimento_usuario")
    private LocalDate dataNascimento;

    @Column(nullable = false, name = "tipo_nacionalidade_usuario")
    @Enumerated(EnumType.STRING)
    private ENacionalidade nacionalidade;

    @Column(name = "tipo_vinculo_usuario")
    @Enumerated(EnumType.STRING)
    private EVinculo vinculo;

    @Column(name = "centro_lotacao_usuario", length = 255)
    private String centroLotacao;

    @Enumerated(EnumType.STRING)
    @Column(name = "relacao_ufac_usuario", nullable = false)
    private ERelacaoUfacUsuario relacaoUfac;

    @Enumerated(EnumType.STRING)
    @Column(name = "possui_deficiencia", nullable = false)
    private EPossuiDeficiencia deficiencia;

    @Column(name = "descricao_deficiencia", nullable = true)
    private String descricaoDeficiencia;

    @OneToOne(mappedBy = "usuario", cascade = CascadeType.ALL, orphanRemoval = true, fetch = FetchType.EAGER)
    @ToString.Exclude
    @JsonIgnoreProperties({ "hibernateLazyInitializer", "handler" })
    private BrasileiroUsuario brasileiro;

    @OneToOne(mappedBy = "usuario", cascade = CascadeType.ALL, orphanRemoval = true, fetch = FetchType.EAGER)
    @ToString.Exclude
    @JsonIgnoreProperties({ "hibernateLazyInitializer", "handler" })
    private EstrangeiroUsuario estrangeiro;

    @OneToOne(mappedBy = "usuario", cascade = CascadeType.ALL, orphanRemoval = true, fetch = FetchType.EAGER)
    @ToString.Exclude
    @JsonIgnoreProperties(value = { "usuario", "hibernateLazyInitializer", "handler" }, allowSetters = true)
    @JsonAlias({ "matricula" })
    private MatriculaUsuario matricula;

    @OneToOne(mappedBy = "usuario", cascade = CascadeType.ALL, orphanRemoval = true, fetch = FetchType.EAGER)
    @ToString.Exclude
    @JsonIgnoreProperties(value = { "usuario", "hibernateLazyInitializer", "handler" }, allowSetters = true)
    @JsonAlias({ "titulacaoMaxima", "titulacao" })
    private TitulacaoMaximaUsuario titulacao;

    public void criarIdPublico() {
        String prefixo = (this.nacionalidade == ENacionalidade.BRASILEIRO ? "BR" : "EX");

        String UUIDHash = UUID.randomUUID().toString()
                .replace("-", "")
                .substring(0, 12)
                .toUpperCase();
        this.idPublico = "PROPEG" + prefixo + UUIDHash;
    }

    public void definirAtivo() {
        this.status = EStatus.ATIVO;
    }
}
