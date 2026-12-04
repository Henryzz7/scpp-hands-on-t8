package com.scp.scpapi.seguranca.resetPassword;

import java.util.Calendar;
import java.util.Optional;

import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.stereotype.Service;

import com.scp.scpapi.usuarios.UsuarioModelo;
import com.scp.scpapi.usuarios.UsuarioServico;

@Service
public class PasswordResetService {

    private final PasswordResetRepository tokenRepo;
    private final UsuarioServico usuarioServico;

    public PasswordResetService(PasswordResetRepository tokenRepo, UsuarioServico usuarioServico) {
        this.tokenRepo = tokenRepo;
        this.usuarioServico = usuarioServico;
    }
    
    public PasswordResetToken createPasswordResetTokenForUser(UsuarioModelo usuario, String token) {
        PasswordResetToken myToken = new PasswordResetToken(token, usuario);
        return tokenRepo.save(myToken);
    }

    public void changeUserPassword(UsuarioModelo usuario, String senha) {
        var passEncoder = new BCryptPasswordEncoder();
        usuario.setSenha(passEncoder.encode(senha));
        usuarioServico.salvarModelo(usuario);
    }

    public String validatePasswordResetToken(String token) {
        final PasswordResetToken passToken = tokenRepo.consultarToken(token);

        return !isTokenFound(passToken) ? "invalidToken"
                : isTokenExpired(passToken) ? "expired"
                : null;
    }

    public Optional<UsuarioModelo> getUserByPasswordResetToken(String token) {
        PasswordResetToken tokenEntity = tokenRepo.consultarToken(token);
        return tokenEntity == null ? Optional.empty() : Optional.of(tokenEntity.getUsuario());
    }

    public void deleteToken(String token) {
        PasswordResetToken tokenEntity = tokenRepo.consultarToken(token);
        if (tokenEntity != null) {
            tokenRepo.delete(tokenEntity);
        }
    }

    private boolean isTokenFound(PasswordResetToken passToken) {
        return passToken != null;
    }

    private boolean isTokenExpired(PasswordResetToken passToken) {
        final Calendar cal = Calendar.getInstance();
        return passToken.getDataExpiracao().before(cal.getTime());
    }
}
