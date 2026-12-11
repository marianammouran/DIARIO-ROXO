/* =====================================================================
   DIÁRIO ROXO! — Script ÚNICO do banco DiarioRoxoDB
   Catálogo musical da Olivia Rodrigo
   ---------------------------------------------------------------------
   Serve para os dois casos:
     - banco ainda não existe -> cria tudo (tabelas, trigger, dados
       iniciais e o administrador);
     - banco já existe        -> pula a criação e só aplica o que estiver
       faltando (refrão, letra, comentários e sugestões), sem apagar nada.
   Pode ser executado quantas vezes quiser.

   No SSMS: abrir este arquivo, conectar no seu SQL Server e apertar F5.
   A API também executa este script sozinha sempre que inicia
   (Banco:CriarAutomaticamente = true no appsettings.json).
   ===================================================================== */

IF DB_ID('DiarioRoxoDB') IS NULL
    CREATE DATABASE DiarioRoxoDB COLLATE Latin1_General_CI_AI;
GO

USE DiarioRoxoDB;
GO

/* =====================================================================
   PARTE 1 — CRIAÇÃO DO BANCO
   Se as tabelas já existem, SET NOEXEC ON faz o SQL Server só ler
   (sem executar) tudo até o SET NOEXEC OFF da Parte 2.
   ===================================================================== */
IF OBJECT_ID(N'Genero', N'U') IS NOT NULL
    SET NOEXEC ON;
GO

/* ---------------------------------------------------------------------
   TABELA GENERO
   --------------------------------------------------------------------- */
CREATE TABLE Genero (
    IdGenero    INT IDENTITY(1,1)   NOT NULL,
    Nome        VARCHAR(50)         NOT NULL,

    CONSTRAINT PK_Genero        PRIMARY KEY (IdGenero),
    CONSTRAINT UQ_Genero_Nome   UNIQUE (Nome)
);
GO

/* ---------------------------------------------------------------------
   TABELA ALBUM
   TipoLancamento: Album, EP, Single, Deluxe ou Outro
   --------------------------------------------------------------------- */
CREATE TABLE Album (
    IdAlbum         INT IDENTITY(1,1)   NOT NULL,
    Nome            VARCHAR(100)        NOT NULL,
    DataLancamento  DATE                NOT NULL,
    Capa            VARCHAR(500)        NULL,
    Descricao       VARCHAR(1000)       NULL,
    TipoLancamento  VARCHAR(20)         NOT NULL,

    CONSTRAINT PK_Album             PRIMARY KEY (IdAlbum),
    CONSTRAINT UQ_Album_Nome        UNIQUE (Nome),
    CONSTRAINT CK_Album_Tipo        CHECK (TipoLancamento IN ('Album', 'EP', 'Single', 'Deluxe', 'Outro')),
    CONSTRAINT CK_Album_Data        CHECK (DataLancamento >= '19000101')
);
GO

/* ---------------------------------------------------------------------
   TABELA MUSICA
   Duracao e InicioRefrao em segundos.
   Cada música pertence a UM álbum e a UM gênero.
   Não há duas músicas com o mesmo título ou o mesmo número de faixa
   dentro do mesmo álbum.
   --------------------------------------------------------------------- */
CREATE TABLE Musica (
    IdMusica        INT IDENTITY(1,1)   NOT NULL,
    Titulo          VARCHAR(150)        NOT NULL,
    IdAlbum         INT                 NOT NULL,
    IdGenero        INT                 NOT NULL,
    NumeroFaixa     INT                 NOT NULL,
    DataLancamento  DATE                NOT NULL,
    Duracao         INT                 NOT NULL,
    ImagemCapa      VARCHAR(500)        NULL,
    Descricao       VARCHAR(1000)       NULL,
    InicioRefrao    INT                 NULL,   -- segundo em que o refrão começa (ex.: 0:45 = 45)
    LinkLetra       VARCHAR(500)        NULL,   -- link para a letra em um site licenciado (a letra NÃO fica no banco)

    CONSTRAINT PK_Musica                PRIMARY KEY (IdMusica),
    CONSTRAINT FK_Musica_Album          FOREIGN KEY (IdAlbum)  REFERENCES Album(IdAlbum),
    CONSTRAINT FK_Musica_Genero         FOREIGN KEY (IdGenero) REFERENCES Genero(IdGenero),
    CONSTRAINT UQ_Musica_Album_Titulo   UNIQUE (IdAlbum, Titulo),
    CONSTRAINT UQ_Musica_Album_Faixa    UNIQUE (IdAlbum, NumeroFaixa),
    CONSTRAINT CK_Musica_Faixa          CHECK (NumeroFaixa > 0),
    CONSTRAINT CK_Musica_Duracao        CHECK (Duracao > 0),
    CONSTRAINT CK_Musica_Data           CHECK (DataLancamento >= '19000101'),
    CONSTRAINT CK_Musica_Refrao         CHECK (InicioRefrao IS NULL OR (InicioRefrao >= 0 AND InicioRefrao < Duracao)),
    CONSTRAINT CK_Musica_LinkLetra      CHECK (LinkLetra IS NULL OR LinkLetra LIKE 'http%://%')
);
GO

/* ---------------------------------------------------------------------
   TABELA USUARIO
   Senha: hash BCrypt (nunca texto puro).
   TipoUsuario: perfil de acesso ('Admin' ou 'Usuario').
   --------------------------------------------------------------------- */
CREATE TABLE Usuario (
    IdUsuario       INT IDENTITY(1,1)   NOT NULL,
    Nome            VARCHAR(100)        NOT NULL,
    Email           VARCHAR(100)        NOT NULL,
    Senha           VARCHAR(255)        NOT NULL,
    TipoUsuario     VARCHAR(20)         NOT NULL,
    DataCadastro    DATETIME2(0)        NOT NULL CONSTRAINT DF_Usuario_DataCadastro DEFAULT SYSDATETIME(),
    Ativo           BIT                 NOT NULL CONSTRAINT DF_Usuario_Ativo DEFAULT 1,

    CONSTRAINT PK_Usuario           PRIMARY KEY (IdUsuario),
    CONSTRAINT UQ_Usuario_Email     UNIQUE (Email),
    CONSTRAINT CK_Usuario_Tipo      CHECK (TipoUsuario IN ('Admin', 'Usuario'))
);
GO

/* ---------------------------------------------------------------------
   TRIGGER: exclusão de usuário vira desativação (SOFT DELETE)
   (mesmo padrão do Plot!)
   --------------------------------------------------------------------- */
CREATE TRIGGER TR_UsuarioSoftDelete
ON Usuario
INSTEAD OF DELETE
AS
BEGIN
    SET NOCOUNT ON;
    UPDATE Usuario
    SET Ativo = 0
    WHERE IdUsuario IN (SELECT IdUsuario FROM deleted);
END;
GO

/* ---------------------------------------------------------------------
   TABELA COMENTARIO
   Seção "fãs comentam": cada usuário logado comenta uma música.
   Ao excluir a música, os comentários dela são excluídos juntos.
   --------------------------------------------------------------------- */
CREATE TABLE Comentario (
    IdComentario    INT IDENTITY(1,1)   NOT NULL,
    IdMusica        INT                 NOT NULL,
    IdUsuario       INT                 NOT NULL,
    Texto           VARCHAR(500)        NOT NULL,
    DataComentario  DATETIME2(0)        NOT NULL CONSTRAINT DF_Comentario_Data DEFAULT SYSDATETIME(),

    CONSTRAINT PK_Comentario            PRIMARY KEY (IdComentario),
    CONSTRAINT FK_Comentario_Musica     FOREIGN KEY (IdMusica)  REFERENCES Musica(IdMusica) ON DELETE CASCADE,
    CONSTRAINT FK_Comentario_Usuario    FOREIGN KEY (IdUsuario) REFERENCES Usuario(IdUsuario),
    CONSTRAINT CK_Comentario_Texto      CHECK (LEN(Texto) >= 2)
);
GO

/* ---------------------------------------------------------------------
   TABELA SUGESTAO
   O fã sugere uma música que ainda não está no catálogo.
   Ela só entra no catálogo quando o ADMINISTRADOR aprova
   (a aprovação cria a música e grava o IdMusica aqui).
   Status: Pendente, Aprovada ou Recusada.
   --------------------------------------------------------------------- */
CREATE TABLE Sugestao (
    IdSugestao      INT IDENTITY(1,1)   NOT NULL,
    IdUsuario       INT                 NOT NULL,
    Titulo          VARCHAR(150)        NOT NULL,
    IdAlbum         INT                 NULL,
    LinkLetra       VARCHAR(500)        NULL,
    Motivo          VARCHAR(500)        NULL,
    Status          VARCHAR(20)         NOT NULL CONSTRAINT DF_Sugestao_Status DEFAULT 'Pendente',
    RespostaAdmin   VARCHAR(500)        NULL,
    IdMusica        INT                 NULL,
    DataSugestao    DATETIME2(0)        NOT NULL CONSTRAINT DF_Sugestao_Data DEFAULT SYSDATETIME(),
    DataAnalise     DATETIME2(0)        NULL,

    CONSTRAINT PK_Sugestao              PRIMARY KEY (IdSugestao),
    CONSTRAINT FK_Sugestao_Usuario      FOREIGN KEY (IdUsuario) REFERENCES Usuario(IdUsuario),
    CONSTRAINT FK_Sugestao_Album        FOREIGN KEY (IdAlbum)   REFERENCES Album(IdAlbum) ON DELETE SET NULL,
    CONSTRAINT FK_Sugestao_Musica       FOREIGN KEY (IdMusica)  REFERENCES Musica(IdMusica) ON DELETE SET NULL,
    CONSTRAINT CK_Sugestao_Status       CHECK (Status IN ('Pendente', 'Aprovada', 'Recusada')),
    CONSTRAINT CK_Sugestao_LinkLetra    CHECK (LinkLetra IS NULL OR LinkLetra LIKE 'http%://%')
);
GO

/* =====================================================================
   DADOS INICIAIS
   ===================================================================== */

-- Gêneros
INSERT INTO Genero (Nome) VALUES ('Pop'), ('Pop Rock'), ('Pop Punk'), ('Balada');
GO

-- Administrador inicial
-- E-mail: admin@diarioroxo.com  |  Senha: DiarioRoxo@2026  (troque depois do primeiro acesso)
-- O valor abaixo é o hash BCrypt dessa senha (compatível com BCrypt.Net-Next).
INSERT INTO Usuario (Nome, Email, Senha, TipoUsuario)
VALUES ('Administrador Diário Roxo', 'admin@diarioroxo.com',
        '$2a$10$n6C2A76hrAnXm.430m7gdO3F5v88EKygUwZwtyUwCj9la8Y5jg9wC', 'Admin');
GO

/* ---------------------------------------------------------------------
   Álbuns
   Fonte das datas e faixas: páginas da Wikipédia (en) de "Sour (album)",
   "Guts (Olivia Rodrigo album)", "Can't Catch Me Now" e
   "Olivia Rodrigo discography" (consultadas em 16/11/2026).
   Capas: ilustrações próprias do projeto (diario-roxo-react/public/img/capas), não as
   capas oficiais, que são protegidas.
   --------------------------------------------------------------------- */
INSERT INTO Album (Nome, DataLancamento, Capa, Descricao, TipoLancamento) VALUES
('SOUR', '20210521', '/img/capas/sour.svg',
 'Álbum de estreia de Olivia Rodrigo, lançado em 21 de maio de 2021, com 11 faixas.', 'Album'),
('GUTS', '20230908', '/img/capas/guts.svg',
 'Segundo álbum de estúdio, lançado em 8 de setembro de 2023, com 12 faixas.', 'Album'),
('GUTS (spilled)', '20240322', '/img/capas/guts-spilled.svg',
 'Edição deluxe de GUTS, lançada em 22 de março de 2024. Traz as 12 faixas de GUTS (cadastradas no álbum GUTS para não duplicar músicas) e 5 faixas bônus, numeradas de 13 a 17. Quatro delas antes eram faixas secretas de vinis exclusivos.', 'Deluxe'),
('can''t catch me now', '20231103', '/img/capas/single.svg',
 'Single lançado em 3 de novembro de 2023 para a trilha sonora de Jogos Vorazes: A Cantiga dos Pássaros e das Serpentes. Não faz parte de nenhum álbum de estúdio.', 'Single');
GO

/* ---------------------------------------------------------------------
   Músicas
   Duracao em segundos (ex.: 2:23 = 143).
   DataLancamento = data de lançamento do disco em que a faixa está.
   Gênero: classificação editorial do Diário Roxo (pode ser ajustada
   pelo administrador).
   InicioRefrao e LinkLetra ficam vazios (NULL): o administrador
   preenche pelo site, conferindo na música e em um site de letras
   licenciado. Nada é inventado no script.
   --------------------------------------------------------------------- */
DECLARE @Sour INT    = (SELECT IdAlbum FROM Album WHERE Nome = 'SOUR');
DECLARE @Guts INT    = (SELECT IdAlbum FROM Album WHERE Nome = 'GUTS');
DECLARE @Spilled INT = (SELECT IdAlbum FROM Album WHERE Nome = 'GUTS (spilled)');
DECLARE @Single INT  = (SELECT IdAlbum FROM Album WHERE Nome = 'can''t catch me now');

DECLARE @Pop INT      = (SELECT IdGenero FROM Genero WHERE Nome = 'Pop');
DECLARE @PopRock INT  = (SELECT IdGenero FROM Genero WHERE Nome = 'Pop Rock');
DECLARE @PopPunk INT  = (SELECT IdGenero FROM Genero WHERE Nome = 'Pop Punk');
DECLARE @Balada INT   = (SELECT IdGenero FROM Genero WHERE Nome = 'Balada');

-- SOUR (2021)
INSERT INTO Musica (Titulo, IdAlbum, IdGenero, NumeroFaixa, DataLancamento, Duracao, Descricao) VALUES
('brutal',                        @Sour, @PopPunk,  1, '20210521', 143, 'Faixa de abertura de SOUR. Também lançada como single.'),
('traitor',                       @Sour, @Balada,   2, '20210521', 229, 'Também lançada como single.'),
('drivers license',               @Sour, @Balada,   3, '20210521', 242, 'Single de estreia como artista principal, lançado em janeiro de 2021.'),
('1 step forward, 3 steps back',  @Sour, @Balada,   4, '20210521', 163, NULL),
('deja vu',                       @Sour, @Pop,      5, '20210521', 215, 'Segundo single de SOUR, lançado em abril de 2021.'),
('good 4 u',                      @Sour, @PopPunk,  6, '20210521', 178, 'Single de SOUR lançado em maio de 2021.'),
('enough for you',                @Sour, @Balada,   7, '20210521', 202, NULL),
('happier',                       @Sour, @Balada,   8, '20210521', 175, NULL),
('jealousy, jealousy',            @Sour, @PopRock,  9, '20210521', 173, NULL),
('favorite crime',                @Sour, @Balada,  10, '20210521', 152, NULL),
('hope ur ok',                    @Sour, @Balada,  11, '20210521', 209, 'Faixa de encerramento de SOUR.');

-- GUTS (2023)
INSERT INTO Musica (Titulo, IdAlbum, IdGenero, NumeroFaixa, DataLancamento, Duracao, Descricao) VALUES
('all-american bitch',            @Guts, @PopRock,  1, '20230908', 165, 'Faixa de abertura de GUTS.'),
('bad idea right?',               @Guts, @PopRock,  2, '20230908', 184, 'Também lançada como single.'),
('vampire',                       @Guts, @Balada,   3, '20230908', 219, 'Primeiro single de GUTS.'),
('lacy',                          @Guts, @Balada,   4, '20230908', 177, NULL),
('ballad of a homeschooled girl', @Guts, @PopPunk,  5, '20230908', 203, NULL),
('making the bed',                @Guts, @PopRock,  6, '20230908', 198, NULL),
('logical',                       @Guts, @Balada,   7, '20230908', 231, NULL),
('get him back!',                 @Guts, @PopRock,  8, '20230908', 211, 'Também lançada como single.'),
('love is embarrassing',          @Guts, @PopRock,  9, '20230908', 154, NULL),
('the grudge',                    @Guts, @Balada,  10, '20230908', 189, NULL),
('pretty isn''t pretty',          @Guts, @Pop,     11, '20230908', 199, NULL),
('teenage dream',                 @Guts, @Balada,  12, '20230908', 222, 'Faixa de encerramento de GUTS.');

-- GUTS (spilled) (2024): somente as 5 faixas bônus
INSERT INTO Musica (Titulo, IdAlbum, IdGenero, NumeroFaixa, DataLancamento, Duracao, Descricao) VALUES
('obsessed',                      @Spilled, @PopPunk, 13, '20240322', 170, 'Faixa bônus, antes secreta em vinil exclusivo. Também lançada como single.'),
('girl i''ve always been',        @Spilled, @Pop,     14, '20240322', 121, 'Faixa bônus, antes secreta em vinil exclusivo.'),
('scared of my guitar',           @Spilled, @Balada,  15, '20240322', 263, 'Faixa bônus, antes secreta em vinil exclusivo.'),
('stranger',                      @Spilled, @Balada,  16, '20240322', 192, 'Faixa bônus, antes secreta em vinil exclusivo.'),
('so american',                   @Spilled, @Pop,     17, '20240322', 169, 'Faixa bônus gravada depois do lançamento de GUTS.');

-- Single
INSERT INTO Musica (Titulo, IdAlbum, IdGenero, NumeroFaixa, DataLancamento, Duracao, Descricao) VALUES
('can''t catch me now',           @Single, @Balada, 1, '20231103', 205, 'Faixa de abertura da trilha sonora de Jogos Vorazes: A Cantiga dos Pássaros e das Serpentes.');
GO

/* ---------------------------------------------------------------------
   Consultas de conferência (opcional)
   --------------------------------------------------------------------- */
-- SELECT a.Nome AS Album, m.NumeroFaixa, m.Titulo, g.Nome AS Genero,
--        CONCAT(m.Duracao / 60, ':', RIGHT('0' + CAST(m.Duracao % 60 AS VARCHAR(2)), 2)) AS Duracao
-- FROM Musica m
--     JOIN Album a  ON a.IdAlbum  = m.IdAlbum
--     JOIN Genero g ON g.IdGenero = m.IdGenero
-- ORDER BY a.DataLancamento, m.NumeroFaixa;

/* =====================================================================
   PARTE 2 — ATUALIZAÇÕES (sempre executa; cada item confere se já existe)
   ===================================================================== */
SET NOEXEC OFF;
GO

IF COL_LENGTH('Musica', 'InicioRefrao') IS NULL
    ALTER TABLE Musica ADD InicioRefrao INT NULL;
GO

IF COL_LENGTH('Musica', 'LinkLetra') IS NULL
    ALTER TABLE Musica ADD LinkLetra VARCHAR(500) NULL;
GO

IF OBJECT_ID('CK_Musica_Refrao', 'C') IS NULL
    ALTER TABLE Musica ADD CONSTRAINT CK_Musica_Refrao
        CHECK (InicioRefrao IS NULL OR (InicioRefrao >= 0 AND InicioRefrao < Duracao));
GO

IF OBJECT_ID('CK_Musica_LinkLetra', 'C') IS NULL
    ALTER TABLE Musica ADD CONSTRAINT CK_Musica_LinkLetra
        CHECK (LinkLetra IS NULL OR LinkLetra LIKE 'http%://%');
GO

-- As capas agora ficam no front-end (React): caminho começa com "/"
UPDATE Album SET Capa = '/' + Capa WHERE Capa LIKE 'img/%';
GO

IF OBJECT_ID('Comentario', 'U') IS NULL
CREATE TABLE Comentario (
    IdComentario    INT IDENTITY(1,1)   NOT NULL,
    IdMusica        INT                 NOT NULL,
    IdUsuario       INT                 NOT NULL,
    Texto           VARCHAR(500)        NOT NULL,
    DataComentario  DATETIME2(0)        NOT NULL CONSTRAINT DF_Comentario_Data DEFAULT SYSDATETIME(),

    CONSTRAINT PK_Comentario            PRIMARY KEY (IdComentario),
    CONSTRAINT FK_Comentario_Musica     FOREIGN KEY (IdMusica)  REFERENCES Musica(IdMusica) ON DELETE CASCADE,
    CONSTRAINT FK_Comentario_Usuario    FOREIGN KEY (IdUsuario) REFERENCES Usuario(IdUsuario),
    CONSTRAINT CK_Comentario_Texto      CHECK (LEN(Texto) >= 2)
);
GO

IF OBJECT_ID('Sugestao', 'U') IS NULL
CREATE TABLE Sugestao (
    IdSugestao      INT IDENTITY(1,1)   NOT NULL,
    IdUsuario       INT                 NOT NULL,
    Titulo          VARCHAR(150)        NOT NULL,
    IdAlbum         INT                 NULL,
    LinkLetra       VARCHAR(500)        NULL,
    Motivo          VARCHAR(500)        NULL,
    Status          VARCHAR(20)         NOT NULL CONSTRAINT DF_Sugestao_Status DEFAULT 'Pendente',
    RespostaAdmin   VARCHAR(500)        NULL,
    IdMusica        INT                 NULL,
    DataSugestao    DATETIME2(0)        NOT NULL CONSTRAINT DF_Sugestao_Data DEFAULT SYSDATETIME(),
    DataAnalise     DATETIME2(0)        NULL,

    CONSTRAINT PK_Sugestao              PRIMARY KEY (IdSugestao),
    CONSTRAINT FK_Sugestao_Usuario      FOREIGN KEY (IdUsuario) REFERENCES Usuario(IdUsuario),
    CONSTRAINT FK_Sugestao_Album        FOREIGN KEY (IdAlbum)   REFERENCES Album(IdAlbum) ON DELETE SET NULL,
    CONSTRAINT FK_Sugestao_Musica       FOREIGN KEY (IdMusica)  REFERENCES Musica(IdMusica) ON DELETE SET NULL,
    CONSTRAINT CK_Sugestao_Status       CHECK (Status IN ('Pendente', 'Aprovada', 'Recusada')),
    CONSTRAINT CK_Sugestao_LinkLetra    CHECK (LinkLetra IS NULL OR LinkLetra LIKE 'http%://%')
);
GO
