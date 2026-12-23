/** Lista que a pessoa ordena com botões, usada nos cadeados de sequência. */
export function Levers({ items, onChange }: { items: string[]; onChange: (o: string[]) => void }) {
  const move = (i: number, by: number) => { const n = [...items]; const [x] = n.splice(i, 1); n.splice(i + by, 0, x!); onChange(n); };
  return <ol className="levers">{items.map((x, i) => <li key={x}><span>{x}</span><button disabled={!i} aria-label={`Subir ${x}`} onClick={() => move(i, -1)}>▲</button><button disabled={i === items.length - 1} aria-label={`Descer ${x}`} onClick={() => move(i, 1)}>▼</button></li>)}</ol>;
}
