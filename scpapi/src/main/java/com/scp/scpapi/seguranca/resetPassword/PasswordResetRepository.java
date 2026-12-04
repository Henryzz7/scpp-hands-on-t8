package com.scp.scpapi.seguranca.resetPassword;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface PasswordResetRepository extends JpaRepository<PasswordResetToken, Long>{
    
    @Query("""
            SELECT p FROM PasswordResetToken p
            WHERE p.token = :token
            """)

    PasswordResetToken consultarToken(@Param("token") String token);
}
