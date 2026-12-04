package com.scp.scpapi.seguranca;

import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.stereotype.Service;

import com.scp.scpapi.usuarios.UsuarioServico;

@Service
public class PerfilUsuarioService implements UserDetailsService { 
    private final UsuarioServico servico;

    public PerfilUsuarioService(UsuarioServico servico) {
        this.servico = servico;
    }

    @Override
    public UserDetails loadUserByUsername(String login) throws UsernameNotFoundException {
        // aceita CPF, e-mail ou idPublico
        var usuario = servico.consultarPorIdPublico(login);
        if (usuario == null) {
            usuario = servico.consultarPorEmail(login);
        }

        if (usuario == null) {
            throw new UsernameNotFoundException("Usuário não encontrado.");
        }
        return new PerfilUsuario(usuario, login);
    }
}