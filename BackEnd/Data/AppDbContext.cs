using ControleCertificacoes.Models;
using Microsoft.EntityFrameworkCore;

namespace ControleCertificacoes.Data;

// ConnectionStrings:DefaultConnection em appsettings.Development.json (não versionado).
// Variáveis: Server, Port, Database, User, Password — ajuste conforme seu MySQL local.
public class AppDbContext : DbContext
{
    public AppDbContext(DbContextOptions<AppDbContext> options) : base(options)
    {
    }

    public DbSet<Certificacao> Certificacoes => Set<Certificacao>();

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        modelBuilder.HasCharSet("utf8mb4");
        modelBuilder.UseCollation("utf8mb4_unicode_ci");

        modelBuilder.Entity<Certificacao>(entity =>
        {
            entity.ToTable("certificacoes", tb =>
            {
                tb.HasComment("Registros de certificações profissionais de colaboradores");
                tb.HasCheckConstraint("chk_email_formato", "colaborador_email LIKE '%@%.%'");
            });

            entity.HasKey(e => e.Id);
            entity.Property(e => e.Id)
                .HasColumnName("id")
                .HasColumnType("char(36)")
                .IsRequired();

            entity.Property(e => e.Nome)
                .HasColumnName("nome")
                .HasMaxLength(255)
                .IsRequired();

            entity.Property(e => e.Instituicao)
                .HasColumnName("instituicao")
                .HasMaxLength(255)
                .IsRequired();

            entity.Property(e => e.ColaboradorNome)
                .HasColumnName("colaborador_nome")
                .HasMaxLength(255)
                .IsRequired();

            entity.Property(e => e.ColaboradorEmail)
                .HasColumnName("colaborador_email")
                .HasMaxLength(255)
                .IsRequired();

            entity.Property(e => e.DataEmissao)
                .HasColumnName("data_emissao")
                .HasColumnType("date")
                .IsRequired();

            entity.Property(e => e.DataValidade)
                .HasColumnName("data_validade")
                .HasColumnType("date");

            entity.Property(e => e.CaminhoAnexo)
                .HasColumnName("caminho_anexo")
                .HasMaxLength(500);

            entity.Property(e => e.Ativo)
                .HasColumnName("ativo")
                .HasColumnType("tinyint(1)")
                .HasDefaultValue(true)
                .IsRequired();

            entity.Property(e => e.CriadoEm)
                .HasColumnName("criado_em")
                .HasColumnType("datetime")
                .HasDefaultValueSql("CURRENT_TIMESTAMP")
                .ValueGeneratedOnAdd()
                .IsRequired();

            entity.Property(e => e.AtualizadoEm)
                .HasColumnName("atualizado_em")
                .HasColumnType("datetime")
                .HasDefaultValueSql("CURRENT_TIMESTAMP")
                .ValueGeneratedOnAddOrUpdate()
                .IsRequired();

            entity.HasIndex(e => e.ColaboradorNome)
                .HasDatabaseName("idx_certificacoes_colaborador_nome");

            entity.HasIndex(e => e.Instituicao)
                .HasDatabaseName("idx_certificacoes_instituicao");

            entity.HasIndex(e => e.DataValidade)
                .HasDatabaseName("idx_certificacoes_data_validade");

            entity.HasIndex(e => e.Ativo)
                .HasDatabaseName("idx_certificacoes_ativo");
        });
    }
}
