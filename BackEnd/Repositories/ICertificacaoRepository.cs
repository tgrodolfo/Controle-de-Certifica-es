using ControleCertificacoes.Models;

namespace ControleCertificacoes.Repositories;

public interface ICertificacaoRepository
{
    Task<IEnumerable<Certificacao>> ListarAsync(string? colaborador, string? instituicao);
    Task<Certificacao?> ObterPorIdAsync(Guid id);
    Task AdicionarAsync(Certificacao certificacao);
    Task AtualizarAsync(Certificacao certificacao);
    Task RemoverAsync(Certificacao certificacao);
    Task<IEnumerable<Certificacao>> ListarVencendoAsync(int dias);
}
