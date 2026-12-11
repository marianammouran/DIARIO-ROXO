import { useEffect, useState, type FormEvent } from "react";
import "./Generos.css";

import LayoutPagina from "../../components/LayoutPagina";
import type { Genero } from "../../types/genero";
import type { Musica } from "../../types/musica";
import { cadastrarGenero, editarGenero, excluirGenero, listarGeneros } from "../../api/generos";
import { listarMusicas } from "../../api/musicas";
import { mensagemErro } from "../../utils/formatacao";

// Página exclusiva do administrador
function Generos() {

    const [generos, setGeneros] = useState<Genero[]>([]);
    const [musicas, setMusicas] = useState<Musica[]>([]);
    const [nome, setNome] = useState("");
    const [emEdicao, setEmEdicao] = useState<Genero | null>(null);
    const [erro, setErro] = useState("");

    async function carregar() {
        try {
            const [lista, resposta] = await Promise.all([listarGeneros(), listarMusicas(1, 100)]);
            setGeneros(lista);
            setMusicas(resposta.items);
        } catch (falha) {
            setErro(mensagemErro(falha, "Não foi possível carregar os gêneros."));
        }
    }

    useEffect(() => {
        carregar();
    }, []);

    async function salvar(evento: FormEvent<HTMLFormElement>) {
        evento.preventDefault();
        setErro("");

        if (!nome.trim()) return setErro("Digite o nome do gênero.");

        try {
            if (emEdicao) await editarGenero(emEdicao.idGenero, nome.trim());
            else await cadastrarGenero(nome.trim());
            setNome("");
            setEmEdicao(null);
            await carregar();
        } catch (falha) {
            setErro(mensagemErro(falha, "Não foi possível salvar o gênero."));
        }
    }

    function editar(genero: Genero) {
        setEmEdicao(genero);
        setNome(genero.nome);
        setErro("");
    }

    async function excluir(genero: Genero) {
        if (!window.confirm(`Excluir o gênero "${genero.nome}"?`)) return;

        try {
            await excluirGenero(genero.idGenero);
            await carregar();
        } catch (falha) {
            alert(mensagemErro(falha, "Não foi possível excluir o gênero."));
        }
    }

    const totalPorGenero = (id: number) => musicas.filter((m) => m.idGenero === id).length;

    return (
        <LayoutPagina titulo="Gêneros" subtitulo="Classificação das músicas do catálogo.">
            <div className="grade-generos">
                <section className="caixa">
                    <h2>{emEdicao ? "Editar gênero" : "Novo gênero"}</h2>
                    <form className="formulario" onSubmit={salvar} noValidate>
                        <div className="campo-formulario">
                            <label htmlFor="nome-genero">Nome *</label>
                            <input id="nome-genero" type="text" maxLength={50} placeholder="Ex.: Indie Pop"
                                value={nome} onChange={(e) => setNome(e.target.value)} />
                        </div>

                        {erro && <p className="alerta erro">{erro}</p>}

                        <div className="botoes-formulario">
                            {emEdicao && (
                                <button type="button" className="botao-claro" onClick={() => { setEmEdicao(null); setNome(""); }}>Cancelar</button>
                            )}
                            <button type="submit" className="botao-roxo">
                                <i className="fa-solid fa-floppy-disk"></i> {emEdicao ? "Salvar" : "Cadastrar"}
                            </button>
                        </div>
                    </form>
                </section>

                <section className="caixa">
                    <div className="tabela">
                        <table>
                            <thead>
                                <tr><th>Gênero</th><th>Músicas</th><th>Ações</th></tr>
                            </thead>
                            <tbody>
                                {generos.map((g) => (
                                    <tr key={g.idGenero}>
                                        <td><span className="etiqueta">{g.nome}</span></td>
                                        <td>{totalPorGenero(g.idGenero)}</td>
                                        <td className="acoes">
                                            <button type="button" className="botao-acao" title="Editar" onClick={() => editar(g)}>
                                                <i className="fa-regular fa-pen-to-square"></i>
                                            </button>
                                            <button type="button" className="botao-acao perigo" title="Excluir" onClick={() => excluir(g)}>
                                                <i className="fa-regular fa-trash-can"></i>
                                            </button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </section>
            </div>
        </LayoutPagina>
    );
}

export default Generos;
