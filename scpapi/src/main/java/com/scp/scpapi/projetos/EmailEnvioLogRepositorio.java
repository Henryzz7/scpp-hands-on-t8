package com.scp.scpapi.projetos;

import org.springframework.data.jpa.repository.JpaRepository;

public interface EmailEnvioLogRepositorio extends JpaRepository<EmailEnvioLog, Long> {
    boolean existsByHashEnvio(String hashEnvio);
}