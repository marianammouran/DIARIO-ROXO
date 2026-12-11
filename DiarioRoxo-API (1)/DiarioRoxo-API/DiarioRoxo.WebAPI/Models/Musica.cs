using System;
using System.Collections.Generic;
using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;
using System.Text.Json.Serialization;
using Microsoft.EntityFrameworkCore;

namespace DiarioRoxo.WebAPI.Models;

[Index("IdAlbum", "NumeroFaixa", Name = "UQ_Musica_Album_Faixa", IsUnique = true)]
[Index("IdAlbum", "Titulo", Name = "UQ_Musica_Album_Titulo", IsUnique = true)]
public partial class Musica
{
    [Key]
    public int IdMusica { get; set; }

    [StringLength(150)]
    [Unicode(false)]
    public string Titulo { get; set; } = null!;

    public int IdAlbum { get; set; }

    public int IdGenero { get; set; }

    public int NumeroFaixa { get; set; }

    public DateOnly DataLancamento { get; set; }

    public int Duracao { get; set; }

    [StringLength(500)]
    [Unicode(false)]
    public string? ImagemCapa { get; set; }

    [StringLength(1000)]
    [Unicode(false)]
    public string? Descricao { get; set; }

    /// <summary>Segundo em que o refrão começa (ex.: 45 = 0:45).</summary>
    public int? InicioRefrao { get; set; }

    /// <summary>Link para a letra em um site licenciado (a letra não fica no banco).</summary>
    [StringLength(500)]
    [Unicode(false)]
    public string? LinkLetra { get; set; }

    [ForeignKey("IdAlbum")]
    [InverseProperty("Musica")]
    public virtual Album IdAlbumNavigation { get; set; } = null!;

    [ForeignKey("IdGenero")]
    [InverseProperty("Musica")]
    public virtual Genero IdGeneroNavigation { get; set; } = null!;

    // [JsonIgnore] adicionado manualmente após o Scaffold (evita ciclo na serialização)
    [JsonIgnore]
    [InverseProperty("IdMusicaNavigation")]
    public virtual ICollection<Comentario> Comentario { get; set; } = new List<Comentario>();

    [JsonIgnore]
    [InverseProperty("IdMusicaNavigation")]
    public virtual ICollection<Sugestao> Sugestao { get; set; } = new List<Sugestao>();
}
