import { Link } from "react-router-dom";
import "./NaoEncontrada.css";
import { sessaoValida } from "../../services/sessaoService";

function NaoEncontrada() {
    return (
        <main className="pagina-404">
            <div className="folha-404">
                <p className="nota-mao">ops... essa página foi arrancada do diário</p>
                <h1>404</h1>
                <p className="texto-suave">A página que você procurou não existe ou mudou de lugar.</p>
                <Link to={sessaoValida() ? "/home" : "/"} className="botao-roxo">
                    <i className="fa-solid fa-house"></i> Voltar para o início
                </Link>
            </div>
        </main>
    );
}

export default NaoEncontrada;
