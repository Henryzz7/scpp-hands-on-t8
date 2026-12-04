package com.scp.scpapi.seguranca;

import com.fasterxml.jackson.annotation.JsonAlias;

import lombok.Data;

@Data
public class CredenciaisLogin {
    @JsonAlias({ "login", "email" })
    private String login;
    private String senha;

    public CredenciaisLogin() {
    }
}