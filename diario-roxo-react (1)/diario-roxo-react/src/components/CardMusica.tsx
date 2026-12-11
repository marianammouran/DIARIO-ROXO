import { Link } from "react-router-dom";
import type { Musica } from "../types/musica";
import { CAPA_PADRAO, formatarDuracao, urlImagem } from "../utils/formatacao";

// Cartão de música no estilo "foto colada no diário"
function CardMusica({ musica }: { musica: Musica }) {
    return (
        <Link to={`/musicas/${musica.idMusica}`} className="card-musica">
            <div className="foto-card">
                <img src={urlImagem(musica.imagemCapa || musica.idAlbumNavigation.capa)}
                    alt={`Capa de ${musica.idAlbumNavigation.nome}`}
                    onError={(e) => { e.currentTarget.src = CAPA_PADRAO; }} />
            </div>
            <h3>{musica.titulo}</h3>
            <p>{musica.idAlbumNavigation.nome} • faixa {musica.numeroFaixa}</p>
            <div className="rodape-card">
                <span className="etiqueta">{musica.idGeneroNavigation.nome}</span>
                <span>{formatarDuracao(musica.duracao)}</span>
            </div>
        </Link>
    );
}

export default CardMusica;
