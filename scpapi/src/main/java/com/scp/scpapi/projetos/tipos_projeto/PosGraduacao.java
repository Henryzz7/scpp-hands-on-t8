package com.scp.scpapi.projetos.tipos_projeto;

import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;

@Entity
@Table(name = "projeto_pos_graduacao")
public class PosGraduacao {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    Long id;
}
