package com.scp.scpapi.usuarios.dto;

import java.time.LocalDate;

import com.fasterxml.jackson.annotation.JsonInclude;
import com.scp.scpapi.usuarios.enums.ENacionalidade;
import com.scp.scpapi.usuarios.enums.EPossuiDeficiencia;
import com.scp.scpapi.usuarios.enums.ERelacaoUfacUsuario;
import com.scp.scpapi.usuarios.enums.EStatus;
import com.scp.scpapi.usuarios.enums.ETipoUsuario;
import com.scp.scpapi.usuarios.enums.EVinculo;
import com.scp.scpapi.usuarios.subclasses.BrasileiroUsuario;
import com.scp.scpapi.usuarios.subclasses.EstrangeiroUsuario;
import com.scp.scpapi.usuarios.subclasses.MatriculaUsuario;
import com.scp.scpapi.usuarios.subclasses.TitulacaoMaximaUsuario;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;

/*
{
	"id": 2,
	"nome": "María García López",
	"email": "maria.garcia@example.com",
	"senha": "123456",
	"tipo": "COLABORADOR",
	"dataNascimento": "1988-03-22",
	"nacionalidade": "ESTRANGEIRO",
	"relacaoUfac": "EXTERNO",
	"brasileiro": {
		"cpf": "752-255-654-80"
	},
	"estrangeiro": {
		"passport": "ABC123456",
		"pais": "ESPANHA"
	}
}
*/

@JsonInclude(JsonInclude.Include.NON_NULL)
public record UsuarioDto(
		Long id,
		String nome,
		@Email String email,
		@NotBlank String senha,
		String idPublico,
		ETipoUsuario tipo,
		EStatus status,
		LocalDate dataNascimento,
		ENacionalidade nacionalidade,
		EVinculo vinculo,
		String centroLotacao,
		ERelacaoUfacUsuario relacaoUfac,
				
		EPossuiDeficiencia deficiencia,
		String descricaoDeficiencia,
				
		BrasileiroUsuario brasileiro,
		EstrangeiroUsuario estrangeiro,
		MatriculaUsuario matricula,
		TitulacaoMaximaUsuario titulacaoMaxima
//
) {

}
