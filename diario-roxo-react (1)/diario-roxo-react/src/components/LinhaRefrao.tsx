import { formatarDuracao } from "../utils/formatacao";

interface Props {
    inicioRefrao: number;
    duracao: number;
}

// Linha do tempo da música com a marcação de onde o refrão começa
function LinhaRefrao({ inicioRefrao, duracao }: Props) {
    const porcentagem = Math.min(100, Math.max(0, (inicioRefrao / duracao) * 100));

    return (
        <div className="linha-refrao">
            <p>O refrão começa em <strong>{formatarDuracao(inicioRefrao)}</strong>. Dá o play e pula direto para ele!</p>

            <div className="linha-tempo" aria-label={`Refrão começa em ${formatarDuracao(inicioRefrao)}`}>
                <div className="antes" style={{ width: `${porcentagem}%` }}></div>
                <span className="marcador" style={{ left: `${porcentagem}%` }}>
                    refrão {formatarDuracao(inicioRefrao)}
                </span>
            </div>

            <div className="tempos">
                <span>0:00</span>
                <span>{formatarDuracao(duracao)}</span>
            </div>
        </div>
    );
}

export default LinhaRefrao;
