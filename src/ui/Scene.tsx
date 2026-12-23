import type { KeyboardEvent, ReactNode } from 'react';
import type { Mission, Run } from '../engine/types';

interface Props { m: Mission; r: Run; dark: boolean; onEvidence: (id: string) => void; onTerminal: () => void }

function Hot({ label, done, onUse, x, y, w, h, children }: { label: string; done?: boolean; onUse: () => void; x: number; y: number; w: number; h: number; children: ReactNode }) {
  const key = (e: KeyboardEvent) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onUse(); } };
  return (
    <g className={`hot ${done ? 'done' : ''}`} role="button" tabIndex={0} aria-label={done ? `${label}, já encontrado` : label} onClick={onUse} onKeyDown={key} transform={`translate(${x} ${y})`}>
      <rect className="halo" x={-10} y={-10} width={w + 20} height={h + 20} rx={12} />
      {children}
      {done && <g transform={`translate(${w - 4} -4)`}><circle r={11} fill="#fff" /><path d="M-5 0l4 4 7-8" fill="none" stroke="#CC0000" strokeWidth={3} /></g>}
      <g className="tip" transform={`translate(${w / 2} ${h + 26})`}><rect x={-label.length * 4.6 - 10} y={-15} width={label.length * 9.2 + 20} height={24} /><text textAnchor="middle" y={3}>{label}</text></g>
    </g>
  );
}

export function Door({ bolts, open, x = 0, y = 0, sign = true }: { bolts: boolean[]; open: boolean; x?: number; y?: number; sign?: boolean }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      {sign && <g transform="translate(18 -58)"><rect width={114} height={38} fill={open ? '#fff' : '#CC0000'} stroke="#fff" strokeWidth={2} /><text x={57} y={31} textAnchor="middle" className="exit" fill={open ? '#CC0000' : '#fff'}>SAÍDA</text></g>}
      <rect x={-10} y={-10} width={170} height={320} fill="#0d0a0f" />
      <rect width={150} height={310} fill={open ? '#fff' : '#F5DECF'} />
      {open ? <path d="M0 0L52 26V292L0 310Z" fill="#F5DECF" /> : <>
        <path d="M0 0H150V310H0Z" fill="url(#steel)" />
        <rect x={16} y={18} width={118} height={92} fill="#F0B998" /><rect x={22} y={24} width={106} height={80} fill="#2a2230" />
        <path d="M22 104L70 24H92L44 104Z" fill="#fff" opacity=".07" />
        <circle cx={20} cy={172} r={8} fill="#000" /><rect x={14} y={168} width={36} height={8} fill="#000" />
        {bolts.map((free, i) => { const by = 126 + i * (170 / Math.max(1, bolts.length)); return (
          <g key={i}><rect x={92} y={by} width={44} height={13} fill="#0d0a0f" /><rect className="bolt" x={free ? 88 : 114} y={by + 1} width={48} height={11} fill={free ? '#F0B998' : '#CC0000'} /></g>
        ); })}
      </>}
    </g>
  );
}

const Operacoes = () => (
  <g>
    <rect x={286} y={52} width={190} height={120} fill="#0d0a14" /><g fill="#3a3040"><path d="M286 172V110h30v-22h34v50h26v-68h36v54h28v-30h36v78z" /></g>
    <g fill="#F0B998">{[[298, 122], [326, 100], [336, 118], [386, 84], [396, 104], [386, 124], [424, 130], [452, 110], [462, 132]].map(([a, b], i) => <rect key={i} x={a} y={b} width={6} height={7} />)}</g>
    <path d="M286 52h190v120H286zM381 52v120M286 112h190" fill="none" stroke="#F5DECF" strokeWidth={7} />
    <g transform="translate(20 96)"><rect width={96} height={304} fill="#000" /><rect x={7} y={8} width={82} height={288} fill="#1a151d" />
      {Array.from({ length: 11 }, (_, i) => <g key={i} transform={`translate(12 ${16 + i * 25})`}><rect width={72} height={19} fill="#3a3040" /><rect x={28} y={7} width={38} height={4} fill="#000" /><circle cx={8} cy={9} r={3} fill={i % 4 === 1 ? '#CC0000' : '#fff'} /><circle cx={17} cy={9} r={3} fill="#fff" opacity={0.4} /></g>)}</g>
  </g>
);
const Agencia = () => (
  <g>
    <rect x={18} y={82} width={258} height={314} fill="#0d0a0f" />
    {Array.from({ length: 24 }, (_, i) => { const c = i % 4; const row = Math.floor(i / 4); return (
      <g key={i} transform={`translate(${26 + c * 61} ${90 + row * 50})`}><rect width={56} height={45} fill="url(#steel)" /><rect x={4} y={4} width={48} height={37} fill="none" stroke="#F0B998" strokeWidth={2} /><circle cx={42} cy={23} r={5} fill="#990000" /><rect x={41} y={23} width={2} height={8} fill="#990000" /><rect x={9} y={12} width={20} height={7} fill="#CC0000" opacity={i % 5 === 2 ? 1 : 0.35} /></g>
    ); })}
    <g transform="translate(296 60)"><rect width={184} height={64} fill="#0d0a0f" stroke="#F0B998" strokeWidth={4} /><text x={92} y={28} textAnchor="middle" className="wall">CONTESTAÇÕES</text><text x={92} y={50} textAnchor="middle" className="wall small">mesa 4</text></g>
  </g>
);

const paper = (w: number, h: number, lines = 4) => <><rect x={4} y={5} width={w} height={h} fill="#000" opacity=".3" /><rect width={w} height={h} fill="#fff" />{Array.from({ length: lines }, (_, i) => <rect key={i} x={7} y={9 + i * ((h - 12) / lines)} width={(w - 14) * (i % 2 ? 0.65 : 1)} height={3.5} fill={i ? '#F0B998' : '#CC0000'} />)}</>;

type Art = { x: number; y: number; w: number; h: number; art: ReactNode };
const ART: Record<string, Record<string, Art>> = {
  operacoes: {
    ticket: { x: 246, y: 336, w: 58, h: 40, art: <g transform="skewX(-14)">{paper(58, 36, 3)}</g> },
    recado: { x: 160, y: 322, w: 66, h: 50, art: <><path d="M4 50L10 20H56L62 50Z" fill="#F0B998" /><rect y={2} width={66} height={16} rx={8} fill="#fff" /><rect y={6} width={16} height={18} fill="#fff" /><rect x={50} y={6} width={16} height={18} fill="#fff" /><g fill="#CC0000">{[0, 1, 2, 3, 4, 5].map((i) => <rect key={i} x={20 + (i % 3) * 10} y={27 + Math.floor(i / 3) * 9} width={6} height={5} />)}</g></> },
    perfis: { x: 150, y: 70, w: 100, h: 132, art: <><rect x={4} y={5} width={100} height={132} fill="#000" opacity=".3" /><rect width={100} height={132} fill="#fff" /><rect width={100} height={30} fill="#CC0000" /><text x={50} y={21} textAnchor="middle" className="poster">PERFIS</text>{[7, 6, 15, 30].map((n, i) => <g key={n} transform={`translate(10 ${42 + i * 22})`}><rect width={80} height={12} fill="#F5DECF" /><rect width={n * 2.6} height={12} fill="#CC0000" /></g>)}</> },
    tecnico: { x: 166, y: 416, w: 118, h: 58, art: <><rect width={118} height={58} fill="#8a3a28" /><rect x={5} y={5} width={108} height={48} fill="#EA6F5D" /><rect x={42} y={14} width={34} height={9} fill="#fff" /><rect x={39} y={30} width={40} height={16} fill="#000" /><text x={59} y={43} textAnchor="middle" className="code">_ _ _</text></> },
  },
  agencia: {
    visao: { x: 292, y: 330, w: 70, h: 44, art: <><rect x={4} y={5} width={70} height={44} fill="#000" opacity=".3" /><rect width={70} height={44} fill="#fff" /><path d="M0 0L35 26L70 0" fill="none" stroke="#F0B998" strokeWidth={3} /><circle cx={35} cy={24} r={8} fill="#CC0000" /></> },
    mensagens: { x: 388, y: 158, w: 58, h: 82, art: <><rect width={58} height={82} rx={7} fill="#000" /><rect x={5} y={7} width={48} height={66} fill="#F5DECF" /><rect x={10} y={14} width={30} height={13} fill="#fff" /><rect x={18} y={33} width={30} height={13} fill="#CC0000" /><rect x={10} y={52} width={34} height={13} fill="#fff" /></> },
    caderno: { x: 214, y: 346, w: 56, h: 32, art: <g transform="skewX(-12)"><rect width={56} height={32} fill="#EA6F5D" /><rect x={8} width={5} height={32} fill="#990000" /><rect x={20} y={8} width={28} height={8} fill="#fff" /></g> },
    emergencia: { x: 296, y: 164, w: 64, h: 76, art: <><rect width={64} height={76} fill="#fff" /><path d="M36 8L18 42H31L26 68L47 32H33Z" fill="#CC0000" /></> },
    tecnico: { x: 176, y: 412, w: 92, h: 78, art: <><rect width={92} height={78} fill="#F0B998" /><rect x={6} y={6} width={80} height={66} fill="#EA6F5D" /><g>{[0, 1, 2, 3].map((i) => <g key={i}><rect x={17 + i * 17} y={18} width={7} height={40} fill="#0d0a0f" /><rect x={13 + i * 17} y={[40, 26, 34, 20][i]} width={15} height={9} fill="#fff" /></g>)}</g></> },
  },
};

export function Scene({ m, r, dark, onEvidence, onTerminal }: Props) {
  const gates = m.steps.map((s, i) => ({ s, i })).filter(({ s }) => s.kind === 'gate' || s.kind === 'test');
  const left = m.deadline - r.hours;
  return (
    <svg className={`scene ${dark ? 'dark' : ''}`} viewBox="0 0 800 520" role="group" aria-label={`${m.room}: ${m.title}. Objetos que você pode examinar.`}>
      <defs>
        <linearGradient id="wall" x1="0" x2="1"><stop offset=".6" stopColor="#3a3040" /><stop offset=".6" stopColor="#30273a" /></linearGradient>
        <linearGradient id="steel" x1="0" x2="1"><stop offset=".34" stopColor="#fff" /><stop offset=".34" stopColor="#FBF1EA" /><stop offset=".7" stopColor="#FBF1EA" /><stop offset=".7" stopColor="#F5DECF" /></linearGradient>
        <pattern id="scan" width={4} height={4} patternUnits="userSpaceOnUse"><rect width={4} height={2} fill="#000" /></pattern>
        <radialGradient id="glow"><stop stopColor="#fff" stopOpacity=".38" /><stop offset="1" stopColor="#fff" stopOpacity="0" /></radialGradient>
        <linearGradient id="cone" x1="0" x2="0" y1="0" y2="1"><stop stopColor="#FBF1EA" stopOpacity=".34" /><stop offset="1" stopColor="#FBF1EA" stopOpacity="0" /></linearGradient>
      </defs>
      <rect width={800} height={410} fill="url(#wall)" /><rect y={400} width={800} height={120} fill="#17131a" /><rect y={396} width={800} height={9} fill="#55485a" />
      <path d="M0 520L120 405H340L300 520Z" fill="#fff" opacity=".03" />
      {m.theme === 'operacoes' ? <Operacoes /> : <Agencia />}
      <path d="M330 0V22" stroke="#000" strokeWidth={5} /><path d="M290 40Q330 2 370 40Z" fill="#000" /><path d="M294 40H366L500 405H160Z" fill="url(#cone)" />
      <g transform="translate(500 64)"><rect width={92} height={42} fill="#000" /><text x={46} y={29} textAnchor="middle" className={`clock ${left < 0 ? 'late' : ''}`}>{left < 0 ? '-' : ''}{Math.abs(left).toFixed(1).replace('.', ',')}h</text></g>
      <rect x={140} y={374} width={400} height={16} fill="#F0B998" /><rect x={140} y={388} width={400} height={7} fill="#8a3a28" /><rect x={156} y={394} width={138} height={106} fill="#6e2a1c" /><rect x={506} y={394} width={18} height={106} fill="#6e2a1c" />
      <Hot label="Terminal" onUse={onTerminal} x={392} y={258} w={124} h={114}>
        <ellipse cx={62} cy={44} rx={130} ry={90} fill="url(#glow)" /><rect width={124} height={88} fill="#000" /><rect x={7} y={7} width={110} height={70} fill="#241a2b" />
        <g fill="#F0B998"><rect x={14} y={16} width={44} height={5} /><rect x={14} y={28} width={78} height={5} opacity=".6" /><rect x={14} y={40} width={62} height={5} opacity=".6" /><rect className="cursor" x={14} y={54} width={11} height={13} /></g>
        <rect x={50} y={88} width={24} height={18} fill="#000" /><rect x={30} y={104} width={64} height={10} fill="#000" />
      </Hot>
      <Door x={620} y={96} bolts={gates.map(({ i }) => r.step > i)} open={r.status === 'done'} />
      <rect className="crt" width={800} height={520} fill="url(#scan)" />
      {dark && <path className="blackout" d="M0 0H800V520H0Z" />}
      {m.evidence.map((e) => { const a = ART[m.theme]![e.id]!; return (
        <g key={e.id} className={dark && e.id !== 'emergencia' && e.id !== 'caderno' ? 'inDark' : ''}><Hot label={e.object} done={r.found.includes(e.id)} onUse={() => onEvidence(e.id)} x={a.x} y={a.y} w={a.w} h={a.h}>{a.art}</Hot></g>
      ); })}
    </svg>
  );
}
