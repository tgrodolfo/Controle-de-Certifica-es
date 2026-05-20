using System.ComponentModel.DataAnnotations;

namespace ControleCertificacoes.DTOs.Certificacao;

public class AtualizarCertificacaoRequest
{
    [Required]
    [MaxLength(255)]
    public string Nome { get; set; } = null!;

    [Required]
    [MaxLength(255)]
    public string Instituicao { get; set; } = null!;

    [Required]
    [MaxLength(255)]
    public string ColaboradorNome { get; set; } = null!;

    [Required]
    [EmailAddress]
    [MaxLength(255)]
    public string ColaboradorEmail { get; set; } = null!;

    [Required]
    public DateOnly DataEmissao { get; set; }

    public DateOnly? DataValidade { get; set; }
}
