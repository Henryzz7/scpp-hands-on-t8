package com.scp.scpapi.seguranca;

import java.util.Arrays;
import java.util.Collection;

import org.springframework.security.core.GrantedAuthority;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.userdetails.UserDetails;

import com.scp.scpapi.usuarios.UsuarioModelo;

public class PerfilUsuario implements UserDetails{
    
    private final UsuarioModelo usuario;
    private final String loginInformado;

    public PerfilUsuario(UsuarioModelo usuario, String loginInformado) {
        this.usuario = usuario;
        this.loginInformado = loginInformado;
    }

    @Override
    public Collection<? extends GrantedAuthority> getAuthorities() {
        var autorizacao = new SimpleGrantedAuthority("ROLE_" + usuario.getTipo().name());
        return Arrays.asList(autorizacao);
    }

    @Override
    public String getPassword() {
        return usuario.getSenha();
    }

    @Override
    public String getUsername() {

        // verifica se há somente digitos de 0-9
        boolean loginCpf = loginInformado != null && loginInformado.matches("\\d+");
        if (loginCpf && usuario.getBrasileiro() != null) {
            return usuario.getBrasileiro().getCpf();
        }
        return usuario.getEmail();
    }

    @Override
    public boolean isEnabled() {
        return usuario.getStatus().toString().equals("ATIVO");
    }
}