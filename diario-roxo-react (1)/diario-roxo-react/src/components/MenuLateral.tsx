import { NavLink } from "react-router-dom";
import logo from "../assets/logo-diario-roxo.svg";
import { obterUsuario } from "../services/sessaoService";

// NavLink marca o link da página atual com a classe "ativo"
const classeLink = ({ isActive }: { isActive: boolean }) => (isActive ? "ativo" : "");

function MenuLateral() {

    const usuario = obterUsuario();
    const ehAdmin = usuario?.tipoUsuario === "Admin";

    return (
        <aside className="menu-lateral">
            <div className="logo-menu">
                <img src={logo} alt="" />
                <span>Diário <em>Roxo!</em></span>
            </div>

            <nav className="menu-navegacao">
                <NavLink to="/home" className={classeLink}>
                    <i className="fa-solid fa-house"></i>
                    <span>Início</span>
                </NavLink>

                <NavLink to="/musicas" className={classeLink}>
                    <i className="fa-solid fa-music"></i>
                    <span>Músicas</span>
                </NavLink>

                <NavLink to="/albuns" className={classeLink}>
                    <i className="fa-solid fa-compact-disc"></i>
                    <span>Álbuns</span>
                </NavLink>

                <NavLink to="/sugerir" className={classeLink}>
                    <i className="fa-solid fa-envelope-open-text"></i>
                    <span>Sugerir música</span>
                </NavLink>

                {/* Links exibidos somente para administradores */}
                {ehAdmin && (
                    <>
                        <p className="titulo-menu">Administração</p>

                        <NavLink to="/painel" className={classeLink}>
                            <i className="fa-solid fa-chart-simple"></i>
                            <span>Painel</span>
                        </NavLink>

                        <NavLink to="/sugestoes" className={classeLink}>
                            <i className="fa-solid fa-inbox"></i>
                            <span>Sugestões</span>
                        </NavLink>

                        <NavLink to="/generos" className={classeLink}>
                            <i className="fa-solid fa-tags"></i>
                            <span>Gêneros</span>
                        </NavLink>

                        <NavLink to="/usuarios" className={classeLink}>
                            <i className="fa-solid fa-users"></i>
                            <span>Usuários</span>
                        </NavLink>
                    </>
                )}
            </nav>

            <p className="rodape-menu">feito com 💜 para os fãs</p>
        </aside>
    );
}

export default MenuLateral;
