package com.scp.scpapi.seguranca.resetPassword;

import java.util.Calendar;
import java.util.Date;

import com.scp.scpapi.usuarios.UsuarioModelo;

import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.OneToOne;
import lombok.Data;

@Entity
@Data
public class PasswordResetToken {

    private static final int EXPIRATION = 60 * 24;

    @Id
    @GeneratedValue(strategy = GenerationType.AUTO)
    private Long id;

    private String token;

    @OneToOne(targetEntity = UsuarioModelo.class, fetch = FetchType.EAGER)
    @JoinColumn(nullable = false, name = "id_usuario")
    private UsuarioModelo usuario;

    private Date dataExpiracao;

    public PasswordResetToken() {
    }

    public PasswordResetToken(String token, UsuarioModelo usuario) {
        this.token = token;
        this.usuario = usuario;
        this.dataExpiracao = calculateExpiryDate(EXPIRATION);
    }

    private Date calculateExpiryDate(int expiryTimeInMinutes) {
        Calendar cal = Calendar.getInstance();
        cal.add(Calendar.MINUTE, expiryTimeInMinutes);
        return cal.getTime();
    }
}
