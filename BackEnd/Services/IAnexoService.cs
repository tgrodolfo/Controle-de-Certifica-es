using ControleCertificacoes.DTOs.Certificacao;

namespace ControleCertificacoes.Services;

public interface IAnexoService
{
    Task<CertificacaoResponse> SalvarAnexoAsync(Guid id, IFormFile arquivo);
    Task<(Stream stream, string contentType, string fileName)> ObterAnexoAsync(Guid id);
    Task RemoverAnexoAsync(Guid id);
}
