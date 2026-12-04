package com.scp.scpapi.usuarios;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;

// import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import com.scp.scpapi.usuarios.dto.UsuarioDto;
import com.scp.scpapi.usuarios.enums.EPossuiDeficiencia;
// import com.scp.scpapi.usuarios.enums.ENacionalidade;
import com.scp.scpapi.usuarios.enums.EStatus;
import com.scp.scpapi.usuarios.enums.ETipoUsuario;
import com.scp.scpapi.usuarios.mapper.UsuarioMapper;
// import com.scp.scpapi.usuarios.subclasses.BrasileiroUsuario;
// import com.scp.scpapi.usuarios.subclasses.EstrangeiroUsuario;
// import com.scp.scpapi.usuarios.subclasses.MatriculaUsuario;
// import com.scp.scpapi.usuarios.subclasses.TitulacaoMaximaUsuario;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class UsuarioServico {

    private final UsuarioRepositorio repo;
    private final UsuarioMapper mapper;

    public void validacoes() {
        // verifica email
        // verifica cpf
    }

    public UsuarioModelo salvar(UsuarioDto dto) throws Exception {
        try {
            if (dto == null) {
                throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Usuário é obrigatório.");
            }

            // Atualização: preserva campos/relacionamentos quando não enviados no payload.
            if (dto.id() != null) {
                var existente = consultar(dto.id());
                if (existente == null) {
                    throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Usuário não encontrado.");
                }

                if (dto.nome() != null)
                    existente.setNome(dto.nome());
                if (dto.email() != null)
                    existente.setEmail(dto.email());
                if (dto.tipo() != null)
                    existente.setTipo(dto.tipo());
                if (dto.status() != null)
                    existente.setStatus(dto.status());
                if (dto.dataNascimento() != null)
                    existente.setDataNascimento(dto.dataNascimento());
                if (dto.nacionalidade() != null)
                    existente.setNacionalidade(dto.nacionalidade());
                if (dto.vinculo() != null)
                    existente.setVinculo(dto.vinculo());
                if (dto.centroLotacao() != null)
                    existente.setCentroLotacao(dto.centroLotacao());
                if (dto.relacaoUfac() != null)
                    existente.setRelacaoUfac(dto.relacaoUfac());

                if (dto.deficiencia() != null) {
                    existente.setDeficiencia(dto.deficiencia());
                }

                if (dto.descricaoDeficiencia() != null
                        && dto.deficiencia() == EPossuiDeficiencia.PESSOA_COM_DEFICIENCIA) {
                            existente.setDescricaoDeficiencia(dto.descricaoDeficiencia());
                }

                if (dto.senha() != null && !dto.senha().isBlank()) {
                    var passEncoder = new BCryptPasswordEncoder();
                    existente.setSenha(passEncoder.encode(dto.senha()));
                }

                if (dto.matricula() != null) {
                    var matricula = dto.matricula();
                    matricula.setUsuario(existente);
                    existente.setMatricula(matricula);
                }

                if (dto.titulacaoMaxima() != null) {
                    var titulacao = dto.titulacaoMaxima();
                    titulacao.setUsuario(existente);
                    existente.setTitulacao(titulacao);
                }

                if (dto.brasileiro() != null) {
                    var brasileiro = dto.brasileiro();
                    brasileiro.setId(existente.getId());
                    brasileiro.setUsuario(existente);

                    existente.setBrasileiro(brasileiro);
                }

                if (dto.estrangeiro() != null) {
                    var estrangeiro = dto.estrangeiro();
                    estrangeiro.setId(existente.getId());
                    estrangeiro.setUsuario(existente);

                    existente.setEstrangeiro(estrangeiro);

                }

                if (existente.getIdPublico() == null) {
                    existente.criarIdPublico();
                }

                if (existente.getStatus() == null) {
                    existente.setStatus(EStatus.PENDENTE);
                }

                return repo.save(existente);
            }

            // Criação
            var modelo = mapper.toUsuarioModelo(dto);

            if (modelo.getStatus() == null) {
                modelo.setStatus(EStatus.PENDENTE);
            }

            if (modelo.getIdPublico() == null) {
                modelo.criarIdPublico();
            }

            if (dto.senha() != null && !dto.senha().isBlank()) {
                var passEncoder = new BCryptPasswordEncoder();
                var senhaCriptografada = passEncoder.encode(dto.senha());
                modelo.setSenha(senhaCriptografada);
            } else {
                throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Senha é obrigatória.");
            }

            // Desanexa relações dependentes para salvar o pai primeiro
            var matricula = modelo.getMatricula();
            var titulacao = modelo.getTitulacao();
            var brasileiro = modelo.getBrasileiro();
            var estrangeiro = modelo.getEstrangeiro();

            modelo.setMatricula(null);
            modelo.setTitulacao(null);
            modelo.setBrasileiro(null);
            modelo.setEstrangeiro(null);

            // Salva pai para gerar id
            modelo = repo.save(modelo);

            // Reanexa filhos com o id do pai
            if (matricula != null) {
                matricula.setUsuario(modelo);
                modelo.setMatricula(matricula);
            }
            if (titulacao != null) {
                titulacao.setUsuario(modelo);
                modelo.setTitulacao(titulacao);
            }
            if (brasileiro != null) {
                brasileiro.setId(modelo.getId());
                brasileiro.setUsuario(modelo);
                modelo.setBrasileiro(brasileiro);
            }
            if (estrangeiro != null) {
                estrangeiro.setId(modelo.getId());
                estrangeiro.setUsuario(modelo);
                modelo.setEstrangeiro(estrangeiro);
            }

            return repo.save(modelo);
        } catch (ResponseStatusException e) {
            throw e;
        } catch (Exception e) {
            throw new Exception("Erro ao salvar: " + e.getMessage(), e);
        }
    }

    public UsuarioModelo consultarPorIdPublico(String idPublico) {
        return repo.consultarPorIdPulico(idPublico);
    }

    public UsuarioModelo salvarModelo(UsuarioModelo usuario) {
        return repo.save(usuario);
    }

    public UsuarioModelo consultar(Long id) {
        return repo.findById(id).orElse(null);
    }

    public UsuarioModelo consultarPorCpf(String cpf) {
        if (cpf != null) {
            cpf = cpf.trim();
        }
        return repo.consultarPorCpf(cpf);
    }

    public UsuarioModelo consultarPorEmail(String email) {
        if (email != null) {
            email = email.trim();
        }
        return repo.consultarPorEmail(email);
    }

    public Page<UsuarioModelo> consultar(String termoBusca, Pageable paginacao) {
        if (termoBusca != null && !termoBusca.isBlank()) {
            termoBusca = termoBusca.trim();
        }
        return repo.consultar(termoBusca, paginacao);
    }

    // validar o usuario (somente quem tem hole gestor)
    public void validarUsuario(Long id) {
        UsuarioModelo usuario = repo.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Usuário não encontrado"));

        if (usuario.getStatus() == EStatus.ATIVO) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Usuário já está validado");
        }

        if (usuario.getStatus() != EStatus.PENDENTE) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Usuário não está em estado pendente");
        }
        usuario.setStatus(EStatus.ATIVO);

        // cria o id publico
        usuario.criarIdPublico();

        repo.save(usuario);
    }

    public Page<UsuarioModelo> consultarPorStatus(EStatus status, Pageable paginacao) {
        return repo.consultarPorStatus(status, paginacao);
    }

    public void remover(Long id) {
        UsuarioModelo usuario = consultar(id);
        if (usuario == null) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Usuario nao encontrado");
        }

        if (usuario.getTipo() == ETipoUsuario.CENTRO_LOTACAO) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN,
                    "Nao e permitido remover um usuario do tipo Centro");
        }

        repo.deleteById(id);
    }
}
