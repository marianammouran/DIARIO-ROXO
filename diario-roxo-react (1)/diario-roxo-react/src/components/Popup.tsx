import type { ReactNode } from "react";

interface Props {
    titulo: string;
    aberto: boolean;
    aoFechar: () => void;
    children: ReactNode;
}

// Janela sobreposta (popup), usada nos formulários de cadastro
function Popup({ titulo, aberto, aoFechar, children }: Props) {
    if (!aberto) return null;

    return (
        <div className="fundo-popup" onClick={aoFechar}>
            {/* stopPropagation: clicar dentro do popup não fecha */}
            <div className="popup" role="dialog" aria-modal="true" onClick={(e) => e.stopPropagation()}>
                <div className="topo-popup">
                    <h2>{titulo}</h2>
                    <button type="button" className="fechar-popup" onClick={aoFechar} aria-label="Fechar">
                        <i className="fa-solid fa-xmark"></i>
                    </button>
                </div>
                {children}
            </div>
        </div>
    );
}

export default Popup;
