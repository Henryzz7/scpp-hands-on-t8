package com.scp.scpapi.seguranca.resetPassword;

import lombok.Data;
import jakarta.validation.constraints.NotBlank;

@Data
public class PasswordDto {
    @NotBlank(message = "Nova senha é obrigatória")
    private String senhaNova;

    @NotBlank
    private String token;
}
