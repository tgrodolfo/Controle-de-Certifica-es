using ControleCertificacoes.DTOs.Certificacao;

namespace ControleCertificacoes.Services;

public interface ICertificacaoService
{
    Task<CertificacaoResponse> CriarAsync(CriarCertificacaoRequest request);
    Task<IEnumerable<CertificacaoResponse>> ListarAsync(FiltroCertificacaoRequest filtro);
    Task<CertificacaoResponse> ObterPorIdAsync(Guid id);
    Task<CertificacaoResponse> AtualizarAsync(Guid id, AtualizarCertificacaoRequest request);
    Task RemoverAsync(Guid id);
    Task<IEnumerable<CertificacaoResponse>> ListarVencendoAsync(int dias);
}
