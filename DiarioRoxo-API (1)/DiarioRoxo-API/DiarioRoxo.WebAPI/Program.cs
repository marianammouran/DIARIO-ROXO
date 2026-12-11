using DiarioRoxo.WebAPI.Context;
using DiarioRoxo.WebAPI.Interfaces;
using DiarioRoxo.WebAPI.Repositories;
using DiarioRoxo.WebAPI.Utils;
using Microsoft.AspNetCore.Authentication.JwtBearer;
using Microsoft.EntityFrameworkCore;
using Microsoft.IdentityModel.Tokens;
using Microsoft.OpenApi;
using System.IdentityModel.Tokens.Jwt;
using System.Security.Claims;
using System.Text;

var builder = WebApplication.CreateBuilder(args);

// Acha o SQL Server do computador (LocalDB, SQL Express ou localhost) para rodar em qualquer máquina.
var conexaoBanco = ConexaoBanco.Escolher(builder.Configuration.GetConnectionString("DefaultConnection")
    ?? throw new InvalidOperationException("Configure a ConnectionString"));
builder.Configuration["ConnectionStrings:DefaultConnection"] = conexaoBanco;

builder.Services.AddDbContext<DiarioRoxoDbContext>(options => options.UseSqlServer(conexaoBanco));

builder.Services.AddScoped<IGeneroRepository, GeneroRepository>();
builder.Services.AddScoped<IAlbumRepository, AlbumRepository>();
builder.Services.AddScoped<IMusicaRepository, MusicaRepository>();
builder.Services.AddScoped<IUsuarioRepository, UsuarioRepository>();
builder.Services.AddScoped<IComentarioRepository, ComentarioRepository>();
builder.Services.AddScoped<ISugestaoRepository, SugestaoRepository>();
builder.Services.AddScoped<IDashboardRepository, DashboardRepository>();

builder.Services.AddControllers();

var jwt = builder.Configuration.GetSection(JwtSettings.SectionName).Get<JwtSettings>()
    ?? throw new InvalidOperationException("Configure a seção Jwt.");

if (string.IsNullOrWhiteSpace(jwt.Issuer) || string.IsNullOrWhiteSpace(jwt.Audience)
    || Encoding.UTF8.GetByteCount(jwt.Key) < 32 || jwt.ExpirationMinutes is < 1 or > 1440)
    throw new InvalidOperationException("Configure Jwt:Issuer, Jwt:Audience, Jwt:ExpirationMinutes e Jwt:Key (mínimo de 32 bytes)");

builder.Services.AddSingleton(jwt);

builder.Services.AddAuthentication(JwtBearerDefaults.AuthenticationScheme)
    .AddJwtBearer(options =>
    {
        options.MapInboundClaims = false;
        options.TokenValidationParameters = new TokenValidationParameters
        {
            ValidateIssuer = true,
            ValidIssuer = jwt.Issuer,
            ValidateAudience = true,
            ValidAudience = jwt.Audience,
            ValidateIssuerSigningKey = true,
            IssuerSigningKey = new SymmetricSecurityKey(Encoding.UTF8.GetBytes(jwt.Key)),
            RequireSignedTokens = true,
            RequireExpirationTime = true,
            ClockSkew = TimeSpan.Zero,
            NameClaimType = JwtRegisteredClaimNames.Sub,
            RoleClaimType = ClaimTypes.Role
        };

        options.Events = new JwtBearerEvents
        {
            // Mesmo padrão do Plot!: a cada requisição confere no banco se o usuário
            // ainda existe, está ativo e mantém o mesmo perfil do token.
            OnTokenValidated = async context =>
            {
                var idTexto = context.Principal?.FindFirstValue(JwtRegisteredClaimNames.Sub);
                if (!int.TryParse(idTexto, out var id))
                {
                    context.Fail("Token sem ID de usuário");
                    return;
                }

                var repositorio = context.HttpContext.RequestServices.GetRequiredService<IUsuarioRepository>();
                var usuario = await repositorio.BuscarPorId(id);
                if (usuario is null || !usuario.Ativo || context.Principal?.FindFirstValue(ClaimTypes.Role) != usuario.TipoUsuario)
                    context.Fail("Usuário inativo, inexistente ou com permissão alterada.");
            }
        };
    });

builder.Services.AddAuthorization();

builder.Services.AddEndpointsApiExplorer();
builder.Services.AddSwaggerGen(options =>
{
    options.SwaggerDoc("v1", new OpenApiInfo
    {
        Title = "DiarioRoxo.WebAPI",
        Version = "v1",
        Description = "Diário Roxo! — API do catálogo musical da Olivia Rodrigo (músicas, álbuns, gêneros, usuários, comentários dos fãs e sugestões)."
    });

    var xml = Path.Combine(AppContext.BaseDirectory, "DiarioRoxo.WebAPI.xml");
    if (File.Exists(xml)) options.IncludeXmlComments(xml);

    options.InferSecuritySchemes();
    options.OperationFilter<SwaggerAuthorizeOperationFilter>();
});

// O front-end é um projeto React separado (diario-roxo-react), que roda no Vite em http://localhost:5173.
// Para funcionar em qualquer computador sem Node, a versão pronta do site também fica em wwwroot
// e abre junto com a API em http://localhost:5180.
builder.Services.AddCors(options =>
{
    options.AddPolicy("FrontEnd", policy =>
    {
        // aceita o front rodando em qualquer porta do próprio computador (5173, 5174, 3000...)
        policy.SetIsOriginAllowed(origem => Uri.TryCreate(origem, UriKind.Absolute, out var uri)
                && (uri.Host == "localhost" || uri.Host == "127.0.0.1"))
            .AllowAnyHeader()
            .AllowAnyMethod();
    });
});

var app = builder.Build();

// Cria o banco (ou atualiza o que faltar) executando Database/DiarioRoxoDB.sql.
try
{
    await InicializadorBanco.CriarSeNecessario(app.Configuration, app.Logger);
}
catch (Exception erro)
{
    app.Logger.LogError(erro,
        "Não foi possível criar/verificar o banco DiarioRoxoDB. Confira se o SQL Server está rodando e a ConnectionString no appsettings.json.");
}

if (app.Environment.IsDevelopment())
{
    app.UseSwagger();
    app.UseSwaggerUI(options =>
    {
        options.SwaggerEndpoint("/swagger/v1/swagger.json", "DiarioRoxo.WebAPI v1");
        options.RoutePrefix = "swagger"; // http://localhost:5180/swagger (na raiz fica o site)
        options.DocumentTitle = "Diário Roxo! — Swagger";
    });
}

app.UseDefaultFiles();
app.UseStaticFiles();
app.UseCors("FrontEnd");
app.UseAuthentication();
app.UseAuthorization();
app.MapControllers();

// Rota da API que não existe: 404 (em vez de devolver a página do site).
app.Map("/api/{**resto}", () => Results.NotFound("Rota da API não encontrada.")).ExcludeFromDescription();

// Qualquer outra rota (/home, /musicas/3...) abre o site React, que cuida da navegação.
app.MapFallbackToFile("index.html");

app.Run();
