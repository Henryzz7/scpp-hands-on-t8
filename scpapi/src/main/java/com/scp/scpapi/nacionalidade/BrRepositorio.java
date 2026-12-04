package com.scp.scpapi.nacionalidade;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import com.scp.scpapi.usuarios.subclasses.BrasileiroUsuario;

@Repository
public interface BrRepositorio extends JpaRepository<BrasileiroUsuario, Long>{
    
}
