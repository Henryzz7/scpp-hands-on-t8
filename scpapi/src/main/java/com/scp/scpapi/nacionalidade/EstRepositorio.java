package com.scp.scpapi.nacionalidade;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import com.scp.scpapi.usuarios.subclasses.EstrangeiroUsuario;

@Repository
public interface EstRepositorio extends JpaRepository<EstrangeiroUsuario, Long>{
    
}
