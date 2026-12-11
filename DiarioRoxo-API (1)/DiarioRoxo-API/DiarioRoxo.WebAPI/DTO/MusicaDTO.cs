using System.ComponentModel.DataAnnotations;

namespace DiarioRoxo.WebAPI.DTO;

public class MusicaDTO : IValidatableObject
{
    [Required(ErrorMessage = "O título da música é obrigatório.")]
    [StringLength(150, ErrorMessage = "O título deve ter no máximo 150 caracteres.")]
    public string Titulo { get; set; } = string.Empty;

    [Range(1, int.MaxValue, ErrorMessage = "Informe um álbum válido.")]
    public int IdAlbum { get; set; }

    [Range(1, int.MaxValue, ErrorMessage = "Informe um gênero válido.")]
    public int IdGenero { get; set; }

    [Range(1, 999, ErrorMessage = "O número da faixa deve estar entre 1 e 999.")]
    public int NumeroFaixa { get; set; }

    [Required(ErrorMessage = "A data de lançamento é obrigatória.")]
    public DateOnly? DataLancamento { get; set; }

    /// <summary>Duração em segundos.</summary>
    [Range(1, 36000, ErrorMessage = "A duração (em segundos) deve ser positiva.")]
    public int Duracao { get; set; }

    [StringLength(500, ErrorMessage = "A URL da imagem deve ter no máximo 500 caracteres.")]
    public string? ImagemCapa { get; set; }

    [StringLength(1000, ErrorMessage = "A descrição deve ter no máximo 1000 caracteres.")]
    public string? Descricao { get; set; }

    /// <summary>Segundo em que o refrão começa (opcional). Ex.: 45 = 0:45.</summary>
    [Range(0, 36000, ErrorMessage = "O início do refrão (em segundos) não pode ser negativo.")]
    public int? InicioRefrao { get; set; }

    /// <summary>Link da letra em um site licenciado (opcional). A letra não é copiada para o banco.</summary>
    [StringLength(500, ErrorMessage = "O link da letra deve ter no máximo 500 caracteres.")]
    [Url(ErrorMessage = "Informe um link válido (começando com http:// ou https://).")]
    public string? LinkLetra { get; set; }

    public virtual IEnumerable<ValidationResult> Validate(ValidationContext validationContext)
    {
        if (InicioRefrao is { } inicio && inicio >= Duracao)
            yield return new ValidationResult(
                "O início do refrão precisa ser menor que a duração da música.",
                new[] { nameof(InicioRefrao) });


        if (DataLancamento is { } data && (data.Year < 1900 || data > DateOnly.FromDateTime(DateTime.Today).AddYears(1)))
            yield return new ValidationResult(
                "A data de lançamento deve estar entre 1900 e o próximo ano.",
                new[] { nameof(DataLancamento) });
    }
}
