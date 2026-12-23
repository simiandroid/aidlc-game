import { useState } from 'react';
import { BEYOND, CAPABILITIES, PAYOFF, SETUP, STARTERS } from '../content/showcase';
import { producedBy } from '../engine/export';
import type { Mission, Run } from '../engine/types';

/** Mural do corredor: acende conforme as salas são concluídas. */
export function Capabilities({ done }: { done: string[] }) {
  const seen = CAPABILITIES.filter((c) => c.seenIn.some((id) => done.includes(id))).length;
  return (
    <section className="showcase"><h2>Do que o AI-DLC é capaz</h2>
      <p>{seen === 0 ? 'Cada item acende quando você vê acontecer em uma sala.' : seen < CAPABILITIES.length ? `Você já viu ${seen} de ${CAPABILITIES.length} acontecerem. O resto está atrás da outra porta.` : 'Você viu tudo isto acontecer, e tomou as decisões.'}</p>
      <ul className="caps">{CAPABILITIES.map((c) => { const on = c.seenIn.some((id) => done.includes(id)); return <li key={c.title} className={on ? 'on' : ''}><strong>{c.title}</strong><span>{c.text}</span><em>{on ? 'Você viu acontecer' : `Veja na ${c.seenIn.map((id) => (id === 'pix' ? 'sala 1' : 'sala 2')).join(' ou na ')}`}</em></li>; })}</ul>
      <h3>E também, fora destas salas</h3><ul className="beyond">{BEYOND.map((b) => <li key={b}>{b}</li>)}</ul>
    </section>
  );
}

/** Primeira coisa do relatório: o que ficou pronto e quem fez o quê. */
export function Payoff({ m, r }: { m: Mission; r: Run }) {
  const p = PAYOFF[m.id];
  if (!p) return null;
  const late = r.outcomes.filter((o) => o.how === 'depois da entrega').length;
  const { files, decisions } = producedBy(m, r);
  return (
    <section className="payoff">
      <div className="phone" aria-label={`Tela do app: ${p.title}`} role="img"><b>{p.screen.app}</b><dl>{p.screen.lines.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl><strong>{p.screen.ok}</strong></div>
      <div><h2>{p.title}</h2><p>{p.text}{late > 0 && ` Antes disso, foi preciso corrigir ${late === 1 ? 'um problema que saiu' : `${late} problemas que saíram`} junto com a entrega.`}</p>
        <div className="split2"><div><h3>A IA produziu</h3><ul>{files.map((f) => <li key={f}><code>{f}</code></li>)}</ul></div>
          <div><h3>Você decidiu</h3><p><strong className="big">{decisions}</strong> vezes, entre respostas, aprovações e pedidos de mudança. Tudo ficou na auditoria.</p></div></div></div>
    </section>
  );
}

export function Start() {
  const [i, setI] = useState(0);
  const [copied, setCopied] = useState('');
  const s = STARTERS[i]!;
  const copy = async () => { try { await navigator.clipboard.writeText(s.cmd); setCopied('Copiado'); } catch { setCopied('Selecione o comando e copie.'); } };
  return (
    <section className="start"><h2>Experimente no seu próximo trabalho</h2>
      <ol className="setup">{SETUP.map(([t, d]) => <li key={t}><strong>{t}</strong><span>{d}</span></li>)}</ol>
      <h3>O que você tem para fazer?</h3>
      <div className="picks">{STARTERS.map((x, n) => <button key={x.label} aria-pressed={n === i} onClick={() => { setI(n); setCopied(''); }}>{x.label}</button>)}</div>
      <pre className="cmd">{s.cmd}</pre><p>{s.why}</p>
      <div className="gate"><button className="primary" onClick={copy}>Copiar comando</button><a href="https://awslabs.github.io/aidlc-workflows/">Abrir o guia oficial</a><span role="status">{copied}</span></div>
      <p>No Codex, use $aidlc no lugar de /aidlc. Em um banco, confirme antes se a ferramenta e o modelo de IA estão liberados para o seu repositório.</p>
    </section>
  );
}
