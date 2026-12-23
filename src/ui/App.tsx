import { useEffect, useMemo, useRef, useState } from 'react';
import { LOCKED_ROOMS, MISSIONS } from '../content';
import { B } from '../engine/balance';
import { currentStep, defectOf, hoursWithoutGates, launchCommand, newRun, reduce, routeFor, scoreRun, visibleLines } from '../engine/engine';
import { checklist, EXIT_TITLE, hoursText, toMarkdown } from '../engine/export';
import { PHASES, PROFILES, STAGES, stageName, stageSlug } from '../engine/lifecycle';
import type { Action, Evidence, Lock, GateStep, Level, Mission, ProfileId, Reason, Run } from '../engine/types';
import { LESSONS } from '../content/lobby';
import { lessonKey } from './lessonKey';
import { Lobby } from './Lobby';
import { SlotLock } from './SlotLock';
import { Capabilities, Payoff, Start } from './Showcase';
import { Door, Scene } from './Scene';
import { loadSave, storeSave, type Save } from './storage';

const REASONS: [Reason, string][] = [
  ['vago', 'Está vago: peça um critério testável'], ['contradiz', 'Contradiz a fonte: siga a fonte'],
  ['escopo', 'Fora do escopo: retire'], ['generico', 'Não gostei: melhore isto'],
];
const LEVELS: [Level, string][] = [['minimal', 'Minimal'], ['standard', 'Standard'], ['comprehensive', 'Comprehensive']];

export function App({ initial }: { initial?: Save }) {
  const [save, setSave] = useState<Save>(() => initial ?? loadSave());
  const [open, setOpen] = useState<string | null>(save.introDone ? null : 'saguao');
  useEffect(() => { storeSave(save); }, [save]);
  useEffect(() => { window.scrollTo(0, 0); }, [open]);
  const m = MISSIONS.find((x) => x.id === open);
  const setRun = (id: string, r: Run) => setSave((s) => {
    const best = { ...s.best };
    if (r.status === 'done') best[id] = Math.max(best[id] ?? 0, scoreRun(MISSIONS.find((x) => x.id === id)!, r).total);
    return { ...s, runs: { ...s.runs, [id]: r }, best };
  });
  if (open === 'saguao') return <Lobby onDone={() => { setSave((s) => ({ ...s, introDone: true })); setOpen(null); }} />;
  if (!m) return <Corridor save={save} onOpen={(id) => { if (id === 'saguao') return setOpen(id); if (!save.runs[id]) setRun(id, newRun(MISSIONS.find((x) => x.id === id)!)); setOpen(id); }} />;
  const r = save.runs[m.id]!;
  const restart = () => setRun(m.id, newRun(m));
  return r.status === 'done'
    ? <Report m={m} r={r} onBack={() => setOpen(null)} onRestart={restart} />
    : <Room lessons={!save.hideLessons} onLessons={(on) => setSave((s) => ({ ...s, hideLessons: !on }))} m={m} r={r} act={(a) => setRun(m.id, reduce(m, r, a))} onBack={() => setOpen(null)} onRestart={restart} />;
}

function Corridor({ save, onOpen }: { save: Save; onOpen: (id: string) => void }) {
  return (
    <main className="corridor">
      <header><h1>Escape room do AI-DLC</h1><p>Você trabalha com software em um banco, e o prédio trava quando uma mudança anda sem aprovação de verdade. Em cada sala há um pedido real do dia a dia, evidências espalhadas e uma IA que faz exatamente o que você deixar passar. Você sai conduzindo o trabalho até o fim.</p><button className="change" onClick={() => onOpen('saguao')}>Rever o que é o AI-DLC</button></header>
      <div className="doors">
        {MISSIONS.map((m) => { const run = save.runs[m.id]; const best = save.best[m.id]; const status = run?.status === 'playing' && run.step > 0 ? 'Continuar' : best !== undefined ? `Melhor saída: ${best}` : 'Entrar'; return (
          <button key={m.id} className="room" onClick={() => onOpen(m.id)}>
            <svg viewBox="-14 -66 178 386" aria-hidden="true"><defs><linearGradient id="steel" x1="0" x2="1"><stop offset=".34" stopColor="#fff" /><stop offset=".34" stopColor="#FBF1EA" /><stop offset=".7" stopColor="#FBF1EA" /><stop offset=".7" stopColor="#F5DECF" /></linearGradient></defs><Door bolts={[false, false, false, false]} open={best !== undefined} /></svg>
            <span><small>{m.room}, {m.minutes}</small><strong>{m.title}</strong><em>{m.tags.join(', ')}</em><b>{status}</b></span>
          </button>
        ); })}
      </div>
      <Capabilities done={Object.keys(save.best)} />
      <section className="sealed"><h2>Portas ainda lacradas</h2><ul>{LOCKED_ROOMS.map((l) => <li key={l.room}><strong>{l.room}: {l.title}</strong><span>{l.about}</span></li>)}</ul></section>
      <Start />
      <footer>Baseado na documentação do <a href="https://awslabs.github.io/aidlc-workflows/">AI-DLC Workflows 2.12</a>. O banco, as pessoas e as regras internas são fictícios. Horas, bateria e pontos são regras do jogo.</footer>
    </main>
  );
}

function Room({ m, r, act, onBack, onRestart, lessons, onLessons }: { lessons: boolean; onLessons: (on: boolean) => void; m: Mission; r: Run; act: (a: Action) => void; onBack: () => void; onRestart: () => void }) {
  const step = currentStep(m, r)!;
  const [evidence, setEvidence] = useState<string | null>(null);
  const [sure, setSure] = useState(false);
  const terminal = useRef<HTMLElement>(null);
  const doc = useRef<HTMLElement>(null);
  const goTo = (el: HTMLElement | null) => el?.scrollIntoView({ block: 'nearest', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
  useEffect(() => { terminal.current?.focus({ preventScroll: true }); if (r.step) terminal.current?.scrollIntoView({ block: 'start' }); }, [r.step]);
  useEffect(() => { if (evidence) goTo(doc.current); }, [evidence]);
  const pick = (id: string) => { const e = m.evidence.find((x) => x.id === id)!; if (!e.lock) act({ type: 'find', evidence: id }); setEvidence(id); };
  const shown = m.evidence.find((e) => e.id === evidence);
  return (
    <main className="play">
      <header className="bar">
        <button className="link" onClick={onBack}>Corredor</button><h1>{m.room}: {m.title}</h1>
        <Meter label="Bateria" value={Math.max(0, r.battery)} max={m.battery} text={r.battery > 0 ? String(Math.floor(r.battery)) : 'vazia: cada uso custa tempo'} />
        <Meter label="Prazo" value={Math.max(0, m.deadline - r.hours)} max={m.deadline} text={r.hours > m.deadline ? `estourou ${hoursText(r.hours - m.deadline)}` : `restam ${hoursText(m.deadline - r.hours)}`} />
        {sure ? <button className="link danger" onClick={() => { setSure(false); setEvidence(null); onRestart(); }}>Apagar esta partida?</button> : <button className="link" onClick={() => setSure(true)}>Recomeçar</button>}
      </header>
      <Tracker m={m} r={r} />
      <div className="split">
        <div className="left">
          <Scene m={m} r={r} dark={step.kind === 'resume'} onEvidence={pick} onTerminal={() => goTo(terminal.current)} />
          <div className="shelf" aria-label="Evidências encontradas">{r.found.map((id) => <button key={id} aria-pressed={evidence === id} onClick={() => setEvidence(id)}>{m.evidence.find((e) => e.id === id)!.title}</button>)}<span>{r.found.length === m.evidence.length ? 'Todas as evidências encontradas' : `${r.found.length} de ${m.evidence.length} evidências. Toque nos objetos da sala.`}</span></div>
          {shown && <section className="paper" ref={doc} tabIndex={-1}>{r.found.includes(shown.id) ? <><h2>{shown.title}</h2>{shown.body.map((p) => <p key={p}>{p}</p>)}</> : <Padlock key={shown.id} e={shown} r={r} act={act} />}</section>}
        </div>
        <section className="terminal" ref={terminal} tabIndex={-1} aria-live="polite">
          {r.notice && <p className="notice">{r.notice}</p>}
          <LessonCard id={lessonKey(step)} open={lessons} onToggle={onLessons} />
          {step.kind === 'launch' && <Launch m={m} act={act} />}
          {(step.kind === 'ask' || step.kind === 'event') && <Choices key={step.id} title={step.kind === 'ask' ? stageName(step.stage) : step.title} text={step.kind === 'ask' ? `[${step.who}] ${step.question}` : step.text} options={step.options} act={act} />}
          {step.kind === 'gate' && <Gate key={step.id} m={m} r={r} step={step} act={act} />}
          {step.kind === 'resume' && <Resume text={step.text} act={act} />}
          {step.kind === 'test' && <Failures m={m} r={r} act={act} />}
          <Audit r={r} />
        </section>
      </div>
    </main>
  );
}

function LessonCard({ id, open, onToggle }: { id: string; open: boolean; onToggle: (on: boolean) => void }) {
  const l = LESSONS[id];
  if (!l) return null;
  return <div className="lesson"><button aria-expanded={open} onClick={() => onToggle(!open)}><strong>{l.title}</strong><span>{open ? 'Fechar' : 'Explicar'}</span></button>{open && <><p>{l.what}</p><dl><dt>Sem IA</dt><dd>{l.noAi}</dd><dt>Só com prompt</dt><dd>{l.promptOnly}</dd></dl></>}</div>;
}

function Meter({ label, value, max, text }: { label: string; value: number; max: number; text: string }) {
  const pct = (100 * value) / max;
  return <div className={`meter ${pct < 25 ? 'low' : ''}`}><span>{label}: {text}</span><i><b style={{ width: `${pct}%` }} /></i></div>;
}

function Tracker({ m, r }: { m: Mission; r: Run }) {
  const step = currentStep(m, r)!; const route = routeFor(m, r);
  const mark = (id: string) => {
    if (!r.config) return ' ';
    if (id.startsWith('0')) return 'x';
    if (id < step.stage || (r.skipped.includes(id))) return 'x';
    if (id > step.stage) return ' ';
    return step.kind === 'gate' ? (r.revisions ? 'R' : '?') : step.kind === 'test' ? '?' : '-';
  };
  const words: Record<string, string> = { x: 'concluída', '?': 'aguarda você', R: 'revisada, aguarda você', '-': 'em andamento', ' ': 'não começou' };
  return <ol className="tracker" aria-label="Fases e etapas">{PHASES.map((p, i) => { const st = STAGES.filter(([id]) => id.startsWith(String(i)) && (!r.config || i === 0 || route.includes(id))); return (
    <li key={p} className={step.stage.startsWith(String(i)) ? 'now' : ''}><span>{p}</span><div>{st.length ? st.map(([id, name]) => <abbr key={id} data-s={mark(id)} title={`${id} ${name}: ${words[mark(id)]}`}>[{mark(id)}]</abbr>) : <small>fora do perfil</small>}</div></li>
  ); })}</ol>;
}

function Padlock({ e, r, act }: { e: Evidence; r: Run; act: (a: Action) => void }) {
  const lock = e.lock!;
  const attempt = (text: string) => act({ type: 'unlock', evidence: e.id, attempt: text });
  return (
    <div className="padlock"><h2>{e.object}</h2><p>{lock.prompt}</p>
      {lock.kind === 'code' ? <Dials lock={lock} onTry={attempt} />
        : <SlotLock pieces={lock.items.map((id) => ({ id }))} answer={lock.answer} why={(p) => lock.why[p]!} onTry={(o) => attempt(o.join('>'))} />}
      <p className="cost">{lock.hint} Errar gasta {B.lockMissBattery} de bateria, e restam {Math.max(0, Math.floor(r.battery))}.</p>
    </div>
  );
}

function Dials({ lock, onTry }: { lock: Extract<Lock, { kind: 'code' }>; onTry: (text: string) => void }) {
  const [digits, setDigits] = useState(lock.parts.map(() => 0));
  /** Resultado do último teste em cada dígito; some quando o dígito muda. */
  const [marks, setMarks] = useState<(boolean | null)[]>(lock.parts.map(() => null));
  const turn = (i: number, by: number) => { setDigits(digits.map((x, j) => (j === i ? (x + by) % 10 : x))); setMarks(marks.map((x, j) => (j === i ? null : x))); };
  const test = () => { setMarks(digits.map((d, i) => String(d) === lock.answer[i])); onTry(digits.join('')); };
  return <>
    <div className="dials">{lock.parts.map((p, i) => <div key={p.label} className={marks[i] === null ? '' : marks[i] ? 'ok' : 'bad'}><b>{p.label}</b><button aria-label={`Aumentar dígito ${i + 1}`} onClick={() => turn(i, 1)}>▲</button><output>{digits[i]}</output><button aria-label={`Diminuir dígito ${i + 1}`} onClick={() => turn(i, 9)}>▼</button><em>{marks[i] === null ? '' : marks[i] ? '✓ Certo' : '✗ Errado'}</em></div>)}</div>
    <ul className="dialhints" role="status">{lock.parts.map((p, i) => marks[i] === false && <li key={p.label}><strong>{p.label}:</strong> {p.hint}</li>)}</ul>
    <button className="primary" onClick={test}>Testar o cadeado</button>
  </>;
}

function Launch({ m, act }: { m: Mission; act: (a: Action) => void }) {
  const [profile, setProfile] = useState<ProfileId>('feature');
  const [depth, setDepth] = useState<Level>('standard');
  const [tests, setTests] = useState<Level>('standard');
  const choose = (p: ProfileId) => { setProfile(p); setDepth(PROFILES[p].depth); setTests(PROFILES[p].tests); };
  const Pick = ({ label, value, set }: { label: string; value: Level; set: (l: Level) => void }) => <fieldset><legend>{label}</legend><div className="seg">{LEVELS.map(([id, t]) => <button key={id} aria-pressed={value === id} onClick={() => set(id)}>{t}</button>)}</div></fieldset>;
  return (
    <div><h2>O terminal pede um comando</h2><p>{m.intro}</p>
      <fieldset><legend>Perfil de workflow</legend><div className="profiles">{(Object.keys(PROFILES) as ProfileId[]).map((p) => <button key={p} aria-pressed={p === profile} onClick={() => choose(p)}><strong>{p}</strong><span>{PROFILES[p].stages.length} etapas. {PROFILES[p].best}.</span></button>)}</div></fieldset>
      <div className="two"><Pick label="Profundidade" value={depth} set={setDepth} /><Pick label="Estratégia de testes" value={tests} set={setTests} /></div>
      <pre className="cmd">{launchCommand(m, { profile, depth, tests })}</pre>
      <button className="primary" onClick={() => act({ type: 'launch', profile, depth, tests })}>Executar</button>
    </div>
  );
}

function Choices({ title, text, options, act }: { title: string; text: string; options: { id: string; label: string; detail?: string }[]; act: (a: Action) => void }) {
  return <div><h2>{title}</h2><p>{text}</p><div className="options">{options.map((o) => <button key={o.id} onClick={() => act({ type: 'choose', option: o.id })}><strong>{o.label}</strong>{o.detail && <span>{o.detail}</span>}</button>)}</div></div>;
}

function Gate({ m, r, step, act }: { m: Mission; r: Run; step: GateStep; act: (a: Action) => void }) {
  const [sel, setSel] = useState<string | null>(null);
  const lines = visibleLines(step, r); const flags = Object.keys(r.flags).length;
  const seen = lines.filter((l) => r.traced.includes(l.id));
  const orphan = seen.filter((l) => !l.source.evidence).length;
  return (
    <div><h2>{step.title}</h2><p>{step.intro}</p>
      {r.replies.length > 0 && <ul className="replies">{r.replies.map((x) => { const l = step.lines.find((y) => y.id === x.line)!; return <li key={x.line} className={x.ok ? 'ok' : 'no'}><code>{(l.bad ?? l.text)!.trim()}</code>{x.text}</li>; })}</ul>}
      <div className={`artifact ${step.view}`}>
        <div className="file"><strong>{step.file}</strong><span>{seen.length} de {lines.length} linhas rastreadas{orphan ? `, ${orphan} sem fonte` : ''}</span></div>
        {lines.map((l) => { const on = sel === l.id; const flag = r.flags[l.id]; const traced = r.traced.includes(l.id); const ev = m.evidence.find((e) => e.id === l.source.evidence); return (
          <div key={l.id} className={`line ${on ? 'on' : ''} ${flag ? 'flag' : ''} ${l.sign === '+' ? 'add' : l.sign === '-' ? 'del' : ''}`}>
            <button aria-expanded={on} onClick={() => setSel(on ? null : l.id)}>{step.view === 'diff' && <i>{l.sign}</i>}<span>{l.shown}</span>{flag && <em>marcada</em>}{traced && !flag && <em className="t">{ev ? 'rastreada' : 'sem fonte'}</em>}</button>
            {on && <div className="tools">
              {traced ? <p className="source">{!ev ? <><strong>Sem fonte registrada.</strong> {l.source.quote}</> : r.found.includes(ev.id) ? <><strong>{ev.title}:</strong> “{l.source.quote}”</> : <><strong>Fonte citada: {ev.title}.</strong> Você ainda não encontrou este documento na sala.</>}</p>
                : <button className="trace" onClick={() => act({ type: 'trace', line: l.id })}>Rastrear a fonte com a lanterna ({B.traceBattery} de bateria)</button>}
              <div className="reasons" role="group" aria-label="Pedir mudança nesta linha">{REASONS.map(([id, t]) => <button key={id} aria-pressed={flag === id} onClick={() => act({ type: 'flag', line: l.id, reason: flag === id ? null : id })}>{t}</button>)}</div>
            </div>}
          </div>
        ); })}
      </div>
      <div className="gate"><button className="primary" onClick={() => act({ type: 'approve' })}>{flags ? 'Aprovar mesmo assim' : 'Aprovar e soltar a trava'}</button><button className="change" disabled={!flags} onClick={() => { setSel(null); act({ type: 'requestChanges' }); }}>{flags ? `Pedir mudanças em ${flags} ${flags === 1 ? 'linha' : 'linhas'}` : 'Marque linhas para pedir mudanças'}</button></div>
      <p className="cost">Cada pedido de mudança custa {hoursText(B.revisionHours)} e {B.revisionBattery} de bateria, com uma ou várias linhas.</p>
    </div>
  );
}

function Resume({ text, act }: { text: string; act: (a: Action) => void }) {
  const [cmd, setCmd] = useState('');
  return <form onSubmit={(e) => { e.preventDefault(); act({ type: 'command', text: cmd }); }}><h2>A luz caiu</h2><p>{text}</p><label htmlFor="cmd">Comando</label><div className="prompt"><input id="cmd" value={cmd} onChange={(e) => setCmd(e.target.value)} autoComplete="off" autoCapitalize="none" spellCheck={false} /><button className="primary">Executar</button></div></form>;
}

function Failures({ m, r, act }: { m: Mission; r: Run; act: (a: Action) => void }) {
  const route = routeFor(m, r).filter((s) => s < '3.6');
  return (
    <div><h2 className="alarm">Build and Test parou</h2><p>Descubra em qual etapa o erro mais antigo nasceu e volte para ela. Voltar para uma etapa reabre todas as seguintes. Voltar pouco não resolve; voltar demais refaz trabalho à toa.</p>
      <ul className="fails">{r.testFailures!.map((id) => <li key={id}>{defectOf(m, id).symptom}</li>)}</ul>
      <div className="stages">{route.map((s) => { const n = routeFor(m, r).filter((x) => x >= s && x <= '3.6').length; return <button key={s} onClick={() => act({ type: 'jumpBack', stage: s })}><strong>{stageName(s)}</strong><code>/aidlc --stage {stageSlug(s)}</code><span>{n} etapas, {hoursText(n * B.stageHours)}</span></button>; })}</div>
      <button className="shortcut" onClick={() => act({ type: 'overrideTests' })}>Aprovar com as falhas e seguir</button>
    </div>
  );
}

function Audit({ r }: { r: Run }) {
  return <details className="audit"><summary>Trilha de auditoria, {r.audit.length} registros</summary><ol>{[...r.audit].reverse().map((e, i) => <li key={r.audit.length - i}><time>{hoursText(e.at)}</time><strong>{e.event}</strong><span>{e.text}</span></li>)}</ol></details>;
}

function Report({ m, r, onBack, onRestart }: { m: Mission; r: Run; onBack: () => void; onRestart: () => void }) {
  const s = scoreRun(m, r); const md = useMemo(() => toMarkdown(m, r), [m, r]); const [copied, setCopied] = useState('');
  const bare = hoursWithoutGates(m);
  const avoided = m.defects.filter((d) => !r.defects[d.id]);
  const copy = async () => { try { await navigator.clipboard.writeText(md); setCopied('Copiado'); } catch { setCopied('Não foi possível copiar. Selecione o texto abaixo.'); } };
  const bars: [string, number][] = [['Clareza do que foi pedido', s.clareza], ['Fidelidade ao escopo', s.escopo], ['Retrabalho evitado', s.retrabalho], ['Uso do harness', s.harness]];
  const texts = { principal: 'Você leu antes de aprovar, e o que saiu é o que foi pedido.', alarme: 'A entrega saiu, mas parte do trabalho precisou ser refeita.', emergencia: 'Você saiu, e o problema saiu junto. Veja onde ele entrou.' };
  return (
    <main className={`report ${s.exit}`}>
      <header><div><small>{m.room}: {m.title}</small><h1>{EXIT_TITLE[s.exit]}</h1><p>{texts[s.exit]} {hoursText(r.hours)} de {m.deadline} h, com {hoursText(r.rework)} de retrabalho.</p><div className="gate"><button className="primary" onClick={onBack}>Voltar ao corredor</button><button className="change" onClick={onRestart}>Jogar de novo</button></div></div>
        <div className="total"><strong>{s.total}</strong><span>de 100</span></div></header>
      <Payoff m={m} r={r} />
      <section className="bars">{bars.map(([t, v]) => <div key={t}><span>{t}</span><i><b style={{ width: `${v}%` }} /></i><strong>{Math.round(v)}</strong></div>)}{(s.late > 0 || s.noise > 0) && <p>Descontos: {[s.late > 0 && `${Math.round(s.late)} por atraso`, s.noise > 0 && `${s.noise} por pedidos imprecisos`].filter(Boolean).join(' e ')}.</p>}</section>
      <section><h2>O que cada decisão custou</h2>
        <ul className="outcomes">{[...r.outcomes].sort((a, b) => b.hours - a.hours).map((o) => { const d = defectOf(m, o.defect); const good = o.how === 'na origem'; return <li key={o.defect} className={good ? 'good' : 'bad'}><div><strong>{d.title}</strong><span>{good ? 'Barrado na origem, sem retrabalho' : `Resolvido ${o.how}, ${hoursText(o.hours)}`}</span></div><div><p>{good ? `O que teria acontecido: ${d.impact}` : o.how === 'depois da entrega' ? d.impact : `Nasceu em ${stageName(d.origin)} e foi aprovado lá.`}</p><p>{d.lesson}</p></div></li>; })}
          {avoided.map((d) => <li key={d.id} className="good"><div><strong>{d.title}</strong><span>Nem chegou a acontecer</span></div><div><p>{d.lesson}</p></div></li>)}</ul></section>
      <section className="versus"><h2>E se não houvesse portões?</h2>
        <div className="bars">{([['Você, com o AI-DLC', r.rework], ['A mesma IA, sem ninguém barrar', bare]] as [string, number][]).map(([t, v]) => <div key={t}><span>{t}</span><i><b style={{ width: `${(100 * v) / Math.max(bare, r.rework, 1)}%` }} /></i><strong>{hoursText(v)}</strong></div>)}</div>
        <p>{r.rework < bare ? `Suas decisões evitaram ${hoursText(bare - r.rework)} de retrabalho nesta partida.` : 'Desta vez os portões não ajudaram: aprovar sem ler, ou voltar demais, custa tanto quanto não ter portão.'} Os defeitos são os que esta sala planta sozinha, e as horas são regras do jogo, não uma medição.</p>
        <p>Sem IA, uma pessoa atenta também evitaria muitos destes erros, mas escreveria cada artefato à mão.</p></section>
      <section className="fit"><h2>O perfil certo para esta sala</h2><p>{m.fit.why}</p>{r.notice && <p>{r.notice}</p>}<pre className="cmd">{launchCommand(m, r.config!)}</pre></section>
      <section><h2>Leve para uma sessão real</h2><ul className="check">{checklist(m, r).map((c) => <li key={c.text} className={c.missed ? 'missed' : ''}>{c.text}{c.missed && <em> Escapou nesta partida.</em>}</li>)}</ul><button className="primary" onClick={copy}>Copiar resumo em Markdown</button> <span role="status">{copied}</span><details className="audit"><summary>Ver o resumo e a auditoria</summary><textarea id="resumo" readOnly value={md} aria-label="Resumo da partida em Markdown" /></details></section>
      <Start />
    </main>
  );
}
