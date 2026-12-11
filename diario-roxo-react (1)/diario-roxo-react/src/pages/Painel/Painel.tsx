import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import "./Painel.css";

import LayoutPagina from "../../components/LayoutPagina";
import type { Dashboard } from "../../types/dashboard";
import type { Musica } from "../../types/musica";
import { buscarDashboard } from "../../api/dashboard";
import { listarMusicas } from "../../api/musicas";
import { mensagemErro } from "../../utils/formatacao";

// Página inicial do administrador
function Painel() {

    const [dados, setDados] = useState<Dashboard | null>(null);
    const [pendentesDados, setPendentesDados] = useState<Musica[]>([]);
    const [erro, setErro] = useState("");

    useEffect(() => {
        async function carregar() {
            try {
                const [resumo, musicas] = await Promise.all([buscarDashboard(), listarMusicas(1, 100)]);
                setDados(resumo);
                // músicas que ainda estão sem o início do refrão ou sem o link da letra
                setPendentesDados(musicas.items.filter((m) => m.inicioRefrao === null || !m.linkLetra).slice(0, 8));
            } catch (falha) {
                setErro(mensagemErro(falha, "Não foi possível carregar o painel."));
            }
        }
        carregar();
    }, []);

    const cartoes = dados ? [
        { icone: "fa-music", valor: dados.totalMusicas, texto: "músicas", link: "/musicas" },
        { icone: "fa-compact-disc", valor: dados.totalAlbuns, texto: "álbuns e singles", link: "/albuns" },
        { icone: "fa-tags", valor: dados.totalGeneros, texto: "gêneros", link: "/generos" },
        { icone: "fa-users", valor: dados.usuariosAtivos, texto: "usuários ativos", link: "/usuarios" },
        { icone: "fa-comment", valor: dados.totalComentarios, texto: "comentários dos fãs", link: "/musicas" },
        { icone: "fa-inbox", valor: dados.sugestoesPendentes, texto: "sugestões pendentes", link: "/sugestoes" }
    ] : [];

    return (
        <LayoutPagina titulo="Painel" subtitulo="Resumo do Diário Roxo para o administrador.">
            {erro && <p className="mensagem erro">{erro}</p>}

            {dados && (
                <>
                    {dados.sugestoesPendentes > 0 && (
                        <Link to="/sugestoes" className="aviso-sugestoes">
                            <i className="fa-solid fa-envelope"></i>
                            Você tem <strong>{dados.sugestoesPendentes}</strong> {dados.sugestoesPendentes === 1 ? "sugestão esperando" : "sugestões esperando"} aprovação.
                            <span>Analisar <i className="fa-solid fa-arrow-right"></i></span>
                        </Link>
                    )}

                    <div className="grade-numeros">
                        {cartoes.map((c) => (
                            <Link to={c.link} className="numero caixa" key={c.texto}>
                                <i className={`fa-solid ${c.icone}`}></i>
                                <strong>{c.valor}</strong>
                                <span>{c.texto}</span>
                            </Link>
                        ))}
                    </div>

                    <section className="secao caixa">
                        <h2>Completar o catálogo</h2>
                        <p className="texto-suave">
                            {dados.musicasSemRefrao} {dados.musicasSemRefrao === 1 ? "música está" : "músicas estão"} sem o início do refrão
                            e {dados.musicasSemLetra} sem o link da letra. Confira na música e preencha em <Link to="/musicas">Músicas → Editar</Link>.
                        </p>

                        <ul className="lista-pendencias">
                            {pendentesDados.map((m) => (
                                <li key={m.idMusica}>
                                    <Link to={`/musicas/${m.idMusica}`}>{m.titulo}</Link>
                                    <span className="texto-fraco">{m.idAlbumNavigation.nome}</span>
                                    <span>
                                        {m.inicioRefrao === null && <span className="etiqueta">sem refrão</span>}
                                        {!m.linkLetra && <span className="etiqueta rosa">sem letra</span>}
                                    </span>
                                </li>
                            ))}
                        </ul>
                    </section>
                </>
            )}
        </LayoutPagina>
    );
}

export default Painel;
