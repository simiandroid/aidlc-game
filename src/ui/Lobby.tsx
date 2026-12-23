import { useEffect, useRef, useState } from 'react';
import { CYCLE, CYCLE_SHUFFLED, MOMENTS, PATHS, PHASE_NOTES, REQUEST, VERDICT } from '../content/lobby';
import { Levers } from './Levers';

const Icon = ({ n }: { n: number }) => (
  <svg viewBox="0 0 120 80" aria-hidden="true">
    {n === 0 && <><g fill="#fff" stroke="#990000" strokeWidth={3}><rect x={26} y={34} width={50} height={36} /><rect x={32} y={26} width={50} height={36} /><rect x={38} y={18} width={50} height={36} /></g><path d="M46 29h34M46 37h34M46 45h20" stroke="#F0B998" strokeWidth={4} /><path d="M94 8l8 6-26 36-10 4 2-10z" fill="#EC0000" /></>}
    {n === 1 && <><path d="M18 12h64v36H44L30 60V48H18z" fill="#fff" stroke="#990000" strokeWidth={3} /><path d="M28 25h44M28 35h28" stroke="#F0B998" strokeWidth={4} /><path d="M62 38h44v26h-8v10L86 64H62z" fill="#EC0000" /></>}
    {n === 2 && <><rect x={36} y={4} width={48} height={74} fill="#3d0000" /><rect x={41} y={9} width={38} height={69} fill="#fff" /><rect x={46} y={15} width={28} height={18} fill="#F0B998" /><circle cx={49} cy={48} r={3} /><g fill="#EC0000">{[40, 51, 62].map((y) => <rect key={y} x={62} y={y} width={26} height={6} rx={2} />)}</g></>}
  </svg>
);

export function Lobby({ onDone }: { onDone: () => void }) {
  const [page, setPage] = useState(0);
  const [moment, setMoment] = useState(0);
  const [order, setOrder] = useState(CYCLE_SHUFFLED);
  const [result, setResult] = useState<'' | 'errou' | 'abriu'>('');
  const head = useRef<HTMLHeadingElement>(null);
  const first = useRef(true);
  useEffect(() => { if (first.current) { first.current = false; return; } window.scrollTo(0, 0); head.current?.focus({ preventScroll: true }); }, [page]);
  const last = moment === MOMENTS.length - 1;
  const titles = ['Antes de entrar, entenda a fechadura', 'O mesmo pedido, três caminhos', 'Monte o ciclo e abra o corredor'];
  return (
    <main className="lobby">
      <header><small>Saguão, 2 a 3 min</small><h1 ref={head} tabIndex={-1}>{titles[page]}</h1>
        {page === 0 && <p>AI-DLC é a sigla em inglês para ciclo de vida de desenvolvimento guiado por IA. A IA faz a maior parte do trabalho, em etapas, e as decisões continuam com as pessoas. Ele roda dentro do harness que você já usa, como Claude Code, Kiro, Codex, Cursor ou GitHub Copilot.</p>}
        {page === 1 && <p>Um banco pediu: <strong>{REQUEST}</strong> Avance os momentos e compare o que acontece em cada forma de trabalhar.</p>}
        {page === 2 && <p>As portas deste prédio seguem uma ordem. Coloque as quatro partes do ciclo na sequência em que acontecem em cada etapa.</p>}
      </header>
      {page === 0 && <>
        <section className="inout"><div><small>Entra uma frase</small><pre className="cmd">/aidlc Avisar o cliente quando o limite do cartão estiver acabando</pre></div><div><small>Sai uma entrega que você consegue explicar</small><ul>{['Requisitos', 'Desenho', 'Plano aprovado', 'Código', 'Testes', 'Plano de deploy', 'Auditoria'].map((x) => <li key={x}>{x}</li>)}</ul></div></section>
        <ol className="cycle">{CYCLE.map((c) => <li key={c.title}><strong>{c.title}</strong><span>{c.text}</span></li>)}</ol>
        <section><h2>O ciclo se repete por cinco fases</h2><ol className="phases">{PHASE_NOTES.map(([p, t]) => <li key={p}><strong>{p}</strong><span>{t}</span></li>)}</ol>
          <p>Um programa comum, sem IA, decide qual é a próxima etapa e quando parar. Por isso o caminho não muda de uma conversa para outra. Você escolhe o tamanho dele pelo perfil: 6 etapas para corrigir um defeito, 30 para uma funcionalidade completa.</p></section>
      </>}
      {page === 1 && <section>
        <ol className="moments" aria-label="Momentos do caso">{MOMENTS.map((x, i) => <li key={x.title}><button aria-current={i === moment ? 'step' : undefined} className={i <= moment ? 'past' : ''} onClick={() => setMoment(i)} aria-label={`Momento ${i + 1}: ${x.title}`}>{i + 1}</button></li>)}</ol>
        <h2 aria-live="polite">{MOMENTS[moment]!.title}</h2>
        <div className="paths">{PATHS.map((p, i) => <article key={p} className={i === 2 ? 'ours' : ''}><Icon n={i} /><h3>{p}</h3><p>{MOMENTS[moment]!.paths[i]}</p></article>)}</div>
        {!last ? <button className="primary" onClick={() => setMoment(moment + 1)}>Próximo momento</button> : <>
          <h2 className="gap">O que muda no fim</h2>
          <div className="verdict" role="table" aria-label="Comparação dos três caminhos">
            <div role="row"><span role="columnheader" />{PATHS.map((p) => <strong key={p} role="columnheader">{p}</strong>)}</div>
            {VERDICT.map((v) => <div key={v.title} role="row"><strong role="rowheader">{v.title}</strong>{v.paths.map((t, i) => <span key={t} role="cell" data-l={PATHS[i]}>{t}</span>)}</div>)}
          </div>
          <p>Um bom time sem IA também pergunta, revisa e registra. Um harness sozinho já lê o repositório, roda testes e pode planejar. O AI-DLC faz disso o caminho padrão, igual para todo mundo.</p>
          <p><strong>Nem sempre compensa.</strong> Para um script descartável ou uma dúvida rápida, um prompt basta. Os portões pedem a sua atenção, e o ganho vem quando o erro custa caro, outras pessoas dependem do trabalho ou alguém vai perguntar o porquê.</p>
        </>}
      </section>}
      {page === 2 && <section className="cyclelock">
        <Levers items={order} onChange={(o) => { setOrder(o); setResult(''); }} />
        {result === 'abriu' ? <div className="opened" role="status"><h2>Porta aberta</h2><p>É isso que você vai repetir em cada sala. Atrás de cada porta, a IA constrói uma entrega para o banco, e o resultado depende das suas decisões.</p><button className="primary" onClick={onDone}>Entrar no corredor</button></div>
          : <><button className="primary" onClick={() => setResult(order.join() === CYCLE.map((c) => c.title).join() ? 'abriu' : 'errou')}>Tentar abrir</button>{result === 'errou' && <p role="status">Ainda não. Pense no que a IA precisa saber antes de produzir, e no que só pode ser registrado depois da sua decisão.</p>}</>}
      </section>}
      <nav>{page > 0 && <button className="change" onClick={() => setPage(page - 1)}>Voltar</button>}
        {page === 0 && <button className="primary" onClick={() => setPage(1)}>Comparar com o jeito atual</button>}
        {page === 1 && last && <button className="primary" onClick={() => setPage(2)}>Ir para a fechadura</button>}
        {result !== 'abriu' && <button className="link" onClick={onDone}>Pular para o corredor</button>}</nav>
      <footer>Fontes: <a href="https://aws.amazon.com/blogs/devops/ai-driven-development-life-cycle/">artigo da AWS sobre o AI-DLC</a> e <a href="https://awslabs.github.io/aidlc-workflows/">documentação do AI-DLC Workflows</a>. O caso do limite do cartão é um exemplo inventado.</footer>
    </main>
  );
}
