# Diário Roxo! 💜

Catálogo musical da discografia da **Olivia Rodrigo**: API REST em ASP.NET Core + SQL Server + EF Core, com autenticação JWT por perfil, e um front-end em **React + TypeScript (Vite)** que consome a API.

O projeto segue o padrão do **Plot!** (projeto de revisão do professor):
- **API:** pastas `Context / Models / DTO / Interfaces / Repositories / Controllers / Utils`, EF Core, BCrypt.Net-Next, JWT Bearer e Swashbuckle (Swagger em `/swagger`).
- **Front:** projeto separado (`diario-roxo-react`), igual ao `plot-react`, com `api/`, `services/sessaoService.ts`, `routes/RotaProtegida.tsx`, `types/`, `components/` e `pages/` (um `.css` por página).

> **Não precisa instalar nenhuma versão nova do .NET.** O projeto usa a versão que já está no computador (**.NET 8, 9 ou 10**). Para conferir: `dotnet --list-sdks`.

## O que o site faz

| Quem | O que pode fazer |
|---|---|
| **Qualquer pessoa** | Entrar ou criar conta (o cadastro público sempre cria um **fã**) |
| **Fã (Usuario)** | Ver músicas e álbuns, pesquisar e filtrar, ver **onde o refrão começa** e abrir **o link da letra**, **comentar** as músicas (editar e apagar os próprios comentários), **sugerir músicas** e acompanhar a resposta |
| **Administrador (Admin)** | Tudo acima + painel, cadastro de músicas, álbuns e gêneros, **aprovar ou recusar sugestões** (a música só entra no catálogo quando o admin aprova), apagar comentários (moderação) e gerenciar usuários |

**Sobre a letra:** a letra **não fica guardada** no banco, porque é protegida por direitos autorais. O sistema guarda só o **link** para um site de letras licenciado. Enquanto o link não for cadastrado, o botão "Procurar a letra" abre uma busca.

## Estrutura

```
DiarioRoxo/
├── INICIAR-DIARIO-ROXO.bat           ← dois cliques: sobe API + site
├── DiarioRoxo.sln
├── .vscode/                         ← F5 no VS Code roda a API
├── Database/
│   └── DiarioRoxoDB.sql             ← script único: cria o banco do zero ou atualiza o que faltar
├── Insomnia/DiarioRoxo_Insomnia.json
├── DiarioRoxo.WebAPI/               ← API + site pronto em wwwroot (porta 5180)
│   ├── Controllers/  Login, Usuario, Musica, Album, Genero, Comentario, Sugestao, Dashboard
│   ├── Models/  Repositories/  Interfaces/  DTO/  Context/  Utils/
│   └── Program.cs
└── diario-roxo-react/               ← front-end React (porta 5173)
    ├── public/img/                  ← capas (ilustrações próprias) e a ilustração da Olivia
    └── src/  api/ services/ routes/ types/ components/ pages/ styles/ utils/
```

## Banco de dados

Tabelas: **Genero, Album, Musica, Usuario, Comentario, Sugestao**.
- `Musica.InicioRefrao`: segundo em que o refrão começa (ex.: 60 = 1:00). `Musica.LinkLetra` guarda o link da letra.
- `Comentario`: comentários dos fãs. Quando a música é excluída, os comentários dela também são.
- `Sugestao`: Status `Pendente`, `Aprovada` ou `Recusada`. Ao aprovar, a API cria a música e grava o `IdMusica`.
- `TR_UsuarioSoftDelete`: excluir um usuário só desativa a conta (padrão do Plot!).

O script traz os 4 lançamentos (SOUR, GUTS, GUTS (spilled), can't catch me now) e 29 músicas com datas e durações conferidas na Wikipédia. Os campos de refrão e letra ficam vazios para o administrador preencher conferindo na música: nada foi inventado.

**Administrador inicial:** `admin@diarioroxo.com` / `DiarioRoxo@2026` (troque em *Meu perfil*).

## Como rodar (em qualquer computador)

**Jeito mais fácil:** dê dois cliques em **`INICIAR-DIARIO-ROXO.bat`** (na pasta `DiarioRoxo-API`).
Ele fecha versões antigas que estejam abertas, sobe a API e abre o navegador em **http://localhost:5180**.

**Pelo terminal (VS Code ou PowerShell):**
```bash
cd DiarioRoxo.WebAPI
dotnet run
```

| O que | Endereço |
|---|---|
| Site (já vem pronto dentro da API, na pasta `wwwroot`) | http://localhost:5180 |
| Swagger | http://localhost:5180/swagger |

- **Não precisa de Node nem de `npm install`** para usar o site: a versão pronta do React já está em `DiarioRoxo.WebAPI/wwwroot`.
- **Banco automático:** a API procura o SQL Server do computador, na ordem: o do `appsettings.json`, `(localdb)\MSSQLLocalDB`, `.\SQLEXPRESS` e `localhost`. Depois cria o banco `DiarioRoxoDB` (ou atualiza o que faltar). O terminal mostra qual servidor encontrou.
- Se der **"address already in use"** (porta ocupada), outra cópia está aberta. Feche com `Stop-Process -Name DiarioRoxo.WebAPI -Force` ou use o `.bat`, que já faz isso.
- Se o caminho da pasta tiver espaço ou parênteses, como `DiarioRoxo-API (2)`, use o `.bat` ou coloque o caminho entre aspas no `cd`.

### Desenvolvendo o front-end (opcional, precisa de Node)
```bash
cd diario-roxo-react
npm install
npm run dev
```
Abre em http://localhost:5173 e usa a API da porta 5180 (deixe a API rodando).

### Criar o banco manualmente (opcional)
Abra `Database/DiarioRoxoDB.sql` no SSMS, conecte no seu SQL Server e execute o arquivo inteiro (F5). É um script único: cria o banco do zero ou só atualiza o que faltar, e pode ser executado mais de uma vez.

## Testes no Insomnia

Importe `Insomnia/DiarioRoxo_Insomnia.json` (*Import → From File*). São 103 requisições em 10 pastas.
1. Rode **"Login ADMINISTRADOR"**, depois **"Cadastro público - fã"** e **"Login FÃ"**. Os tokens vão sozinhos para as variáveis `token_admin` e `token_usuario`.
2. Execute as pastas em ordem, com o banco recém-criado (os IDs de teste estão no *Base Environment*).
3. O nome de cada requisição diz o status esperado: 200, 201, 204, 400, 401, 403, 404 ou 409.

## Endpoints principais

| Método | Rota | Acesso |
|---|---|---|
| POST | `/api/Login` | público |
| POST | `/api/Usuario` | público (fã) / admin cria admin |
| GET | `/api/Usuario/perfil` | logado |
| GET | `/api/Musica?pagina&tamanhoPagina&busca&idAlbum&idGenero` | público |
| POST/PUT/DELETE | `/api/Musica` | admin |
| GET | `/api/Album`, `/api/Genero` | público |
| GET | `/api/Comentario/musica/{idMusica}`, `/api/Comentario/recentes` | público |
| POST/PUT/DELETE | `/api/Comentario` | logado (editar: autor; apagar: autor ou admin) |
| POST | `/api/Sugestao` · GET `/api/Sugestao/minhas` | logado |
| GET | `/api/Sugestao?status=` | admin |
| PUT | `/api/Sugestao/{id}/aprovar` · `/api/Sugestao/{id}/recusar` | admin |
| GET | `/api/Dashboard` | admin |
