package com.scp.scpapi.projetos;

import java.util.ArrayList;
import java.util.List;
import java.util.Set;
import java.util.stream.Collectors;

import org.springframework.stereotype.Component;

import com.scp.scpapi.membros.MembrosDto;
import com.scp.scpapi.membros.MembrosMapper;
import com.scp.scpapi.ods.Ods;
import com.scp.scpapi.ods.OdsDto;
import com.scp.scpapi.ods.OdsMapper;
import com.scp.scpapi.projetos.dto.ArquivoDto;
import com.scp.scpapi.projetos.dto.ComFinanciamentoDto;
import com.scp.scpapi.projetos.dto.ProjetoDto;
import com.scp.scpapi.projetos.dto.SemFinanciamentoDto;
import com.scp.scpapi.projetos.tipos_projeto.ComFinanciamento;
import com.scp.scpapi.projetos.tipos_projeto.SemFinanciamento;

@Component
public class ProjetoMapper {

	private final OdsMapper odsMapper;
	private final MembrosMapper memMapper;

	public ProjetoMapper(OdsMapper odsMapper, MembrosMapper memMapper) {
		this.odsMapper = odsMapper;
		this.memMapper = memMapper;
	}

	public ProjetoModelo toModelo(ProjetoDto dto) {
		if (dto == null)
			return null;

		ProjetoModelo m = new ProjetoModelo();
		m.setId(dto.id());
		m.setTitulo(dto.titulo());
		m.setDataInicio(dto.dataInicio());
		m.setDataFim(dto.dataFim());
		m.setCentroLotacao(dto.centroLotacao());
		m.setProgramaPos(dto.programaPos());
		m.setCoordenadorId(dto.coordenadorId());
		m.setTipo(dto.tipo());
		m.setStatus(dto.status());
		m.setFeedback(dto.feedback());
		m.setTipoFinanciamento(dto.tipoFinanciamento());
		m.setEdital(dto.edital());

		// inserir a relação com os anexos adicionais e o comite

		// Configura o projeto pai se tiver
		if (dto.projetoPaiId() != null) {
			ProjetoModelo pai = new ProjetoModelo();
			pai.setId(dto.projetoPaiId());
			m.setProjetoPai(pai);
		}

		if (dto.membros() != null) {
			m.setMembros(new ArrayList<>());
		}

		// Mapeia dados Com Financiamento
		if (dto.dadosComFinanciamento() != null) {
			ComFinanciamento cf = new ComFinanciamento();
			cf.setId(dto.dadosComFinanciamento().id());
			cf.setResumo(dto.dadosComFinanciamento().resumo());
			cf.setAgenciaFinanciadora(dto.dadosComFinanciamento().agenciaFinanciadora());
			cf.setValorFomento(dto.dadosComFinanciamento().valorFinanciamento());
			cf.setPalavrasChave(dto.dadosComFinanciamento().palavrasChave());
			m.setComFinanciamento(cf);
		}

		// Mapeia dados Sem Financiamento
		if (dto.dadosSemFinanciamento() != null) {
			SemFinanciamento sf = new SemFinanciamento();
			sf.setId(dto.dadosSemFinanciamento().id());
			sf.setResumo(dto.dadosSemFinanciamento().resumo());
			sf.setIntroducao(dto.dadosSemFinanciamento().introducao());
			sf.setObjetivos(dto.dadosSemFinanciamento().objetivos());
			sf.setMetodologia(dto.dadosSemFinanciamento().metodologia());
			sf.setResultados(dto.dadosSemFinanciamento().resultados());
			sf.setParceria(dto.dadosSemFinanciamento().parcerias());
			sf.setReferencia(dto.dadosSemFinanciamento().referencias());
			sf.setPalavrasChave(dto.dadosSemFinanciamento().palavrasChave());
			m.setSemFinanciamento(sf);
		}

		if (dto.ods() != null) {
			Set<Ods> setOds = dto.ods().stream()
					.map(item -> {
						Ods novaOds = new Ods();
						novaOds.setId(item.id());
						return novaOds;
					})
					.collect(Collectors.toSet());
			m.setOds(setOds);
		}
		m.setIncluiPcd(dto.incluiPcd());

		return m;
	}

	public ProjetoDto toDto(ProjetoModelo m) {
		if (m == null)
			return null;

		List<OdsDto> odsDto = (m.getOds() != null)
				? m.getOds().stream().map(odsMapper::toDto).toList()
				: null;

		List<MembrosDto> membrosDto = (m.getMembros() != null)
				? m.getMembros().stream().distinct().map(memMapper::toDto).toList()
				: null;

		List<ArquivoDto> arquivosDto = (m.getArquivos() != null && !m.getArquivos().isEmpty())
				? m.getArquivos().stream()
						.map(arquivo -> new ArquivoDto(arquivo.getId(), arquivo.getUrl(), arquivo.getTipo()))
						.toList()
				: null;

		ComFinanciamentoDto comDto = null;
		if (m.getComFinanciamento() != null) {
			comDto = new ComFinanciamentoDto(
					m.getComFinanciamento().getId(),
					m.getComFinanciamento().getResumo(),
					m.getComFinanciamento().getAgenciaFinanciadora(),
					m.getComFinanciamento().getValorFomento(),
					m.getComFinanciamento().getPalavrasChave());
		}

		SemFinanciamentoDto semDto = null;
		if (m.getSemFinanciamento() != null) {
			semDto = new SemFinanciamentoDto(
					m.getSemFinanciamento().getId(),
					m.getSemFinanciamento().getResumo(),
					m.getSemFinanciamento().getIntroducao(),
					m.getSemFinanciamento().getObjetivos(),
					m.getSemFinanciamento().getMetodologia(),
					m.getSemFinanciamento().getResultados(),
					m.getSemFinanciamento().getParceria(),
					m.getSemFinanciamento().getReferencia(),
					m.getSemFinanciamento().getPalavrasChave());
		}

		Long projetoPaiId = (m.getProjetoPai() != null) ? m.getProjetoPai().getId() : null;

		return new ProjetoDto(
				m.getId(),
				m.getTitulo(),
				m.getDataInicio(),
				m.getDataFim(),
				m.getCentroLotacao(),
				m.getProgramaPos(),
				m.getCoordenadorId(),
				projetoPaiId,
				m.getTipo(),
				m.getStatus(),
				m.getFeedback(),
				m.getTipoFinanciamento(),
				comDto,
				semDto,
				odsDto,
				membrosDto,
				arquivosDto,
				m.getEdital(),
				m.isIncluiPcd());
	}
}
