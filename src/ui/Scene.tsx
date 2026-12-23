import type { KeyboardEvent, ReactNode } from 'react';
import type { Mission, Run } from '../engine/types';

interface Props { m: Mission; r: Run; dark: boolean; onEvidence: (id: string) => void; onTerminal: () => void }

function Hot({ label, done, onUse, x, y, w, h, children }: { label: string; done?: boolean; onUse: () => void; x: number; y: number; w: number; h: number; children: ReactNode }) {
  const key = (e: KeyboardEvent) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onUse(); } };
  return (
    <g className={`hot ${done ? 'done' : ''}`} role="button" tabIndex={0} aria-label={done ? `${label}, já encontrado` : label} onClick={onUse} onKeyDown={key} transform={`translate(${x} ${y})`}>
      <rect className="halo" x={-10} y={-10} width={w + 20} height={h + 20} rx={12} />
      {children}
      {done && <g transform={`translate(${w - 4} -4)`}><circle r={11} fill="#1fd18a" /><path d="M-5 0l4 4 7-8" fill="none" stroke="#06231b" strokeWidth={3} /></g>}
      <g className="tip" transform={`translate(${w / 2} ${h + 26})`}><rect x={-label.length * 4.6 - 10} y={-15} width={label.length * 9.2 + 20} height={24} rx={4} /><text textAnchor="middle" y={3}>{label}</text></g>
    </g>
  );
}

export function Door({ bolts, open, x = 0, y = 0, sign = true }: { bolts: boolean[]; open: boolean; x?: number; y?: number; sign?: boolean }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      {sign && <g transform="translate(18 -58)"><rect width={114} height={38} rx={5} fill={open ? '#1fd18a' : '#0d5a42'} /><text x={57} y={27} textAnchor="middle" className="exit" fill={open ? '#04261b' : '#c9f5e2'}>SAÍDA</text></g>}
      <rect x={-10} y={-10} width={170} height={320} fill="#041511" />
      <rect width={150} height={310} fill={open ? '#dffbee' : '#27443b'} />
      {open ? <path d="M0 0L52 26V292L0 310Z" fill="#34594d" /> : <>
        <path d="M0 0H150V310H0Z" fill="url(#steel)" />
        <rect x={16} y={18} width={118} height={92} fill="#17342b" /><rect x={22} y={24} width={106} height={80} fill="#0b221b" />
        <path d="M22 104L70 24H92L44 104Z" fill="#fff" opacity=".07" />
        <circle cx={20} cy={172} r={8} fill="#c9d8d1" /><rect x={14} y={168} width={36} height={8} rx={4} fill="#c9d8d1" />
        {bolts.map((free, i) => { const by = 126 + i * (170 / Math.max(1, bolts.length)); return (
          <g key={i}><rect x={92} y={by} width={44} height={13} rx={3} fill="#0b221b" /><rect className="bolt" x={free ? 88 : 114} y={by + 1} width={48} height={11} rx={3} fill={free ? '#1fd18a' : '#ff5a36'} /></g>
        ); })}
      </>}
    </g>
  );
}

const Plantao = () => (
  <g>
    <rect x={286} y={52} width={190} height={120} fill="#071c26" /><g fill="#12394a"><path d="M286 172V110h30v-22h34v50h26v-68h36v54h28v-30h36v78z" /></g>
    <g fill="#ffd98a">{[[298, 122], [326, 100], [336, 118], [386, 84], [396, 104], [386, 124], [424, 130], [452, 110], [462, 132]].map(([a, b], i) => <rect key={i} x={a} y={b} width={6} height={7} />)}</g>
    <path d="M286 52h190v120H286zM381 52v120M286 112h190" fill="none" stroke="#2f5b4e" strokeWidth={7} />
    <g transform="translate(20 96)"><rect width={96} height={304} rx={4} fill="#05130f" /><rect x={7} y={8} width={82} height={288} fill="#0d2a22" />
      {Array.from({ length: 11 }, (_, i) => <g key={i} transform={`translate(12 ${16 + i * 25})`}><rect width={72} height={19} rx={2} fill="#143d31" /><rect x={28} y={7} width={38} height={4} fill="#071a14" /><circle cx={8} cy={9} r={3} fill={i % 4 === 1 ? '#ff5a36' : '#1fd18a'} /><circle cx={17} cy={9} r={3} fill="#1fd18a" opacity={0.4} /></g>)}</g>
  </g>
);
const Loja = () => (
  <g>
    {[86, 178, 270].map((y, row) => <g key={y}><rect x={20} y={y + 62} width={250} height={9} fill="#3e6a5b" />
      {[0, 1, 2, 3].map((c) => { const h = 34 + ((row * 3 + c * 7) % 4) * 7; const w = 46 + ((row + c) % 3) * 5; return (
        <g key={c} transform={`translate(${30 + c * 60} ${y + 62 - h})`}><rect width={w} height={h} fill={['#c98f58', '#b87b45', '#d8a46e'][(row + c) % 3]} /><rect x={w * 0.68} width={w * 0.32} height={h} fill="#000" opacity=".14" /><rect x={w / 2 - 5} width={9} height={h} fill="#f1dcb8" opacity=".6" /></g>
      ); })}</g>)}
    <path d="M22 82V404M268 82V404" stroke="#54806f" strokeWidth={8} />
    <g transform="translate(320 60)"><rect width={150} height={64} rx={5} fill="#0f6a4d" /><text x={75} y={28} textAnchor="middle" className="wall">RETIRADA</text><text x={75} y={50} textAnchor="middle" className="wall small">balcão 1</text></g>
  </g>
);

const paper = (w: number, h: number, lines = 4) => <><rect x={4} y={5} width={w} height={h} fill="#000" opacity=".3" /><rect width={w} height={h} fill="#fbfcf9" />{Array.from({ length: lines }, (_, i) => <rect key={i} x={7} y={9 + i * ((h - 12) / lines)} width={(w - 14) * (i % 2 ? 0.65 : 1)} height={3.5} fill={i ? '#93a89f' : '#0f6a4d'} />)}</>;

type Art = { x: number; y: number; w: number; h: number; art: ReactNode };
const ART: Record<string, Record<string, Art>> = {
  plantao: {
    ticket: { x: 246, y: 336, w: 58, h: 40, art: <g transform="skewX(-14)">{paper(58, 36, 3)}</g> },
    recado: { x: 160, y: 322, w: 66, h: 50, art: <><path d="M4 50L10 20H56L62 50Z" fill="#c8351a" /><rect y={2} width={66} height={16} rx={8} fill="#ff5a36" /><rect y={6} width={16} height={18} rx={5} fill="#ff5a36" /><rect x={50} y={6} width={16} height={18} rx={5} fill="#ff5a36" /><g fill="#ffe1d8">{[0, 1, 2, 3, 4, 5].map((i) => <rect key={i} x={20 + (i % 3) * 10} y={27 + Math.floor(i / 3) * 9} width={6} height={5} />)}</g></> },
    perfis: { x: 150, y: 70, w: 100, h: 132, art: <><rect x={4} y={5} width={100} height={132} fill="#000" opacity=".3" /><rect width={100} height={132} fill="#fbfcf9" /><rect width={100} height={30} fill="#1fd18a" /><text x={50} y={21} textAnchor="middle" className="poster">PERFIS</text>{[7, 6, 15, 30].map((n, i) => <g key={n} transform={`translate(10 ${42 + i * 22})`}><rect width={80} height={12} fill="#dbe7e1" /><rect width={n * 2.6} height={12} fill="#0f6a4d" /></g>)}</> },
    tecnico: { x: 166, y: 416, w: 118, h: 58, art: <><rect width={118} height={58} rx={3} fill="#6d4a2c" /><rect x={5} y={5} width={108} height={48} rx={2} fill="#8a6039" /><rect x={42} y={14} width={34} height={9} rx={4} fill="#dfe8e3" /><rect x={39} y={30} width={40} height={16} rx={2} fill="#10201b" /><text x={59} y={43} textAnchor="middle" className="code">_ _ _</text></> },
  },
  loja: {
    visao: { x: 292, y: 330, w: 70, h: 44, art: <><rect x={4} y={5} width={70} height={44} fill="#000" opacity=".3" /><rect width={70} height={44} fill="#fbfcf9" /><path d="M0 0L35 26L70 0" fill="none" stroke="#93a89f" strokeWidth={3} /><circle cx={35} cy={24} r={8} fill="#ff5a36" /></> },
    mensagens: { x: 388, y: 158, w: 58, h: 82, art: <><rect width={58} height={82} rx={7} fill="#05130f" /><rect x={5} y={7} width={48} height={66} rx={2} fill="#bff3dc" /><rect x={10} y={14} width={30} height={13} rx={4} fill="#fff" /><rect x={18} y={33} width={30} height={13} rx={4} fill="#0f6a4d" /><rect x={10} y={52} width={34} height={13} rx={4} fill="#fff" /></> },
    caderno: { x: 214, y: 346, w: 56, h: 32, art: <g transform="skewX(-12)"><rect width={56} height={32} rx={3} fill="#ff5a36" /><rect x={8} width={5} height={32} fill="#a92b12" /><rect x={20} y={8} width={28} height={8} fill="#ffe1d8" /></g> },
    emergencia: { x: 296, y: 164, w: 64, h: 76, art: <><rect width={64} height={76} rx={3} fill="#1fd18a" /><path d="M36 8L18 42H31L26 68L47 32H33Z" fill="#06231b" /></> },
    tecnico: { x: 176, y: 412, w: 92, h: 78, art: <><rect width={92} height={78} rx={5} fill="#93a89f" /><rect x={6} y={6} width={80} height={66} rx={3} fill="#5e776c" /><g>{[0, 1, 2, 3].map((i) => <g key={i}><rect x={17 + i * 17} y={18} width={7} height={40} rx={3} fill="#1b332b" /><rect x={13 + i * 17} y={[40, 26, 34, 20][i]} width={15} height={9} rx={2} fill="#dfe8e3" /></g>)}</g></> },
  },
};

export function Scene({ m, r, dark, onEvidence, onTerminal }: Props) {
  const gates = m.steps.map((s, i) => ({ s, i })).filter(({ s }) => s.kind === 'gate' || s.kind === 'test');
  const left = m.deadline - r.hours;
  return (
    <svg className={`scene ${dark ? 'dark' : ''}`} viewBox="0 0 800 520" role="group" aria-label={`${m.room}: ${m.title}. Objetos que você pode examinar.`}>
      <defs>
        <linearGradient id="wall" x1="0" x2="1"><stop stopColor="#174b3e" /><stop offset="1" stopColor="#0f3a2f" /></linearGradient>
        <linearGradient id="steel" x1="0" x2="1"><stop stopColor="#3b6656" /><stop offset="1" stopColor="#284a3f" /></linearGradient>
        <radialGradient id="glow"><stop stopColor="#9ff5d2" stopOpacity=".38" /><stop offset="1" stopColor="#9ff5d2" stopOpacity="0" /></radialGradient>
        <linearGradient id="cone" x1="0" x2="0" y1="0" y2="1"><stop stopColor="#ffe9b8" stopOpacity=".34" /><stop offset="1" stopColor="#ffe9b8" stopOpacity="0" /></linearGradient>
      </defs>
      <rect width={800} height={410} fill="url(#wall)" /><rect y={400} width={800} height={120} fill="#0a2620" /><rect y={396} width={800} height={9} fill="#2f5b4e" />
      <path d="M0 520L120 405H340L300 520Z" fill="#fff" opacity=".03" />
      {m.theme === 'plantao' ? <Plantao /> : <Loja />}
      <path d="M330 0V22" stroke="#05130f" strokeWidth={5} /><path d="M290 40Q330 2 370 40Z" fill="#05130f" /><path d="M294 40H366L500 405H160Z" fill="url(#cone)" />
      <g transform="translate(500 64)"><rect width={92} height={42} rx={5} fill="#05130f" /><text x={46} y={29} textAnchor="middle" className={`clock ${left < 0 ? 'late' : ''}`}>{left < 0 ? '-' : ''}{Math.abs(left).toFixed(1).replace('.', ',')}h</text></g>
      <rect x={140} y={374} width={400} height={16} rx={2} fill="#a87446" /><rect x={140} y={388} width={400} height={7} fill="#6d4a2c" /><rect x={156} y={394} width={138} height={106} fill="#4f3420" /><rect x={506} y={394} width={18} height={106} fill="#4f3420" />
      <Hot label="Terminal" onUse={onTerminal} x={392} y={258} w={124} h={114}>
        <ellipse cx={62} cy={44} rx={130} ry={90} fill="url(#glow)" /><rect width={124} height={88} rx={6} fill="#05130f" /><rect x={7} y={7} width={110} height={70} rx={2} fill="#0d5a42" />
        <g fill="#9ff5d2"><rect x={14} y={16} width={44} height={5} /><rect x={14} y={28} width={78} height={5} opacity=".6" /><rect x={14} y={40} width={62} height={5} opacity=".6" /><rect className="cursor" x={14} y={54} width={11} height={13} /></g>
        <rect x={50} y={88} width={24} height={18} fill="#05130f" /><rect x={30} y={104} width={64} height={10} rx={3} fill="#05130f" />
      </Hot>
      <Door x={620} y={96} bolts={gates.map(({ i }) => r.step > i)} open={r.status === 'done'} />
      {dark && <path className="blackout" d="M0 0H800V520H0Z" />}
      {m.evidence.map((e) => { const a = ART[m.theme]![e.id]!; return (
        <g key={e.id} className={dark && e.id !== 'emergencia' && e.id !== 'caderno' ? 'inDark' : ''}><Hot label={e.object} done={r.found.includes(e.id)} onUse={() => onEvidence(e.id)} x={a.x} y={a.y} w={a.w} h={a.h}>{a.art}</Hot></g>
      ); })}
    </svg>
  );
}
