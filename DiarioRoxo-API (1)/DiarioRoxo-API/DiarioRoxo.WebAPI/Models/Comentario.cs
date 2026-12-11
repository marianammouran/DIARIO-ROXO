using System;
using System.Collections.Generic;
using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;
using Microsoft.EntityFrameworkCore;

namespace DiarioRoxo.WebAPI.Models;

public partial class Comentario
{
    [Key]
    public int IdComentario { get; set; }

    public int IdMusica { get; set; }

    public int IdUsuario { get; set; }

    [StringLength(500)]
    [Unicode(false)]
    public string Texto { get; set; } = null!;

    [Precision(0)]
    public DateTime DataComentario { get; set; }

    [ForeignKey("IdMusica")]
    [InverseProperty("Comentario")]
    public virtual Musica IdMusicaNavigation { get; set; } = null!;

    [ForeignKey("IdUsuario")]
    [InverseProperty("Comentario")]
    public virtual Usuario IdUsuarioNavigation { get; set; } = null!;
}
