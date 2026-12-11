import { useEffect, useState, type FormEvent } from "react";
import { Link } from "react-router-dom";
import "./Albuns.css";

import LayoutPagina from "../../components/LayoutPagina";
import Popup from "../../components/Popup";
import type { Album, DadosAlbum, TipoLancamento } from "../../types/album";
import { cadastrarAlbum, editarAlbum, excluirAlbum, listarAlbuns } from "../../api/albuns";
import { ehAdministrador } from "../../services/sessaoService";
import { CAPA_PADRAO, formatarDataLonga, formatarDuracao, formatarMinutos, mensagemErro, nomesTipo, urlImagem } from "../../utils/formatacao";

const tipos: TipoLancamento[] = ["Album", "EP", "Single", "Deluxe", "Outro"];

function Albuns() {

    const ehAdmin = ehAdministrador();

    const [albuns, setAlbuns] = useState<Album[]>([]);
    const [carregando, setCarregando] = useState(true);
    const [erro, setErro] = useState("");

    // Formulário do álbum (somente administrador)
    const [popupAberto, setPopupAberto] = useState(false);
    const [emEdicao, setEmEdicao] = useState<Album | null>(null);
    const [nome, setNome] = useState("");
    const [dataLancamento, setDataLancamento] = useState("");
    const [tipoLancamento, setTipoLancamento] = useState<TipoLancamento>("Album");
    const [capa, setCapa] = useState("");
    const [descricao, setDescricao] = useState("");
    const [erroFormulario, setErroFormulario] = useState("");

    async function carregar() {
        try {
            setAlbuns(await listarAlbuns());
        } catch (falha) {
            setErro(mensagemErro(falha, "Não foi possível carregar os álbuns."));
        } finally {
            setCarregando(false);
        }
    }

    useEffect(() => {
        carregar();
    }, []);

    function abrirFormulario(album: Album | null) {
        setEmEdicao(album);
        setNome(album?.nome ?? "");
        setDataLancamento(album?.dataLancamento.substring(0, 10) ?? "");
        setTipoLancamento(album?.tipoLancamento ?? "Album");
        setCapa(album?.capa ?? "");
        setDescricao(album?.descricao ?? "");
        setErroFormulario("");
        setPopupAberto(true);
    }

    async function salvar(evento: FormEvent<HTMLFormElement>) {
        evento.preventDefault();
        setErroFormulario("");

        if (!nome.trim()) return setErroFormulario("Informe o nome do álbum.");
        if (!dataLancamento) return setErroFormulario("Informe a data de lançamento.");

        const dados: DadosAlbum = {
            nome: nome.trim(),
            dataLancamento,
            tipoLancamento,
            capa: capa.trim() || null,
            descricao: descricao.trim() || null
        };

        try {
            if (emEdicao) await editarAlbum(emEdicao.idAlbum, dados);
            else await cadastrarAlbum(dados);
            setPopupAberto(false);
            await carregar();
        } catch (falha) {
            setErroFormulario(mensagemErro(falha, "Não foi possível salvar o álbum."));
        }
    }

    async function excluir(album: Album) {
        if (!window.confirm(`Excluir o álbum "${album.nome}"?`)) return;

        try {
            await excluirAlbum(album.idAlbum);
            await carregar();
        } catch (falha) {
            alert(mensagemErro(falha, "Não foi possível excluir o álbum."));
        }
    }

    return (
        <LayoutPagina titulo="Álbuns" subtitulo="A discografia da Olivia em ordem de lançamento, com todas as faixas.">

            {ehAdmin && (
                <div className="barra-acoes">
                    <button type="button" className="botao-roxo" onClick={() => abrirFormulario(null)}>
                        <i className="fa-solid fa-plus"></i> Novo álbum
                    </button>
                </div>
            )}

            {carregando && <p className="mensagem">Carregando álbuns...</p>}
            {erro && <p className="mensagem erro">{erro}</p>}

            <div className="lista-albuns">
                {albuns.map((album) => (
                    <article className="album caixa" key={album.idAlbum} id={`album-${album.idAlbum}`}>
                        <div className="capa-album">
                            <img src={urlImagem(album.capa)} alt={`Capa de ${album.nome}`}
                                onError={(e) => { e.currentTarget.src = CAPA_PADRAO; }} />
                        </div>

                        <div className="conteudo-album">
                            <div className="topo-album">
                                <div>
                                    <span className="etiqueta">{nomesTipo[album.tipoLancamento]}</span>
                                    <h2>{album.nome}</h2>
                                    <p className="texto-suave">
                                        {formatarDataLonga(album.dataLancamento)} • {album.totalMusicas} {album.totalMusicas === 1 ? "faixa" : "faixas"} • {formatarMinutos(album.musicas.reduce((t, m) => t + m.duracao, 0))}
                                    </p>
                                </div>

                                {ehAdmin && (
                                    <div className="acoes">
                                        <button type="button" className="botao-acao" title="Editar" onClick={() => abrirFormulario(album)}>
                                            <i className="fa-regular fa-pen-to-square"></i>
                                        </button>
                                        <button type="button" className="botao-acao perigo" title="Excluir" onClick={() => excluir(album)}>
                                            <i className="fa-regular fa-trash-can"></i>
                                        </button>
                                    </div>
                                )}
                            </div>

                            {album.descricao && <p className="descricao-album">{album.descricao}</p>}

                            <ol className="faixas">
                                {album.musicas.map((faixa) => (
                                    <li key={faixa.idMusica}>
                                        <span className="numero">{faixa.numeroFaixa}</span>
                                        <Link to={`/musicas/${faixa.idMusica}`}>{faixa.titulo}</Link>
                                        <span className="texto-fraco">{faixa.genero}</span>
                                        <span>{formatarDuracao(faixa.duracao)}</span>
                                    </li>
                                ))}
                            </ol>
                        </div>
                    </article>
                ))}
            </div>

            <Popup titulo={emEdicao ? "Editar álbum" : "Novo álbum"} aberto={popupAberto} aoFechar={() => setPopupAberto(false)}>
                <form className="formulario" onSubmit={salvar} noValidate>
                    <div className="grade-formulario">
                        <div className="campo-formulario inteiro">
                            <label htmlFor="nome-album">Nome *</label>
                            <input id="nome-album" type="text" maxLength={100} value={nome} onChange={(e) => setNome(e.target.value)} />
                        </div>
                        <div className="campo-formulario">
                            <label htmlFor="data-album">Data de lançamento *</label>
                            <input id="data-album" type="date" value={dataLancamento} onChange={(e) => setDataLancamento(e.target.value)} />
                        </div>
                        <div className="campo-formulario">
                            <label htmlFor="tipo-album">Tipo *</label>
                            <select id="tipo-album" value={tipoLancamento} onChange={(e) => setTipoLancamento(e.target.value as TipoLancamento)}>
                                {tipos.map((t) => <option key={t} value={t}>{nomesTipo[t]}</option>)}
                            </select>
                        </div>
                        <div className="campo-formulario inteiro">
                            <label htmlFor="capa-album">Capa (caminho ou URL)</label>
                            <input id="capa-album" type="text" maxLength={500} placeholder="/img/capas/sour.svg"
                                value={capa} onChange={(e) => setCapa(e.target.value)} />
                        </div>
                        <div className="campo-formulario inteiro">
                            <label htmlFor="descricao-album">Descrição</label>
                            <textarea id="descricao-album" maxLength={1000} rows={3} value={descricao} onChange={(e) => setDescricao(e.target.value)} />
                        </div>
                    </div>

                    {erroFormulario && <p className="alerta erro">{erroFormulario}</p>}

                    <div className="botoes-formulario">
                        <button type="button" className="botao-claro" onClick={() => setPopupAberto(false)}>Cancelar</button>
                        <button type="submit" className="botao-roxo"><i className="fa-solid fa-floppy-disk"></i> Salvar</button>
                    </div>
                </form>
            </Popup>
        </LayoutPagina>
    );
}

export default Albuns;
