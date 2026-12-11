import { useState, type FormEvent, type ReactNode } from "react";
import type { Album } from "../types/album";
import type { Genero } from "../types/genero";
import type { DadosMusica } from "../types/musica";
import { duracaoParaSegundos, formatarDuracao, proximaFaixa } from "../utils/formatacao";

// Valores iniciais do formulário (edição ou aprovação de sugestão)
export interface ValoresMusica {
    titulo?: string;
    idAlbum?: number | null;
    idGenero?: number | null;
    numeroFaixa?: number | null;
    duracao?: number | null;
    dataLancamento?: string;
    imagemCapa?: string | null;
    descricao?: string | null;
    inicioRefrao?: number | null;
    linkLetra?: string | null;
}

interface Props {
    iniciais?: ValoresMusica;
    albuns: Album[];
    generos: Genero[];
    textoBotao: string;
    aoSalvar: (dados: DadosMusica) => Promise<void>;
    aoCancelar?: () => void;
    // campos extras abaixo do formulário (ex.: resposta da aprovação de sugestão)
    extras?: ReactNode;
}

// Formulário de cadastro/edição de música: usado na página Músicas e na aprovação de sugestões
function FormularioMusica({ iniciais = {}, albuns, generos, textoBotao, aoSalvar, aoCancelar, extras }: Props) {

    const [titulo, setTitulo] = useState(iniciais.titulo ?? "");
    const [idAlbum, setIdAlbum] = useState(iniciais.idAlbum ? String(iniciais.idAlbum) : "");
    const [idGenero, setIdGenero] = useState(iniciais.idGenero ? String(iniciais.idGenero) : "");
    const [numeroFaixa, setNumeroFaixa] = useState(iniciais.numeroFaixa ? String(iniciais.numeroFaixa) : "");
    const [duracao, setDuracao] = useState(iniciais.duracao ? formatarDuracao(iniciais.duracao) : "");
    const [dataLancamento, setDataLancamento] = useState(iniciais.dataLancamento?.substring(0, 10) ?? "");
    const [inicioRefrao, setInicioRefrao] = useState(
        iniciais.inicioRefrao !== null && iniciais.inicioRefrao !== undefined ? formatarDuracao(iniciais.inicioRefrao) : "");
    const [linkLetra, setLinkLetra] = useState(iniciais.linkLetra ?? "");
    const [imagemCapa, setImagemCapa] = useState(iniciais.imagemCapa ?? "");
    const [descricao, setDescricao] = useState(iniciais.descricao ?? "");

    const [erro, setErro] = useState("");
    const [salvando, setSalvando] = useState(false);

    // Ao escolher o álbum, sugere a data e o próximo número de faixa (se estiverem vazios)
    function trocarAlbum(valor: string) {
        setIdAlbum(valor);
        const album = albuns.find((a) => a.idAlbum === Number(valor));
        if (album && !dataLancamento) setDataLancamento(album.dataLancamento.substring(0, 10));
        if (album && !numeroFaixa) setNumeroFaixa(String(proximaFaixa(album)));
    }

    async function salvar(evento: FormEvent<HTMLFormElement>) {
        evento.preventDefault();
        setErro("");

        const segundos = duracaoParaSegundos(duracao);
        const inicio = inicioRefrao.trim() ? duracaoParaSegundos(inicioRefrao) : null;
        const faixa = Number(numeroFaixa);

        // Validações antes de enviar para a API (a API valida de novo)
        if (!titulo.trim()) return setErro("A música precisa de um título.");
        if (!idAlbum) return setErro("Escolha o álbum.");
        if (!idGenero) return setErro("Escolha o gênero.");
        if (!(Number.isInteger(faixa) && faixa >= 1 && faixa <= 999)) return setErro("Informe o número da faixa (1 a 999).");
        if (!(segundos > 0 && segundos <= 3600)) return setErro("Duração inválida. Use o formato m:ss (ex.: 2:23).");
        if (!dataLancamento) return setErro("Informe a data de lançamento.");
        if (inicio !== null && !(inicio >= 0 && inicio < segundos)) return setErro("O início do refrão precisa estar no formato m:ss e antes do fim da música.");
        if (linkLetra.trim() && !/^https?:\/\/\S+\.\S+/.test(linkLetra.trim())) return setErro("O link da letra precisa começar com http:// ou https://.");

        setSalvando(true);
        try {
            await aoSalvar({
                titulo: titulo.trim(),
                idAlbum: Number(idAlbum),
                idGenero: Number(idGenero),
                numeroFaixa: faixa,
                duracao: segundos,
                dataLancamento,
                imagemCapa: imagemCapa.trim() || null,
                descricao: descricao.trim() || null,
                inicioRefrao: inicio,
                linkLetra: linkLetra.trim() || null
            });
        } catch (falha) {
            // a página que usa o formulário converte a resposta da API em mensagem
            setErro(falha instanceof Error ? falha.message : "Não foi possível salvar a música.");
        } finally {
            setSalvando(false);
        }
    }

    return (
        <form className="formulario" onSubmit={salvar} noValidate>
            <div className="grade-formulario">
                <div className="campo-formulario inteiro">
                    <label htmlFor="titulo">Título *</label>
                    <input id="titulo" type="text" maxLength={150} placeholder="Ex.: drivers license"
                        value={titulo} onChange={(e) => setTitulo(e.target.value)} />
                </div>

                <div className="campo-formulario">
                    <label htmlFor="album">Álbum *</label>
                    <select id="album" value={idAlbum} onChange={(e) => trocarAlbum(e.target.value)}>
                        <option value="">Selecione...</option>
                        {albuns.map((a) => <option key={a.idAlbum} value={a.idAlbum}>{a.nome}</option>)}
                    </select>
                </div>

                <div className="campo-formulario">
                    <label htmlFor="genero">Gênero *</label>
                    <select id="genero" value={idGenero} onChange={(e) => setIdGenero(e.target.value)}>
                        <option value="">Selecione...</option>
                        {generos.map((g) => <option key={g.idGenero} value={g.idGenero}>{g.nome}</option>)}
                    </select>
                </div>

                <div className="campo-formulario">
                    <label htmlFor="faixa">Nº da faixa *</label>
                    <input id="faixa" type="number" min={1} max={999}
                        value={numeroFaixa} onChange={(e) => setNumeroFaixa(e.target.value)} />
                </div>

                <div className="campo-formulario">
                    <label htmlFor="duracao">Duração (m:ss) *</label>
                    <input id="duracao" type="text" placeholder="3:25"
                        value={duracao} onChange={(e) => setDuracao(e.target.value)} />
                </div>

                <div className="campo-formulario">
                    <label htmlFor="data">Data de lançamento *</label>
                    <input id="data" type="date" value={dataLancamento} onChange={(e) => setDataLancamento(e.target.value)} />
                </div>

                <div className="campo-formulario">
                    <label htmlFor="inicio">Início do refrão (m:ss)</label>
                    <input id="inicio" type="text" placeholder="0:45"
                        value={inicioRefrao} onChange={(e) => setInicioRefrao(e.target.value)} />
                </div>

                <div className="campo-formulario inteiro">
                    <label htmlFor="letra">Link da letra (site licenciado)</label>
                    <input id="letra" type="url" maxLength={500} placeholder="https://www.letras.mus.br/..."
                        value={linkLetra} onChange={(e) => setLinkLetra(e.target.value)} />
                </div>

                <div className="campo-formulario inteiro">
                    <label htmlFor="capa">Capa (URL, opcional)</label>
                    <input id="capa" type="text" maxLength={500} placeholder="Se ficar vazio, usa a capa do álbum"
                        value={imagemCapa} onChange={(e) => setImagemCapa(e.target.value)} />
                </div>

                <div className="campo-formulario inteiro">
                    <label htmlFor="descricao">Descrição</label>
                    <textarea id="descricao" maxLength={1000} rows={3}
                        value={descricao} onChange={(e) => setDescricao(e.target.value)} />
                </div>
            </div>

            {extras}

            {erro && <p className="alerta erro">{erro}</p>}

            <div className="botoes-formulario">
                {aoCancelar && (
                    <button type="button" className="botao-claro" onClick={aoCancelar}>Cancelar</button>
                )}
                <button type="submit" className="botao-roxo" disabled={salvando}>
                    <i className="fa-solid fa-floppy-disk"></i>
                    {salvando ? "Salvando..." : textoBotao}
                </button>
            </div>
        </form>
    );
}

export default FormularioMusica;
