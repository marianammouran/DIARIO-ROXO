import { useEffect, useMemo, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import "./Musicas.css";

import LayoutPagina from "../../components/LayoutPagina";
import Popup from "../../components/Popup";
import FormularioMusica, { type ValoresMusica } from "../../components/FormularioMusica";
import type { Musica, DadosMusica } from "../../types/musica";
import type { Album } from "../../types/album";
import type { Genero } from "../../types/genero";
import { cadastrarMusica, editarMusica, excluirMusica, listarMusicas } from "../../api/musicas";
import { listarAlbuns } from "../../api/albuns";
import { listarGeneros } from "../../api/generos";
import { ehAdministrador } from "../../services/sessaoService";
import { formatarDuracao, mensagemErro } from "../../utils/formatacao";

function Musicas() {

    const ehAdmin = ehAdministrador();

    // ?album=1 na URL (vem da Home) já abre filtrado
    const [parametros, setParametros] = useSearchParams();
    const idAlbumFiltro = Number(parametros.get("album")) || 0;

    const [musicas, setMusicas] = useState<Musica[]>([]);
    const [albuns, setAlbuns] = useState<Album[]>([]);
    const [generos, setGeneros] = useState<Genero[]>([]);
    const [busca, setBusca] = useState("");
    const [idGenero, setIdGenero] = useState(0);
    const [carregando, setCarregando] = useState(true);
    const [erro, setErro] = useState("");

    // Popup de cadastro/edição (somente administrador)
    const [popupAberto, setPopupAberto] = useState(false);
    const [emEdicao, setEmEdicao] = useState<Musica | null>(null);

    async function carregarMusicas() {
        try {
            const resposta = await listarMusicas(1, 100);
            setMusicas(resposta.items);
        } catch (falha) {
            setErro(mensagemErro(falha, "Não foi possível carregar as músicas."));
        }
    }

    useEffect(() => {
        async function carregar() {
            try {
                const [resposta, listaAlbuns, listaGeneros] = await Promise.all([listarMusicas(1, 100), listarAlbuns(), listarGeneros()]);
                setMusicas(resposta.items);
                setAlbuns(listaAlbuns);
                setGeneros(listaGeneros);
            } catch (falha) {
                setErro(mensagemErro(falha, "Não foi possível carregar as músicas."));
            } finally {
                setCarregando(false);
            }
        }
        carregar();
    }, []);

    // useMemo: só refaz o filtro quando a busca ou os filtros mudam
    const filtradas = useMemo(() => {
        const termo = busca.trim().toLowerCase();
        return musicas.filter((m) =>
            (!termo || m.titulo.toLowerCase().includes(termo) || m.idAlbumNavigation.nome.toLowerCase().includes(termo)) &&
            (!idAlbumFiltro || m.idAlbum === idAlbumFiltro) &&
            (!idGenero || m.idGenero === idGenero));
    }, [musicas, busca, idAlbumFiltro, idGenero]);

    function filtrarAlbum(id: number) {
        setParametros(id ? { album: String(id) } : {});
    }

    function abrirNova() {
        setEmEdicao(null);
        setPopupAberto(true);
    }

    function abrirEdicao(musica: Musica) {
        setEmEdicao(musica);
        setPopupAberto(true);
    }

    async function salvar(dados: DadosMusica) {
        try {
            if (emEdicao) await editarMusica(emEdicao.idMusica, dados);
            else await cadastrarMusica(dados);
        } catch (falha) {
            // o FormularioMusica mostra a mensagem
            throw new Error(mensagemErro(falha, "Não foi possível salvar a música."));
        }

        setPopupAberto(false);
        await carregarMusicas();
        setAlbuns(await listarAlbuns()); // atualiza o total de faixas dos álbuns
    }

    async function excluir(musica: Musica) {
        if (!window.confirm(`Excluir "${musica.titulo}"? Os comentários dela também serão apagados.`)) return;

        try {
            await excluirMusica(musica.idMusica);
            await carregarMusicas();
        } catch (falha) {
            alert(mensagemErro(falha, "Não foi possível excluir a música."));
        }
    }

    const iniciais: ValoresMusica = emEdicao
        ? {
            titulo: emEdicao.titulo,
            idAlbum: emEdicao.idAlbum,
            idGenero: emEdicao.idGenero,
            numeroFaixa: emEdicao.numeroFaixa,
            duracao: emEdicao.duracao,
            dataLancamento: emEdicao.dataLancamento,
            imagemCapa: emEdicao.imagemCapa,
            descricao: emEdicao.descricao,
            inicioRefrao: emEdicao.inicioRefrao,
            linkLetra: emEdicao.linkLetra
        }
        : {};

    return (
        <LayoutPagina titulo="Músicas" subtitulo="Pesquise uma faixa ou filtre por álbum e gênero.">

            <div className="barra-filtros">
                <div className="campo-busca">
                    <i className="fa-solid fa-magnifying-glass"></i>
                    <input type="search" placeholder="Buscar por música ou álbum..." value={busca}
                        onChange={(e) => setBusca(e.target.value)} />
                </div>

                <select value={idGenero} onChange={(e) => setIdGenero(Number(e.target.value))} aria-label="Filtrar por gênero">
                    <option value={0}>Todos os gêneros</option>
                    {generos.map((g) => <option key={g.idGenero} value={g.idGenero}>{g.nome}</option>)}
                </select>

                {ehAdmin && (
                    <button type="button" className="botao-roxo" onClick={abrirNova}>
                        <i className="fa-solid fa-plus"></i> Nova música
                    </button>
                )}
            </div>

            <div className="chips-album">
                <button type="button" className={!idAlbumFiltro ? "selecionado" : ""} onClick={() => filtrarAlbum(0)}>Todos</button>
                {albuns.map((a) => (
                    <button key={a.idAlbum} type="button" className={idAlbumFiltro === a.idAlbum ? "selecionado" : ""}
                        onClick={() => filtrarAlbum(a.idAlbum)}>
                        {a.nome}
                    </button>
                ))}
            </div>

            {carregando && <p className="mensagem">Carregando músicas...</p>}
            {erro && <p className="mensagem erro">{erro}</p>}

            {!carregando && !erro && (
                <section className="caixa">
                    <p className="texto-fraco contagem">{filtradas.length} {filtradas.length === 1 ? "música encontrada" : "músicas encontradas"}</p>

                    <div className="tabela">
                        <table>
                            <thead>
                                <tr>
                                    <th>#</th><th>Música</th><th>Álbum</th><th>Gênero</th><th>Duração</th>
                                    <th title="Refrão e letra">Refrão / Letra</th>
                                    {ehAdmin && <th>Ações</th>}
                                </tr>
                            </thead>
                            <tbody>
                                {filtradas.map((m) => (
                                    <tr key={m.idMusica}>
                                        <td className="texto-fraco">{m.numeroFaixa}</td>
                                        <td><Link to={`/musicas/${m.idMusica}`} className="titulo-linha">{m.titulo}</Link></td>
                                        <td>{m.idAlbumNavigation.nome}</td>
                                        <td><span className="etiqueta">{m.idGeneroNavigation.nome}</span></td>
                                        <td>{formatarDuracao(m.duracao)}</td>
                                        <td className="indicadores">
                                            <i className={`fa-solid fa-wave-square ${m.inicioRefrao !== null ? "ok" : ""}`}
                                                title={m.inicioRefrao !== null ? `Refrão em ${formatarDuracao(m.inicioRefrao)}` : "Refrão não cadastrado"}></i>
                                            <i className={`fa-solid fa-file-lines ${m.linkLetra ? "ok" : ""}`}
                                                title={m.linkLetra ? "Link da letra cadastrado" : "Link da letra não cadastrado"}></i>
                                        </td>
                                        {ehAdmin && (
                                            <td className="acoes">
                                                <button type="button" className="botao-acao" title="Editar" onClick={() => abrirEdicao(m)}>
                                                    <i className="fa-regular fa-pen-to-square"></i>
                                                </button>
                                                <button type="button" className="botao-acao perigo" title="Excluir" onClick={() => excluir(m)}>
                                                    <i className="fa-regular fa-trash-can"></i>
                                                </button>
                                            </td>
                                        )}
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                        {filtradas.length === 0 && <p className="mensagem">Nenhuma música encontrada.</p>}
                    </div>
                </section>
            )}

            <Popup titulo={emEdicao ? "Editar música" : "Nova música"} aberto={popupAberto} aoFechar={() => setPopupAberto(false)}>
                <FormularioMusica
                    key={emEdicao?.idMusica ?? "nova"}
                    iniciais={iniciais}
                    albuns={albuns}
                    generos={generos}
                    textoBotao={emEdicao ? "Salvar alterações" : "Cadastrar música"}
                    aoSalvar={salvar}
                    aoCancelar={() => setPopupAberto(false)}
                />
            </Popup>
        </LayoutPagina>
    );
}

export default Musicas;
