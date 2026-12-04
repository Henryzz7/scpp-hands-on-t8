package com.scp.scpapi.config.cloud;

import java.io.IOException;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.UUID;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

import com.cloudinary.Cloudinary;
import com.scp.scpapi.projetos.arquivos.ArquivosModelo;
import com.scp.scpapi.projetos.arquivos.ETipoArquivo;

@Service
public class CloudinaryService {

  private final Cloudinary cloudinary;
  private final CloudinaryProperties props;
  private final ArquivosRepository arquivosRepositorio;

  public CloudinaryService(
      Cloudinary cloudinary,
      CloudinaryProperties props,
      ArquivosRepository arquivosRepositorio
  ) {
    this.cloudinary = cloudinary;
    this.props = props;
    this.arquivosRepositorio = arquivosRepositorio;
  }

  @Transactional
  public StoredDocument uploadArquivo(Long projetoId, String nomeProjeto, MultipartFile arquivo, ETipoArquivo tipo) {
    validarArquivo(arquivo);

    substituirArquivoExistenteSeNecessario(projetoId, tipo);

    String resourceType = descobrirResourceType(arquivo);
    String folder = montarFolder(projetoId, nomeProjeto, tipo);
    String uuid = UUID.randomUUID().toString();

    try {
      Map<?, ?> result = cloudinary.uploader().upload(
        arquivo.getBytes(),
        Map.of(
          "resource_type", resourceType,
          "folder", folder,
          "public_id", uuid + ".pdf",
          "use_filename", false,
          "unique_filename", true
        )
      );

      return new StoredDocument(
        (String) result.get("public_id"),
        (String) result.get("secure_url"),
        arquivo.getContentType()
      );

    } catch (IOException e) {
      throw new RuntimeException("Falha ao enviar arquivo para Cloudinary", e);
    }
  }

  public List<StoredDocument> uploadArquivos(Long projetoId, String nomeProjeto, List<MultipartFile> arquivos, ETipoArquivo tipo) {
    validarArquivos(arquivos);

    List<StoredDocument> stored = new ArrayList<>();
    for (MultipartFile arc : arquivos) {
      stored.add(uploadArquivo(projetoId, nomeProjeto, arc, tipo));
    }
    return stored;
  }

  public void deletarArquivo(String publicId, String resourceType) {
    if (publicId == null || publicId.isBlank()) return;

    try {
      cloudinary.uploader().destroy(
        publicId,
        Map.of(
          "resource_type", resourceType,
          "invalidate", true
        )
      );
    } catch (IOException e) {
      throw new RuntimeException("Falha ao excluir arquivo da Cloudinary", e);
    }
  }

  private void substituirArquivoExistenteSeNecessario(Long projetoId, ETipoArquivo tipo) {
    arquivosRepositorio.findByProjetoIdAndTipo(projetoId, tipo)
      .ifPresent(arquivoExistente -> {
        deletarArquivo(arquivoExistente.getPublicId(), "raw");
        arquivosRepositorio.delete(arquivoExistente);
      });
  }

  private void validarArquivos(List<MultipartFile> arquivos) {
    if (arquivos == null || arquivos.isEmpty()) return;
    for (int i = 0; i < arquivos.size(); i++) {
      try {
        validarArquivo(arquivos.get(i));
      } catch (RuntimeException e) {
        throw new IllegalArgumentException("Erro no arquivo (posição " + i + "): " + e.getMessage(), e);
      }
    }
  }

  private String montarFolder(Long projetoId, String nomeProjeto, ETipoArquivo tipo) {
    String base = props.folderBase() + "/" + sanitize(nomeProjeto) + "_" + projetoId;
    String sub = switch (tipo) {
      case COMITE_ETICA -> "comite";
      case AGENCIA_FOMENTO -> "agencia";
      case ANEXO_EXTRA -> "extras";
      case ATA_APROVACAO_CENTRO -> "ata-centro";
    };
    return base + "/" + sub;
  }

  private void validarArquivo(MultipartFile arquivo) {
    if (arquivo == null || arquivo.isEmpty()) {
      throw new IllegalArgumentException("Arquivo vazio");
    }

    long max = 10 * 1024 * 1024;
    if (arquivo.getSize() > max) {
      String nome = arquivo.getOriginalFilename();
      throw new IllegalArgumentException("Arquivo excede 10MB" + (nome != null ? (", nome: " + nome) : ""));
    }
  }

  private String descobrirResourceType(MultipartFile arc) {
    String ct = arc.getContentType();
    if (ct == null) throw new IllegalArgumentException("Content-Type ausente");

    ct = ct.toLowerCase();

    if (ct.startsWith("image/")) return "image";
    if (ct.equals("application/pdf")) return "raw";
    if (ct.equals("application/msword")) return "raw";
    if (ct.equals("application/octet-stream")) return "raw";
    if (ct.equals("application/vnd.openxmlformats-officedocument.wordprocessingml.document")) return "raw";

    throw new IllegalArgumentException("Tipo de arquivo não permitido: " + ct);
  }

  private String sanitize(String nomeProjeto) {
    if (nomeProjeto == null) return "projeto";
    return nomeProjeto.trim()
        .toLowerCase()
        .replaceAll("\\s+", "_")
        .replaceAll("[^a-z0-9_\\-]", "");
  }
}