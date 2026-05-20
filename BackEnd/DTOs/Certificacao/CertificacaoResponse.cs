using ControleCertificacoes.Enums;

namespace ControleCertificacoes.DTOs.Certificacao;

public class CertificacaoResponse
{
    public Guid Id { get; set; }
    public string Nome { get; set; } = null!;
    public string Instituicao { get; set; } = null!;
    public string ColaboradorNome { get; set; } = null!;
    public string ColaboradorEmail { get; set; } = null!;
    public DateOnly DataEmissao { get; set; }
    public DateOnly? DataValidade { get; set; }
    public string? CaminhoAnexo { get; set; }
    public StatusValidade StatusValidade { get; set; }
    public int? DiasParaVencer { get; set; }
    public DateTime CriadoEm { get; set; }
    public DateTime AtualizadoEm { get; set; }
}
