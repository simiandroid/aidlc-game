import { useState } from 'react';

export interface Piece { id: string; text?: string }
interface Props {
  pieces: Piece[]; answer: string[]; slotLabels?: string[];
  /** Por que esta peça não entra nesta posição (0 = primeira). */
  why: (piece: string, position: number) => string;
  /** Chamado a cada teste, com a ordem tentada. */
  onTry: (order: string[], opened: boolean) => void;
}

/** Fechadura de sequência: encaixa peças em posições numeradas e explica cada erro. */
export function SlotLock({ pieces, answer, slotLabels, why, onTry }: Props) {
  const [slots, setSlots] = useState<(string | null)[]>(answer.map(() => null));
  const [right, setRight] = useState<boolean[]>(answer.map(() => false));
  const [wrong, setWrong] = useState<({ piece: string; text: string } | null)[]>(answer.map(() => null));
  const [message, setMessage] = useState('');
  const next = slots.indexOf(null);
  const opened = right.every(Boolean);
  const put = (id: string) => {
    if (next < 0) return;
    setSlots(slots.map((s, i) => (i === next ? id : s)));
    setMessage('');
  };
  const take = (i: number) => setSlots(slots.map((s, j) => (j === i ? null : s)));
  const test = () => {
    const order = slots as string[];
    const ok = order.map((s, i) => s === answer[i]);
    setRight(ok);
    setWrong(order.map((s, i) => (ok[i] ? null : { piece: s, text: why(s, i) })));
    setSlots(order.map((s, i) => (ok[i] ? s : null)));
    const n = ok.filter(Boolean).length;
    setMessage(n === ok.length ? 'Todas no lugar.' : `${n} de ${ok.length} no lugar. As outras voltaram para a bandeja, com o motivo em cada posição.`);
    onTry(order, n === ok.length);
  };
  return (
    <div className="slotlock">
      <ol className="slots">{slots.map((s, i) => { const bad = !s && wrong[i]; return (
        <li key={i} className={right[i] ? 'ok' : s ? 'full' : bad ? 'bad' : i === next ? 'next' : ''}>
          <b>{slotLabels?.[i] ?? `${i + 1}º`}</b>
          {right[i] ? <div><strong>{s}</strong><em>✓ Certo</em></div>
            : s ? <button onClick={() => take(i)} aria-label={`Tirar ${s} da posição ${i + 1}`}><strong>{s}</strong><em>Toque para tirar</em></button>
              : bad ? <div><em>✗ {bad.piece}</em><span>{bad.text}</span></div>
                : <div><span>{i === next ? 'A próxima peça entra aqui' : 'Vazio'}</span></div>}
        </li>); })}</ol>
      {!opened && <><h3>Peças</h3>
        <div className="tray">{pieces.filter((p) => !slots.includes(p.id)).map((p) => <button key={p.id} onClick={() => put(p.id)}><strong>{p.id}</strong>{p.text && <span>{p.text}</span>}</button>)}
          {next < 0 && <p>Todas as peças estão encaixadas. Teste a fechadura.</p>}</div>
        <button className="primary" disabled={next >= 0} onClick={test}>{next >= 0 ? `Encaixe mais ${slots.filter((s) => !s).length}` : 'Testar a fechadura'}</button></>}
      <p className="verdictline" role="status">{message}</p>
    </div>
  );
}
