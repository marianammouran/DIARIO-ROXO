using System;
using System.Collections.Generic;
using DiarioRoxo.WebAPI.Models;
using Microsoft.EntityFrameworkCore;

namespace DiarioRoxo.WebAPI.Context;

public partial class DiarioRoxoDbContext : DbContext
{
    public DiarioRoxoDbContext()
    {
    }

    public DiarioRoxoDbContext(DbContextOptions<DiarioRoxoDbContext> options)
        : base(options)
    {
    }

    public virtual DbSet<Album> Album { get; set; }

    public virtual DbSet<Comentario> Comentario { get; set; }

    public virtual DbSet<Genero> Genero { get; set; }

    public virtual DbSet<Musica> Musica { get; set; }

    public virtual DbSet<Sugestao> Sugestao { get; set; }

    public virtual DbSet<Usuario> Usuario { get; set; }

    protected override void OnConfiguring(DbContextOptionsBuilder optionsBuilder)
        => optionsBuilder.UseSqlServer("Name=ConnectionStrings:DefaultConnection");

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        modelBuilder.Entity<Album>(entity =>
        {
            entity.HasKey(e => e.IdAlbum).HasName("PK_Album");
        });

        modelBuilder.Entity<Comentario>(entity =>
        {
            entity.HasKey(e => e.IdComentario).HasName("PK_Comentario");

            entity.Property(e => e.DataComentario).HasDefaultValueSql("(sysdatetime())");

            entity.HasOne(d => d.IdMusicaNavigation).WithMany(p => p.Comentario)
                .OnDelete(DeleteBehavior.Cascade)
                .HasConstraintName("FK_Comentario_Musica");

            entity.HasOne(d => d.IdUsuarioNavigation).WithMany(p => p.Comentario)
                .OnDelete(DeleteBehavior.ClientSetNull)
                .HasConstraintName("FK_Comentario_Usuario");
        });

        modelBuilder.Entity<Genero>(entity =>
        {
            entity.HasKey(e => e.IdGenero).HasName("PK_Genero");
        });

        modelBuilder.Entity<Musica>(entity =>
        {
            entity.HasKey(e => e.IdMusica).HasName("PK_Musica");

            entity.HasOne(d => d.IdAlbumNavigation).WithMany(p => p.Musica)
                .OnDelete(DeleteBehavior.ClientSetNull)
                .HasConstraintName("FK_Musica_Album");

            entity.HasOne(d => d.IdGeneroNavigation).WithMany(p => p.Musica)
                .OnDelete(DeleteBehavior.ClientSetNull)
                .HasConstraintName("FK_Musica_Genero");
        });

        modelBuilder.Entity<Sugestao>(entity =>
        {
            entity.HasKey(e => e.IdSugestao).HasName("PK_Sugestao");

            entity.Property(e => e.DataSugestao).HasDefaultValueSql("(sysdatetime())");
            entity.Property(e => e.Status).HasDefaultValue("Pendente");

            entity.HasOne(d => d.IdAlbumNavigation).WithMany(p => p.Sugestao)
                .OnDelete(DeleteBehavior.SetNull)
                .HasConstraintName("FK_Sugestao_Album");

            entity.HasOne(d => d.IdMusicaNavigation).WithMany(p => p.Sugestao)
                .OnDelete(DeleteBehavior.SetNull)
                .HasConstraintName("FK_Sugestao_Musica");

            entity.HasOne(d => d.IdUsuarioNavigation).WithMany(p => p.Sugestao)
                .OnDelete(DeleteBehavior.ClientSetNull)
                .HasConstraintName("FK_Sugestao_Usuario");
        });

        modelBuilder.Entity<Usuario>(entity =>
        {
            entity.HasKey(e => e.IdUsuario).HasName("PK_Usuario");

            entity.ToTable(tb => tb.HasTrigger("TR_UsuarioSoftDelete"));

            entity.Property(e => e.Ativo).HasDefaultValue(true);
            entity.Property(e => e.DataCadastro).HasDefaultValueSql("(sysdatetime())");
        });

        OnModelCreatingPartial(modelBuilder);
    }

    partial void OnModelCreatingPartial(ModelBuilder modelBuilder);
}
