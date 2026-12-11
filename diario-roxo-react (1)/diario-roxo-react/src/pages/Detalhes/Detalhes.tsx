import { useCallback, useEffect, useState, type FormEvent } from "react";
import { Link, useParams } from "react-router-dom";
import "./Detalhes.css";

import LayoutPagina from "../../components/LayoutPagina";
import LinhaRefrao from "../../components/LinhaRefrao";
import type { Musica } from "../../types/musica";
import type { Comentario } from "../../types/comentario";
import { buscarMusicaId } from "../../api/musicas";
import { comentar, editarComentario, excluirComentario, listarComentarios } from "../../api/comentarios";
import { obterUsuario } from "../../services/sessaoService";
import { CAPA_PADRAO, formatarData, formatarDataLonga, formatarDuracao, linkBuscaLetra, mensagemErro, urlImagem } from "../../utils/formatacao";

function Detalhes() {

    const { id } = useParams();
    const usuario = obterUsuario();
    const ehAdmin = usuario?.tipoUsuario === "Admin";

    const [musica, setMusica] = useState<Musica | null>(null);
    const [comentarios, setComentarios] = useState<Comentario[]>([]);
    const [carregando, setCarregando] = useState(true);
    const [erro, setErro] = useState("");

    // Formulário de comentário (novo ou edição de um comentário meu)
    const [texto, setTexto] = useState("");
    const [idEdicao, setIdEdicao] = useState<number | null>(null);
    const [erroComentario, setErroComentario] = useState("");
    const [enviando, setEnviando] = useState(false);

    const idMusica = Number(id);

    const carregarComentarios = useCallback(async () => {
        try {
            setComentarios(await listarComentarios(idMusica));
        } catch (falha) {
            console.error("Erro ao carregar comentários:", falha);
        }
    }, [idMusica]);

    useEffect(() => {
        async function carregarMusica() {
            setCarregando(true);
            setErro("");
            setMusica(null);

            try {
                setMusica(await buscarMusicaId(idMusica));
                await carregarComentarios();
            } catch (falha) {
                console.error("Erro ao carregar música:", falha);
                setErro(mensagemErro(falha, "Não foi possível carregar os detalhes da música."));
            } finally {
                setCarregando(false);
            }
        }

        // Valida o ID recebido pela URL antes de consultar a API
        if (Number.isInteger(idMusica) && idMusica > 0) {
            carregarMusica();
        } else {
            setErro("Música inválida.");
            setCarregando(false);
        }
    }, [idMusica, carregarComentarios]);

    async function enviarComentario(evento: FormEvent<HTMLFormElement>) {
        evento.preventDefault();
        setErroComentario("");

        if (texto.trim().length < 2) {
            setErroComentario("Escreva pelo menos 2 caracteres.");
            return;
        }

        setEnviando(true);
        try {
            if (idEdicao === null) {
                await comentar(idMusica, texto.trim());
            } else {
                await editarComentario(idEdicao, texto.trim());
            }

            setTexto("");
            setIdEdicao(null);
            await carregarComentarios();
        } catch (falha) {
            setErroComentario(mensagemErro(falha, "Não foi possível salvar o comentário."));
        } finally {
            setEnviando(false);
        }
    }

    function editar(comentario: Comentario) {
        setIdEdicao(comentario.idComentario);
        setTexto(comentario.texto);
        setErroComentario("");
        document.getElementById("texto-comentario")?.focus();
    }

    function cancelarEdicao() {
        setIdEdicao(null);
        setTexto("");
    }

    async function apagar(comentario: Comentario) {
        if (!window.confirm("Apagar este comentário?")) return;

        try {
            await excluirComentario(comentario.idComentario);
            if (idEdicao === comentario.idComentario) cancelarEdicao();
            await carregarComentarios();
        } catch (falha) {
            alert(mensagemErro(falha, "Não foi possível apagar o comentário."));
        }
    }

    return (
        <LayoutPagina titulo="Detalhes da música" subtitulo="O refrão, a letra e o que os fãs acharam dessa faixa.">

            {carregando && <p className="mensagem">Carregando música...</p>}
            {erro && <p className="mensagem erro">{erro}</p>}

            {!carregando && musica && (
                <>
                    <section className="detalhes-musica caixa">
                        <div className="capa-musica">
                            <span className="fita"></span>
                            <img src={urlImagem(musica.imagemCapa || musica.idAlbumNavigation.capa)}
                                alt={`Capa de ${musica.idAlbumNavigation.nome}`}
                                onError={(e) => { e.currentTarget.src = CAPA_PADRAO; }} />
                        </div>

                        <div className="informacoes-musica">
                            <span className="etiqueta">{musica.idGeneroNavigation.nome}</span>
                            <h2 className="titulo-musica">{musica.titulo}</h2>
                            <Link to={`/musicas?album=${musica.idAlbum}`} className="link-album">
                                Olivia Rodrigo • {musica.idAlbumNavigation.nome}
                            </Link>

                            <div className="dados-musica">
                                <div><p>Faixa</p><h3>{musica.numeroFaixa}</h3></div>
                                <div><p>Duração</p><h3>{formatarDuracao(musica.duracao)}</h3></div>
                                <div><p>Lançamento</p><h3>{formatarData(musica.dataLancamento)}</h3></div>
                            </div>

                            <p className="descricao-musica">{musica.descricao ?? "Ainda não escrevemos nada sobre esta faixa."}</p>
                            <p className="texto-fraco">Lançada em {formatarDataLonga(musica.dataLancamento)}.</p>
                        </div>
                    </section>

                    {/* REFRÃO E LETRA */}
                    <section className="secao bloco-refrao caixa">
                        <h2><i className="fa-solid fa-wave-square"></i> O refrão</h2>

                        {musica.inicioRefrao !== null
                            ? <LinhaRefrao inicioRefrao={musica.inicioRefrao} duracao={musica.duracao} />
                            : <p className="texto-fraco">O início do refrão desta música ainda não foi cadastrado{ehAdmin ? " — você pode preencher em Músicas → Editar." : "."}</p>}

                        <div className="botoes-refrao">
                            {/* A letra não fica guardada no sistema: só o link para um site licenciado */}
                            {musica.linkLetra ? (
                                <a href={musica.linkLetra} target="_blank" rel="noopener noreferrer" className="botao-roxo">
                                    <i className="fa-solid fa-file-lines"></i> Ver a letra
                                </a>
                            ) : (
                                <a href={linkBuscaLetra(musica.titulo)} target="_blank" rel="noopener noreferrer" className="botao-claro">
                                    <i className="fa-solid fa-magnifying-glass"></i> Procurar a letra
                                </a>
                            )}
                            <a href="#comentarios" className="botao-claro">
                                <i className="fa-regular fa-comment"></i>
                                {comentarios.length} {comentarios.length === 1 ? "comentário" : "comentários"}
                            </a>
                        </div>
                    </section>

                    {/* COMENTÁRIOS DOS FÃS */}
                    <section className="secao caixa" id="comentarios">
                        <h2 className="titulo-comentarios">Os fãs comentam <span className="etiqueta rosa">{comentarios.length}</span></h2>

                        <form className="formulario-comentario" onSubmit={enviarComentario}>
                            <label htmlFor="texto-comentario" className="nota-mao">
                                {idEdicao === null ? "o que essa música significa pra você?" : "editando o seu comentário"}
                            </label>
                            <textarea
                                id="texto-comentario"
                                maxLength={500}
                                rows={3}
                                placeholder="Escreva aqui como numa página de diário..."
                                value={texto}
                                onChange={(e) => setTexto(e.target.value)}
                            />
                            <div className="rodape-comentario">
                                <span className="texto-fraco">{texto.length}/500</span>
                                <div className="botoes-formulario">
                                    {idEdicao !== null && (
                                        <button type="button" className="botao-claro" onClick={cancelarEdicao}>Cancelar</button>
                                    )}
                                    <button type="submit" className="botao-roxo" disabled={enviando}>
                                        {enviando ? "Enviando..." : idEdicao === null ? "Publicar comentário" : "Salvar"}
                                    </button>
                                </div>
                            </div>
                            {erroComentario && <p className="alerta erro">{erroComentario}</p>}
                        </form>

                        {comentarios.length === 0 && <p className="mensagem">Ninguém comentou ainda. Escreva a primeira página!</p>}

                        <div className="lista-comentarios">
                            {comentarios.map((comentario) => (
                                <article className="comentario" key={comentario.idComentario}>
                                    <span className="avatar">{comentario.nomeUsuario.trim().charAt(0).toUpperCase()}</span>
                                    <div>
                                        <p className="autor">
                                            {comentario.nomeUsuario}
                                            <small>{formatarData(comentario.dataComentario)}</small>
                                        </p>
                                        <p>{comentario.texto}</p>

                                        {/* O autor edita e apaga; o administrador só pode apagar (moderação) */}
                                        {(comentario.idUsuario === usuario?.idUsuario || ehAdmin) && (
                                            <div className="acoes-comentario">
                                                {comentario.idUsuario === usuario?.idUsuario && (
                                                    <button type="button" className="botao-acao" title="Editar" onClick={() => editar(comentario)}>
                                                        <i className="fa-regular fa-pen-to-square"></i>
                                                    </button>
                                                )}
                                                <button type="button" className="botao-acao perigo" title="Apagar" onClick={() => apagar(comentario)}>
                                                    <i className="fa-regular fa-trash-can"></i>
                                                </button>
                                            </div>
                                        )}
                                    </div>
                                </article>
                            ))}
                        </div>
                    </section>
                </>
            )}
        </LayoutPagina>
    );
}

export default Detalhes;
