package com.scp.scpapi.seguranca.cadastro;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import com.scp.scpapi.usuarios.UsuarioModelo;
import com.scp.scpapi.usuarios.UsuarioServico;
import com.scp.scpapi.usuarios.dto.UsuarioDto;
import com.scp.scpapi.usuarios.enums.ENacionalidade;
import com.scp.scpapi.usuarios.enums.EStatus;
import com.scp.scpapi.usuarios.mapper.UsuarioMapper;
import com.scp.scpapi.usuarios.subclasses.email.EmailDto;
import com.scp.scpapi.usuarios.subclasses.email.EmailService;

import lombok.AllArgsConstructor;

@Service
@AllArgsConstructor
public class CadastroPendenteService {

	private final UsuarioServico usuarioServico;

	private final EmailService emailServico;
	private final UsuarioMapper mapper;

	public UsuarioModelo solicitarCadastro(UsuarioDto usuario) throws Exception {
		validarSolicitacao(usuario);
		var cpf = usuario.brasileiro() != null ? usuario.brasileiro().getCpf() : null;
		var email = usuario.email();
		if ((cpf != null && usuarioServico.consultarPorCpf(cpf) != null) || usuarioServico.consultarPorEmail(email) != null) {
			throw new ResponseStatusException(HttpStatus.CONFLICT, "CPF ou e-mail já cadastrado.");
		}

		return usuarioServico.salvar(usuario);
	}

	public void aprovarCadastro(Long id, String urlApp) {
		var usuario = obterPendente(id);
		usuario.setStatus(EStatus.ATIVO);
		var salvo = usuarioServico.salvarModelo(usuario);
		enviarEmailAprovacao(salvo, urlApp);
	}

	public void reprovarCadastro(Long id, String motivo, String urlApp) {
		var usuario = obterPendente(id);

		var salvo = usuarioServico.salvarModelo(usuario);
		enviarEmailReprovacao(salvo, motivo, urlApp);
		
		// remove o usuario para que ele possa fazer login de novo caso seja necessario
		usuarioServico.remover(id);
		// usuarioRepo.delete(salvo);
	}

	public Page<UsuarioDto> consultar(EStatus status, Pageable paginacao) {
		return usuarioServico.consultarPorStatus(status, paginacao).map(mapper::toDto);
	}

	private UsuarioModelo obterPendente(Long id) {
		var usuario = usuarioServico.consultar(id);
		if (usuario == null) {
			throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Cadastro não encontrado.");
		}
		if (usuario.getStatus() != EStatus.PENDENTE) {
			throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Cadastro já processado.");
		}
		return usuario;
	}

	private void enviarEmailAprovacao(UsuarioModelo usuario, String urlApp) {
		EmailDto mensagem = new EmailDto();
		mensagem.setNomeRemetente(usuario.getNome());
		mensagem.setDestinatario(usuario.getEmail());
		mensagem.setRemetente("ribeiroluis789@gmail.com");
		mensagem.setAssunto("Cadastro aprovado!");
		mensagem.setTexto("Seu cadastro na plataforma SCPP foi aprovado! Acesse a plataforma e faça login. " + urlApp);
		emailServico.sendEmail(mensagem);
	}

	private void enviarEmailReprovacao(UsuarioModelo usuario, String motivo, String urlApp) {
		var motivoFormatado = (motivo == null || motivo.isBlank())
			? "Infelizmente seu cadastro na plataforma SCPP foi reprovado."
			: "Infelizmente seu cadastro na plataforma SCPP foi reprovado pelos seguintes motivos: " + motivo;

		EmailDto mensagem = new EmailDto();
		mensagem.setNomeRemetente(usuario.getNome());
		mensagem.setDestinatario(usuario.getEmail());
		mensagem.setRemetente("ribeiroluis789@gmail.com");
		mensagem.setAssunto("Cadastro reprovado!");
		mensagem.setTexto(motivoFormatado + " Acesse a plataforma e faça um novo cadastro. " + urlApp);
		emailServico.sendEmail(mensagem);
	}

	private void validarSolicitacao(UsuarioDto usuario) {
		if (usuario.nacionalidade() == null) {
			throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Nacionalidade é obrigatória.");
		}
		if (usuario.tipo() == null) {
			throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Tipo de usuário é obrigatório.");
		}
		if (usuario.relacaoUfac() == null) {
			throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Relação com a UFAC é obrigatória.");
		}
		if (usuario.email() == null || usuario.email().isBlank()) {
			throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "E-mail é obrigatório.");
		}
		if (usuario.nacionalidade() == ENacionalidade.BRASILEIRO) {
			var br = usuario.brasileiro();
			if (br == null || br.getCpf() == null || br.getCpf().isBlank()) {
				throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "CPF é obrigatório para brasileiro.");
			}
		}
	}
}
