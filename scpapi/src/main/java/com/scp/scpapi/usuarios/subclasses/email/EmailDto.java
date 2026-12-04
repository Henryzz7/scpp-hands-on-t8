package com.scp.scpapi.usuarios.subclasses.email;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import lombok.Data;

@Data
public class EmailDto {
    
    @NotBlank
    private String nomeRemetente;

    @NotBlank
    @Email
    private String destinatario;

    @NotBlank
    @Email
    private String remetente;

    @NotBlank
    private String assunto;

    @NotBlank
    private String texto;


}
