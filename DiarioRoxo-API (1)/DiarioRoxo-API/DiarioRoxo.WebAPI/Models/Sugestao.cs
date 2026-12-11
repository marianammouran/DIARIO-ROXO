using System;
using System.Collections.Generic;
using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;
using Microsoft.EntityFrameworkCore;

namespace DiarioRoxo.WebAPI.Models;

public partial class Sugestao
{
    [Key]
    public int IdSugestao { get; set; }

    public int IdUsuario { get; set; }

    [StringLength(150)]
    [Unicode(false)]
    public string Titulo { get; set; } = null!;

    public int? IdAlbum { get; set; }

    [StringLength(500)]
    [Unicode(false)]
    public string? LinkLetra { get; set; }

    [StringLength(500)]
    [Unicode(false)]
    public string? Motivo { get; set; }

    [StringLength(20)]
    [Unicode(false)]
    public string Status { get; set; } = null!;

    [StringLength(500)]
    [Unicode(false)]
    public string? RespostaAdmin { get; set; }

    public int? IdMusica { get; set; }

    [Precision(0)]
    public DateTime DataSugestao { get; set; }

    [Precision(0)]
    public DateTime? DataAnalise { get; set; }

    [ForeignKey("IdAlbum")]
    [InverseProperty("Sugestao")]
    public virtual Album? IdAlbumNavigation { get; set; }

    [ForeignKey("IdMusica")]
    [InverseProperty("Sugestao")]
    public virtual Musica? IdMusicaNavigation { get; set; }

    [ForeignKey("IdUsuario")]
    [InverseProperty("Sugestao")]
    public virtual Usuario IdUsuarioNavigation { get; set; } = null!;
}
