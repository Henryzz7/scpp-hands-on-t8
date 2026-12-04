package com.scp.scpapi.ods;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Entity
@Table(name = "ods")
@Data
@NoArgsConstructor
@AllArgsConstructor
public class Ods {
    
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "id_ods")
    private Long id;
    
    @Column(name = "tipo_ods")
    private String tipoOds;
}