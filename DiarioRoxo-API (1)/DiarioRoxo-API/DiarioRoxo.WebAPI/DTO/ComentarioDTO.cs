using System.ComponentModel.DataAnnotations;
using DiarioRoxo.WebAPI.Models;

namespace DiarioRoxo.WebAPI.DTO;

/// <summary>Novo comentário de um fã em uma música.</summary>
public class ComentarioDTO
{
    [Range(1, int.MaxValue, ErrorMessage = "Informe uma música válida.")]
    public int IdMusica { get; set; }

    [Required(ErrorMessage = "Escreva o comentário.")]
    [StringLength(500, MinimumLength = 2, ErrorMessage = "O comentário deve ter entre 2 e 500 caracteres.")]
    public string Texto { get; set; } = string.Empty;
}

/// <summary>Edição do texto de um comentário (somente o autor).</summary>
public class ComentarioAtualizacaoDTO
{
    [Required(ErrorMessage = "Escreva o comentário.")]
    [StringLength(500, MinimumLength = 2, ErrorMessage = "O comentário deve ter entre 2 e 500 caracteres.")]
    public string Texto { get; set; } = string.Empty;
}

public record ComentarioRespostaDTO(int IdComentario, int IdMusica, string? TituloMusica, int IdUsuario, string NomeUsuario, string Texto, DateTime DataComentario)
{
    public static ComentarioRespostaDTO Converter(Comentario comentario) => new(
        comentario.IdComentario,
        comentario.IdMusica,
        comentario.IdMusicaNavigation?.Titulo,
        comentario.IdUsuario,
        comentario.IdUsuarioNavigation?.Nome ?? "Fã",
        comentario.Texto,
        comentario.DataComentario);
}
