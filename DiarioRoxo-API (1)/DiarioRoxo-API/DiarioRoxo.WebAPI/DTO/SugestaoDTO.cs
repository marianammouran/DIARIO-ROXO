using System.ComponentModel.DataAnnotations;
using DiarioRoxo.WebAPI.Models;

namespace DiarioRoxo.WebAPI.DTO;

/// <summary>Sugestão de música enviada por um fã. Só entra no catálogo depois que o administrador aprova.</summary>
public class SugestaoDTO
{
    [Required(ErrorMessage = "Informe o título da música.")]
    [StringLength(150, ErrorMessage = "O título deve ter no máximo 150 caracteres.")]
    public string Titulo { get; set; } = string.Empty;

    /// <summary>Álbum da música, se o fã souber (opcional).</summary>
    [Range(1, int.MaxValue, ErrorMessage = "Informe um álbum válido.")]
    public int? IdAlbum { get; set; }

    [StringLength(500, ErrorMessage = "O link deve ter no máximo 500 caracteres.")]
    [Url(ErrorMessage = "Informe um link válido (começando com http:// ou https://).")]
    public string? LinkLetra { get; set; }

    /// <summary>Por que essa música deveria entrar no Diário Roxo (opcional).</summary>
    [StringLength(500, ErrorMessage = "O motivo deve ter no máximo 500 caracteres.")]
    public string? Motivo { get; set; }
}

/// <summary>
/// Aprovação: o administrador confere/completa os dados da música (mesmos campos do cadastro de música)
/// e pode deixar uma resposta para o fã.
/// </summary>
public class AprovarSugestaoDTO : MusicaDTO
{
    [StringLength(500, ErrorMessage = "A resposta deve ter no máximo 500 caracteres.")]
    public string? RespostaAdmin { get; set; }
}

/// <summary>Recusa: a resposta explica o motivo para o fã.</summary>
public class RecusarSugestaoDTO
{
    [Required(ErrorMessage = "Explique para o fã por que a sugestão foi recusada.")]
    [StringLength(500, ErrorMessage = "A resposta deve ter no máximo 500 caracteres.")]
    public string RespostaAdmin { get; set; } = string.Empty;
}

public record SugestaoRespostaDTO(
    int IdSugestao,
    int IdUsuario,
    string NomeUsuario,
    string Titulo,
    int? IdAlbum,
    string? NomeAlbum,
    string? LinkLetra,
    string? Motivo,
    string Status,
    string? RespostaAdmin,
    int? IdMusica,
    DateTime DataSugestao,
    DateTime? DataAnalise)
{
    public static SugestaoRespostaDTO Converter(Sugestao sugestao) => new(
        sugestao.IdSugestao,
        sugestao.IdUsuario,
        sugestao.IdUsuarioNavigation?.Nome ?? "Fã",
        sugestao.Titulo,
        sugestao.IdAlbum,
        sugestao.IdAlbumNavigation?.Nome,
        sugestao.LinkLetra,
        sugestao.Motivo,
        sugestao.Status,
        sugestao.RespostaAdmin,
        sugestao.IdMusica,
        sugestao.DataSugestao,
        sugestao.DataAnalise);
}
