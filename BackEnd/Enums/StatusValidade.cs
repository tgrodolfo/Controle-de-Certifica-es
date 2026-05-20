namespace ControleCertificacoes.Enums;

/// <summary>
/// Status de validade calculado dinamicamente a partir de <c>DataValidade</c> e a data atual (RN-02).
/// </summary>
public enum StatusValidade
{
    /// <summary>
    /// DataValidade é nula ou DataValidade &gt; hoje + 30 dias.
    /// </summary>
    Vigente,

    /// <summary>
    /// DataValidade &gt;= hoje e DataValidade &lt;= hoje + 30 dias.
    /// </summary>
    VencendoEmBreve,

    /// <summary>
    /// DataValidade &lt; hoje.
    /// </summary>
    Vencida
}
