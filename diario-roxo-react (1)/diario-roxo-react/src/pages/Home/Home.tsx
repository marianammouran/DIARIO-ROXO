import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import "./Home.css";

import LayoutPagina from "../../components/LayoutPagina";
import CardMusica from "../../components/CardMusica";
import type { Musica } from "../../types/musica";
import type { Album } from "../../types/album";
import type { Comentario } from "../../types/comentario";
import { listarMusicas } from "../../api/musicas";
import { listarAlbuns } from "../../api/albuns";
import { listarComentariosRecentes } from "../../api/comentarios";
import { obterUsuario } from "../../services/sessaoService";
import { CAPA_PADRAO, formatarData, formatarDuracao, mensagemErro, nomesTipo, urlImagem } from "../../utils/formatacao";

function Home() {

    const usuario = obterUsuario();

    const [musicas, setMusicas] = useState<Musica[]>([]);
    const [albuns, setAlbuns] = useState<Album[]>([]);
    const [comentarios, setComentarios] = useState<Comentario[]>([]);
    const [destaque, setDestaque] = useState<Musica | null>(null);
    const [carregando, setCarregando] = useState(true);
    const [erro, setErro] = useState("");

    useEffect(() => {
        async function carregar() {
            try {
                // Promise.all: faz as três requisições ao mesmo tempo
                const [respostaMusicas, listaAlbuns, recentes] = await Promise.all([
                    listarMusicas(1, 100),
                    listarAlbuns(),
                    listarComentariosRecentes(4)
                ]);

                setMusicas(respostaMusicas.items);
                setAlbuns(listaAlbuns);
                setComentarios(recentes);

                // "Página do dia": uma música diferente a cada dia
                const lista = respostaMusicas.items;
                if (lista.length > 0) {
                    const dia = Math.floor(Date.now() / 86400000);
                    setDestaque(lista[dia % lista.length]);
                }
            } catch (falha) {
                console.error("Erro ao carregar a home:", falha);
                setErro(mensagemErro(falha, "Não foi possível carregar o catálogo."));
            } finally {
                setCarregando(false);
            }
        }

        carregar();
    }, []);

    // Os singles mais conhecidos aparecem como "faixas que viraram hino"
    const singles = musicas.filter((m) => m.descricao?.toLowerCase().includes("single")).slice(0, 8);

    return (
        <LayoutPagina titulo={`Olá, ${usuario?.nome.split(" ")[0] ?? "fã"}!`} subtitulo="Abra o diário e escolha a próxima música.">

            {/* CAPA DO DIÁRIO */}
            <section className="capa-diario">
                <div className="texto-capa">
                    <p className="nota-mao">querido diário,</p>
                    <h2>Tudo o que a Olivia já cantou, numa página só.</h2>
                    <p>De <strong>SOUR</strong> a <strong>GUTS (spilled)</strong>: cada faixa com o álbum, a duração, onde começa o refrão, o link da letra e os comentários dos fãs.</p>

                    <div className="numeros-capa">
                        <div><strong>{musicas.length}</strong><span>músicas</span></div>
                        <div><strong>{albuns.length}</strong><span>lançamentos</span></div>
                        <div><strong>{Math.round(musicas.reduce((total, m) => total + m.duracao, 0) / 60)}</strong><span>minutos de música</span></div>
                    </div>

                    <div className="botoes-capa">
                        <Link to="/musicas" className="botao-roxo"><i className="fa-solid fa-music"></i> Ver todas as músicas</Link>
                        <Link to="/sugerir" className="botao-claro"><i className="fa-solid fa-envelope-open-text"></i> Sugerir música</Link>
                    </div>
                </div>

                <div className="foto-capa" aria-hidden="true">
                    <span className="fita"></span>
                    <img src="/img/olivia.png" alt="" />
                </div>
            </section>

            {carregando && <p className="mensagem">Abrindo o diário...</p>}
            {erro && <p className="mensagem erro">{erro}</p>}

            {!carregando && !erro && (
                <>
                    {/* PÁGINA DO DIA */}
                    {destaque && (
                        <section className="secao">
                            <div className="titulo-secao">
                                <h2>Página do dia</h2>
                            </div>

                            <Link to={`/musicas/${destaque.idMusica}`} className="pagina-dia caixa">
                                <img src={urlImagem(destaque.imagemCapa || destaque.idAlbumNavigation.capa)} alt=""
                                    onError={(e) => { e.currentTarget.src = CAPA_PADRAO; }} />
                                <div>
                                    <span className="etiqueta">{destaque.idGeneroNavigation.nome}</span>
                                    <h3>{destaque.titulo}</h3>
                                    <p className="texto-suave">{destaque.idAlbumNavigation.nome} • faixa {destaque.numeroFaixa} • {formatarDuracao(destaque.duracao)}</p>
                                    <p className="texto-fraco">
                                        {destaque.inicioRefrao !== null
                                            ? <>O refrão começa em <strong>{formatarDuracao(destaque.inicioRefrao)}</strong>.</>
                                            : "O início do refrão ainda não foi cadastrado."}
                                    </p>
                                </div>
                                <span className="seta"><i className="fa-solid fa-arrow-right"></i></span>
                            </Link>
                        </section>
                    )}

                    {/* ÁLBUNS */}
                    <section className="secao">
                        <div className="titulo-secao">
                            <h2>A discografia</h2>
                            <Link to="/albuns">Ver álbuns <i className="fa-solid fa-arrow-right"></i></Link>
                        </div>

                        <div className="grade-albuns-home">
                            {albuns.map((album) => (
                                <Link to={`/musicas?album=${album.idAlbum}`} className="album-home" key={album.idAlbum}>
                                    <img src={urlImagem(album.capa)} alt={`Capa de ${album.nome}`}
                                        onError={(e) => { e.currentTarget.src = CAPA_PADRAO; }} />
                                    <h3>{album.nome}</h3>
                                    <p>{nomesTipo[album.tipoLancamento]} • {album.dataLancamento.substring(0, 4)} • {album.totalMusicas} {album.totalMusicas === 1 ? "faixa" : "faixas"}</p>
                                </Link>
                            ))}
                        </div>
                    </section>

                    {/* SINGLES */}
                    {singles.length > 0 && (
                        <section className="secao">
                            <div className="titulo-secao">
                                <h2>Faixas que também saíram como single</h2>
                                <Link to="/musicas">Ver todas <i className="fa-solid fa-arrow-right"></i></Link>
                            </div>

                            <div className="grade-cards">
                                {singles.map((musica) => <CardMusica musica={musica} key={musica.idMusica} />)}
                            </div>
                        </section>
                    )}

                    {/* COMENTÁRIOS RECENTES */}
                    <section className="secao">
                        <div className="titulo-secao">
                            <h2>Os fãs escreveram</h2>
                        </div>

                        {comentarios.length === 0 ? (
                            <p className="mensagem caixa">Ainda não tem comentários. Abra uma música e escreva o primeiro!</p>
                        ) : (
                            <div className="grade-bilhetes">
                                {comentarios.map((c) => (
                                    <Link to={`/musicas/${c.idMusica}`} className="bilhete" key={c.idComentario}>
                                        <p>“{c.texto}”</p>
                                        <span>{c.nomeUsuario} sobre <strong>{c.tituloMusica}</strong> • {formatarData(c.dataComentario)}</span>
                                    </Link>
                                ))}
                            </div>
                        )}
                    </section>
                </>
            )}
        </LayoutPagina>
    );
}

export default Home;
