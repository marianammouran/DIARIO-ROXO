import type { ReactNode } from "react";
import MenuLateral from "./MenuLateral";
import MenuUsuario from "./MenuUsuario";

interface Props {
    titulo?: string;
    subtitulo?: string;
    // conteúdo extra do cabeçalho (ex.: campo de pesquisa)
    cabecalho?: ReactNode;
    classe?: string;
    children: ReactNode;
}

// Estrutura comum das páginas: menu lateral + cabeçalho + conteúdo
function LayoutPagina({ titulo, subtitulo, cabecalho, classe = "", children }: Props) {
    return (
        <div className="layout-principal">

            <MenuLateral />

            <main className={`conteudo-principal ${classe}`}>
                <header className="cabecalho">
                    {cabecalho ?? (
                        <div className="titulo-pagina">
                            <h1>{titulo}</h1>
                            {subtitulo && <p>{subtitulo}</p>}
                        </div>
                    )}

                    <MenuUsuario />
                </header>

                {children}
            </main>
        </div>
    );
}

export default LayoutPagina;
