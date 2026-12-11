import type { StatusSugestao } from "../types/sugestao";

const textos: Record<StatusSugestao, string> = {
    Pendente: "Em análise",
    Aprovada: "Aprovada",
    Recusada: "Recusada"
};

function SeloStatus({ status }: { status: StatusSugestao }) {
    return <span className={`etiqueta status-${status.toLowerCase()}`}>{textos[status]}</span>;
}

export default SeloStatus;
