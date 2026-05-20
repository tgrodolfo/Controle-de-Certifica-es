using ControleCertificacoes.Enums;

namespace ControleCertificacoes.DTOs.Certificacao;

public class FiltroCertificacaoRequest
{
    public string? Colaborador { get; set; }
    public string? Instituicao { get; set; }
    public StatusValidade? Status { get; set; }
}
