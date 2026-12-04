package com.scp.scpapi.projetos.dto;

import java.time.LocalDate;
import java.util.List;

import com.fasterxml.jackson.annotation.JsonFormat;
import com.fasterxml.jackson.annotation.JsonInclude;
import com.scp.scpapi.membros.MembrosDto;
import com.scp.scpapi.ods.OdsDto;
import com.scp.scpapi.projetos.Enum.EFinanciamento;
import com.scp.scpapi.projetos.Enum.EStatusProjeto;
import com.scp.scpapi.projetos.Enum.ETipoProjeto;

@JsonInclude(JsonInclude.Include.NON_NULL)
public record ProjetoDto(
		Long id,
		String titulo,

		@JsonFormat(shape = JsonFormat.Shape.STRING, pattern = "yyyy-MM-dd", timezone = "America/Rio_Branco") LocalDate dataInicio,

		@JsonFormat(shape = JsonFormat.Shape.STRING, pattern = "yyyy-MM-dd", timezone = "America/Rio_Branco") LocalDate dataFim,

		String centroLotacao,
		String programaPos,
		Long coordenadorId,
		Long projetoPaiId,
		ETipoProjeto tipo,
		EStatusProjeto status,
		String feedback,

		EFinanciamento tipoFinanciamento,

		ComFinanciamentoDto dadosComFinanciamento,
		SemFinanciamentoDto dadosSemFinanciamento,

		List<OdsDto> ods,
		List<MembrosDto> membros,
		List<ArquivoDto> arquivos,

		Long edital,
		boolean incluiPcd) {
}
