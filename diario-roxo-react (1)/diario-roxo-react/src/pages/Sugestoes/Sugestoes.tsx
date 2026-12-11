import { useEffect, useState, type FormEvent } from "react";
import { Link } from "react-router-dom";
import "./Sugestoes.css";

import LayoutPagina from "../../components/LayoutPagina";
import Popup from "../../components/Popup";
import SeloStatus from "../../components/SeloStatus";
import FormularioMusica, { type ValoresMusica } from "../../components/FormularioMusica";
import type { StatusSugestao, Sugestao } from "../../types/sugestao";
import type { Album } from "../../types/album";
import type { Genero } from "../../types/genero";
import type { DadosMusica } from "../../types/musica";
import { aprovarSugestao, excluirSugestao, listarSugestoes, recusarSugestao } from "../../api/sugestoes";
import { listarAlbuns } from "../../api/albuns";
import { listarGeneros } from "../../api/generos";
import { formatarData, linkBuscaLetra, mensagemErro, proximaFaixa } from "../../utils/formatacao";

// Página exclusiva do administrador: aprova (a música entra no catálogo) ou recusa as sugestões dos fãs
function Sugestoes() {

    const [sugestoes, setSugestoes] = useState<Sugestao[]>([]);
    const [albuns, setAlbuns] = useState<Album[]>([]);
    const [generos, setGeneros] = useState<Genero[]>([]);
    const [filtroStatus, setFiltroStatus] = useState<StatusSugestao | "">("Pendente");
    const [carregando, setCarregando] = useState(true);

    // Popups de aprovação e recusa
    const [aprovando, setAprovando] = useState<Sugestao | null>(null);
    const [respostaAprovacao, setRespostaAprovacao] = useState("");
    const [recusando, setRecusando] = useState<Sugestao | null>(null);
    const [motivoRecusa, setMotivoRecusa] = useState("");
    const [erroRecusa, setErroRecusa] = useState("");

    async function carregarSugestoes() {
        try {
            setSugestoes(await listarSugestoes());
        } catch (falha) {
            alert(mensagemErro(falha, "Não foi possível carregar as sugestões."));
        } finally {
            setCarregando(false);
        }
    }

    useEffect(() => {
        carregarSugestoes();

        async function carregarDados() {
            try {
                const [listaAlbuns, listaGeneros] = await Promise.all([listarAlbuns(), listarGeneros()]);
                setAlbuns(listaAlbuns);
                setGeneros(listaGeneros);
            } catch (falha) {
                console.error("Erro ao carregar álbuns e gêneros:", falha);
            }
        }
        carregarDados();
    }, []);

    const filtradas = sugestoes.filter((s) => filtroStatus === "" || s.status === filtroStatus);
    const totalPendentes = sugestoes.filter((s) => s.status === "Pendente").length;

    // O formulário de aprovação já vem com o que o fã informou
    function valoresIniciais(sugestao: Sugestao): ValoresMusica {
        const album = albuns.find((a) => a.idAlbum === sugestao.idAlbum);
        return {
            titulo: sugestao.titulo,
            idAlbum: album?.idAlbum ?? null,
            numeroFaixa: album ? proximaFaixa(album) : null,
            dataLancamento: album?.dataLancamento,
            linkLetra: sugestao.linkLetra
        };
    }

    async function aprovar(dados: DadosMusica) {
        if (!aprovando) return;

        try {
            await aprovarSugestao(aprovando.idSugestao, dados, respostaAprovacao.trim() || null);
        } catch (falha) {
            throw new Error(mensagemErro(falha, "Não foi possível aprovar a sugestão."));
        }

        setAprovando(null);
        alert("Sugestão aprovada! A música entrou no catálogo.");
        await carregarSugestoes();
        setAlbuns(await listarAlbuns());
    }

    async function recusar(evento: FormEvent<HTMLFormElement>) {
        evento.preventDefault();
        if (!recusando) return;

        if (motivoRecusa.trim().length < 3) {
            setErroRecusa("Explique o motivo para o fã (mínimo 3 caracteres).");
            return;
        }

        try {
            await recusarSugestao(recusando.idSugestao, motivoRecusa.trim());
            setRecusando(null);
            await carregarSugestoes();
        } catch (falha) {
            setErroRecusa(mensagemErro(falha, "Não foi possível recusar a sugestão."));
        }
    }

    async function excluir(sugestao: Sugestao) {
        if (!window.confirm("Excluir esta sugestão? (a música aprovada, se houver, continua no catálogo)")) return;

        try {
            await excluirSugestao(sugestao.idSugestao);
            await carregarSugestoes();
        } catch (falha) {
            alert(mensagemErro(falha, "Não foi possível excluir a sugestão."));
        }
    }

    return (
        <LayoutPagina titulo="Sugestões" subtitulo="Músicas sugeridas pelos fãs. Aprove para cadastrar no catálogo ou recuse explicando o motivo.">

            <div className="abas-status">
                {(["Pendente", "Aprovada", "Recusada", ""] as const).map((status) => (
                    <button key={status || "todas"} type="button"
                        className={filtroStatus === status ? "selecionado" : ""}
                        onClick={() => setFiltroStatus(status)}>
                        {status === "" ? "Todas" : status === "Pendente" ? `Pendentes (${totalPendentes})` : `${status}s`}
                    </button>
                ))}
            </div>

            <section className="caixa">
                {carregando ? <p className="mensagem">Carregando sugestões...</p> : (
                    <div className="tabela">
                        <table>
                            <thead>
                                <tr><th>Música sugerida</th><th>Álbum</th><th>Enviada por</th><th>Data</th><th>Status</th><th>Ações</th></tr>
                            </thead>
                            <tbody>
                                {filtradas.map((s) => (
                                    <tr key={s.idSugestao}>
                                        <td>
                                            <strong>{s.titulo}</strong>
                                            {s.motivo && <small className="linha-extra">“{s.motivo}”</small>}
                                            {s.respostaAdmin && <small className="linha-extra">Resposta: {s.respostaAdmin}</small>}
                                        </td>
                                        <td>{s.nomeAlbum ?? <span className="texto-fraco">não informado</span>}</td>
                                        <td>{s.nomeUsuario}</td>
                                        <td>{formatarData(s.dataSugestao)}</td>
                                        <td><SeloStatus status={s.status} /></td>
                                        <td className="acoes">
                                            {s.status === "Pendente" && (
                                                <>
                                                    <button type="button" className="botao-acao sucesso" title="Aprovar"
                                                        onClick={() => { setRespostaAprovacao(""); setAprovando(s); }}>
                                                        <i className="fa-solid fa-check"></i>
                                                    </button>
                                                    <button type="button" className="botao-acao" title="Recusar"
                                                        onClick={() => { setMotivoRecusa(""); setErroRecusa(""); setRecusando(s); }}>
                                                        <i className="fa-solid fa-xmark"></i>
                                                    </button>
                                                </>
                                            )}
                                            {s.idMusica && (
                                                <Link to={`/musicas/${s.idMusica}`} className="botao-acao" title="Ver música">
                                                    <i className="fa-solid fa-music"></i>
                                                </Link>
                                            )}
                                            <button type="button" className="botao-acao perigo" title="Excluir" onClick={() => excluir(s)}>
                                                <i className="fa-regular fa-trash-can"></i>
                                            </button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                        {filtradas.length === 0 && <p className="mensagem">Nenhuma sugestão aqui.</p>}
                    </div>
                )}
            </section>

            {/* POPUP: APROVAR */}
            <Popup titulo="Aprovar sugestão" aberto={aprovando !== null} aoFechar={() => setAprovando(null)}>
                {aprovando && (
                    <>
                        <p className="alerta">
                            Sugerida por <strong>{aprovando.nomeUsuario}</strong>
                            {aprovando.motivo && <> — “{aprovando.motivo}”</>}<br />
                            Confira os dados na música oficial (<a href={linkBuscaLetra(aprovando.titulo)} target="_blank" rel="noopener noreferrer">pesquisar</a>) antes de aprovar.
                        </p>

                        <FormularioMusica
                            key={aprovando.idSugestao}
                            iniciais={valoresIniciais(aprovando)}
                            albuns={albuns}
                            generos={generos}
                            textoBotao="Aprovar e cadastrar"
                            aoSalvar={aprovar}
                            aoCancelar={() => setAprovando(null)}
                            extras={
                                <div className="campo-formulario">
                                    <label htmlFor="resposta">Mensagem para quem sugeriu (opcional)</label>
                                    <input id="resposta" type="text" maxLength={500} placeholder="Obrigada pela sugestão!"
                                        value={respostaAprovacao} onChange={(e) => setRespostaAprovacao(e.target.value)} />
                                </div>
                            }
                        />
                    </>
                )}
            </Popup>

            {/* POPUP: RECUSAR */}
            <Popup titulo="Recusar sugestão" aberto={recusando !== null} aoFechar={() => setRecusando(null)}>
                {recusando && (
                    <form className="formulario" onSubmit={recusar} noValidate>
                        <p className="texto-suave"><strong>{recusando.titulo}</strong> (sugerida por {recusando.nomeUsuario})</p>

                        <div className="campo-formulario">
                            <label htmlFor="motivo">Motivo da recusa *</label>
                            <textarea id="motivo" maxLength={500} rows={3}
                                placeholder="Ex.: essa música já está no catálogo"
                                value={motivoRecusa} onChange={(e) => setMotivoRecusa(e.target.value)} />
                        </div>

                        {erroRecusa && <p className="alerta erro">{erroRecusa}</p>}

                        <div className="botoes-formulario">
                            <button type="button" className="botao-claro" onClick={() => setRecusando(null)}>Cancelar</button>
                            <button type="submit" className="botao-roxo">Recusar sugestão</button>
                        </div>
                    </form>
                )}
            </Popup>
        </LayoutPagina>
    );
}

export default Sugestoes;
