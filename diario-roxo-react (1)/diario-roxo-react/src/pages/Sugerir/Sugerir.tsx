import { useEffect, useState, type FormEvent } from "react";
import { Link } from "react-router-dom";
import "./Sugerir.css";

import LayoutPagina from "../../components/LayoutPagina";
import SeloStatus from "../../components/SeloStatus";
import type { Sugestao } from "../../types/sugestao";
import type { Album } from "../../types/album";
import { enviarSugestao, excluirSugestao, listarMinhasSugestoes } from "../../api/sugestoes";
import { listarAlbuns } from "../../api/albuns";
import { formatarData, mensagemErro } from "../../utils/formatacao";

// O fã sugere uma música; ela só entra no catálogo quando o administrador aprova
function Sugerir() {

    const [sugestoes, setSugestoes] = useState<Sugestao[]>([]);
    const [albuns, setAlbuns] = useState<Album[]>([]);
    const [carregando, setCarregando] = useState(true);

    const [titulo, setTitulo] = useState("");
    const [idAlbum, setIdAlbum] = useState("");
    const [linkLetra, setLinkLetra] = useState("");
    const [motivo, setMotivo] = useState("");
    const [erro, setErro] = useState("");
    const [sucesso, setSucesso] = useState("");
    const [enviando, setEnviando] = useState(false);

    async function carregarSugestoes() {
        try {
            setSugestoes(await listarMinhasSugestoes());
        } catch (falha) {
            console.error("Erro ao carregar sugestões:", falha);
        } finally {
            setCarregando(false);
        }
    }

    useEffect(() => {
        carregarSugestoes();
        listarAlbuns().then(setAlbuns).catch(() => { });
    }, []);

    async function enviar(evento: FormEvent<HTMLFormElement>) {
        evento.preventDefault();
        setErro("");
        setSucesso("");

        if (!titulo.trim()) return setErro("Informe o título da música.");
        if (linkLetra.trim() && !/^https?:\/\/\S+\.\S+/.test(linkLetra.trim())) return setErro("O link precisa começar com http:// ou https://.");

        setEnviando(true);
        try {
            await enviarSugestao({
                titulo: titulo.trim(),
                idAlbum: idAlbum ? Number(idAlbum) : null,
                linkLetra: linkLetra.trim() || null,
                motivo: motivo.trim() || null
            });
            setTitulo("");
            setIdAlbum("");
            setLinkLetra("");
            setMotivo("");
            setSucesso("Sugestão enviada! Um administrador vai analisar e você acompanha o status aqui.");
            await carregarSugestoes();
        } catch (falha) {
            setErro(mensagemErro(falha, "Não foi possível enviar a sugestão."));
        } finally {
            setEnviando(false);
        }
    }

    async function cancelar(sugestao: Sugestao) {
        if (!window.confirm(`Cancelar a sugestão "${sugestao.titulo}"?`)) return;

        try {
            await excluirSugestao(sugestao.idSugestao);
            await carregarSugestoes();
        } catch (falha) {
            alert(mensagemErro(falha, "Não foi possível cancelar a sugestão."));
        }
    }

    return (
        <LayoutPagina titulo="Sugerir música" subtitulo="Faltou alguma faixa? O administrador confere e, se aprovar, ela entra no Diário Roxo.">
            <div className="grade-sugerir">
                <section className="caixa carta">
                    <p className="nota-mao">querida equipe do Diário Roxo,</p>

                    <form className="formulario" onSubmit={enviar} noValidate>
                        <div className="campo-formulario">
                            <label htmlFor="titulo">Título da música *</label>
                            <input id="titulo" type="text" maxLength={150} value={titulo} onChange={(e) => setTitulo(e.target.value)} />
                        </div>

                        <div className="campo-formulario">
                            <label htmlFor="album">Álbum</label>
                            <select id="album" value={idAlbum} onChange={(e) => setIdAlbum(e.target.value)}>
                                <option value="">Não sei / ainda não está no site</option>
                                {albuns.map((a) => <option key={a.idAlbum} value={a.idAlbum}>{a.nome}</option>)}
                            </select>
                        </div>

                        <div className="campo-formulario">
                            <label htmlFor="link">Link da letra (opcional)</label>
                            <input id="link" type="url" maxLength={500} placeholder="https://www.letras.mus.br/..."
                                value={linkLetra} onChange={(e) => setLinkLetra(e.target.value)} />
                        </div>

                        <div className="campo-formulario">
                            <label htmlFor="motivo">Por que ela merece entrar? (opcional)</label>
                            <textarea id="motivo" maxLength={500} rows={3} value={motivo} onChange={(e) => setMotivo(e.target.value)} />
                        </div>

                        {erro && <p className="alerta erro">{erro}</p>}
                        {sucesso && <p className="alerta sucesso">{sucesso}</p>}

                        <div className="botoes-formulario">
                            <button type="submit" className="botao-roxo" disabled={enviando}>
                                <i className="fa-solid fa-paper-plane"></i>
                                {enviando ? "Enviando..." : "Enviar sugestão"}
                            </button>
                        </div>
                    </form>
                </section>

                <section>
                    <h2 className="titulo-lista">Minhas sugestões</h2>

                    {carregando && <p className="mensagem">Carregando...</p>}
                    {!carregando && sugestoes.length === 0 && <p className="mensagem caixa">Você ainda não enviou nenhuma sugestão.</p>}

                    <div className="lista-sugestoes">
                        {sugestoes.map((s) => (
                            <article className="caixa sugestao" key={s.idSugestao}>
                                <div className="topo-sugestao">
                                    <h3>{s.titulo}</h3>
                                    <SeloStatus status={s.status} />
                                </div>
                                <p className="texto-suave">{s.nomeAlbum ?? "Álbum não informado"} • enviada em {formatarData(s.dataSugestao)}</p>
                                {s.motivo && <p className="texto-fraco">“{s.motivo}”</p>}
                                {s.respostaAdmin && <p className="resposta-admin"><strong>Resposta do administrador:</strong> {s.respostaAdmin}</p>}

                                <div className="botoes-formulario esquerda">
                                    {s.idMusica && <Link to={`/musicas/${s.idMusica}`} className="botao-roxo pequeno">Ver no catálogo</Link>}
                                    {s.status === "Pendente" && (
                                        <button type="button" className="botao-claro pequeno" onClick={() => cancelar(s)}>Cancelar</button>
                                    )}
                                </div>
                            </article>
                        ))}
                    </div>
                </section>
            </div>
        </LayoutPagina>
    );
}

export default Sugerir;
