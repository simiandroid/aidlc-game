import { CAPABILITIES, PAYOFF, STARTERS } from '../src/content/showcase';
import { describe, expect, it } from 'vitest';
import { MISSIONS } from '../src/content';
import { cartao } from '../src/content/cartao';
import { pix } from '../src/content/pix';
import { LESSONS, MOMENTS, PATHS, VERDICT } from '../src/content/lobby';
import { currentStep, hoursWithoutGates, newRun, reduce } from '../src/engine/engine';
import { PROFILES } from '../src/engine/lifecycle';
import type { Action, Mission } from '../src/engine/types';
import { lessonKey } from '../src/ui/lessonKey';
import { play, scripted } from './players';

const ideal = (m: Mission) => (m === pix ? 'bugfix' : 'classic') as 'bugfix' | 'classic';
const walk = (m: Mission, ...as: Action[]) => as.reduce((r, a) => reduce(m, r, a), newRun(m));

it('as contagens de etapas batem com o guia oficial', () => {
  const n = Object.fromEntries(Object.entries(PROFILES).map(([k, v]) => [k, v.stages.length]));
  expect(n).toEqual({ classic: 15, express: 7, feature: 30, enterprise: 30, mvp: 20, poc: 5, bugfix: 6, refactor: 7, infra: 12, 'security-patch': 7, workshop: 23 });
});

describe.each(MISSIONS)('conteúdo de $id', (m) => {
  it('toda referência aponta para algo que existe', () => {
    const defects = new Set(m.defects.map((d) => d.id)); const evidence = new Set(m.evidence.map((e) => e.id));
    for (const s of m.steps) {
      if (s.kind === 'gate') { s.seeds.forEach((d) => expect(defects).toContain(d)); s.lines.forEach((l) => { if (l.defect) expect(defects).toContain(l.defect); if (l.source.evidence) expect(evidence).toContain(l.source.evidence); expect(l.text ?? l.bad).toBeTruthy(); }); }
      if (s.kind === 'ask' || s.kind === 'event') s.options.forEach((o) => o.seeds?.forEach((d) => expect(defects).toContain(d)));
    }
  });
  it('é determinística', () => {
    const p = () => play(m, scripted({ profile: ideal(m), answer: 'melhor', catches: (n) => n % 2 === 0 }));
    expect(p()).toEqual(p());
  });
  it('termina com qualquer perfil', () => {
    for (const profile of Object.keys(PROFILES) as (keyof typeof PROFILES)[]) for (const answer of ['melhor', 'pior'] as const) expect(play(m, scripted({ profile, answer, catches: () => false })).run.status).toBe('done');
  });
  it('recompensa revisão criteriosa, e não velocidade nem recusa em massa', () => {
    const base = { profile: ideal(m), answer: 'melhor' as const };
    const careful = play(m, scripted({ ...base, catches: () => true })).score;
    const half = play(m, scripted({ ...base, catches: (n) => n % 2 === 0 })).score;
    const stamp = play(m, scripted({ ...base, answer: 'pior', catches: () => false, override: true })).score;
    const vague = play(m, scripted({ ...base, catches: () => true, reason: 'generico' })).score;
    const rejectAll = play(m, scripted({ ...base, catches: () => true, falseFlags: true })).score;
    const wrongProfile = play(m, scripted({ ...base, profile: m === pix ? 'feature' : 'express', catches: () => true })).score;
    console.log(m.id, JSON.stringify({ careful, half, stamp, vague, rejectAll, wrongProfile }, null, 0));
    expect(careful.total).toBeGreaterThanOrEqual(95);
    expect(half.total).toBeLessThan(careful.total - 10);
    expect(stamp.total).toBeLessThan(35);
    expect(vague.total).toBeLessThan(60);
    expect(rejectAll.total).toBeLessThan(careful.total - 5);
    expect(wrongProfile.exit).not.toBe('principal');
  });
});

it('defeito aprovado reaparece no artefato seguinte e custa mais', () => {
  const start: Action[] = [{ type: 'launch', profile: 'bugfix', depth: 'minimal', tests: 'minimal' }, { type: 'approve' }, { type: 'choose', option: 'a' }, { type: 'choose', option: 'b' }];
  const early = walk(pix, ...start, { type: 'flag', line: 'rf4', reason: 'escopo' }, { type: 'requestChanges' });
  const late = walk(pix, ...start, { type: 'approve' }, { type: 'flag', line: 'p4', reason: 'escopo' }, { type: 'requestChanges' });
  expect(early.outcomes[0]).toMatchObject({ how: 'na origem', hours: 0 });
  expect(late.outcomes[0]).toMatchObject({ how: 'mais adiante', hours: 1 });
});

it('voltar para depois da origem não corrige a falha', () => {
  let r = walk(cartao, { type: 'launch', profile: 'classic', depth: 'standard', tests: 'standard' }, { type: 'choose', option: 'a' }, { type: 'choose', option: 'a' }, { type: 'approve' }, { type: 'approve' }, { type: 'approve' }, { type: 'command', text: '/aidlc --resume' }, { type: 'choose', option: 'c' }, { type: 'approve' });
  expect(currentStep(cartao, r)?.kind).toBe('test');
  expect(r.testFailures).toEqual(['doisMin', 'dependencia']);
  r = reduce(cartao, r, { type: 'jumpBack', stage: '2.7' });
  expect(r.testFailures).toEqual(['doisMin']);
  r = reduce(cartao, r, { type: 'jumpBack', stage: '2.3' });
  expect(r.status).toBe('done');
});

it('cadeado errado gasta bateria e o certo entrega a evidência', () => {
  let r = walk(pix, { type: 'find', evidence: 'tecnico' }, { type: 'unlock', evidence: 'tecnico', attempt: '123' });
  expect(r.found).toEqual([]); expect(r.battery).toBe(pix.battery - 2);
  r = reduce(pix, r, { type: 'unlock', evidence: 'tecnico', attempt: '663' });
  expect(r.found).toEqual(['tecnico']);
});

it('todo passo jogável tem uma explicação', () => {
  for (const m of MISSIONS) for (const s of m.steps) expect(LESSONS[lessonKey(s)], `${m.id}/${s.id}`).toBeTruthy();
  for (const x of [...MOMENTS, ...VERDICT]) expect(x.paths).toHaveLength(PATHS.length);
});

it('o custo sem portões soma só o que a sala planta', () => {
  expect(hoursWithoutGates(pix)).toBe(4 + 5 + 6 + 5 + 4);
});

it('a vitrine só promete salas que existem e o relatório conta o que a partida produziu', () => {
  for (const c of CAPABILITIES) for (const id of c.seenIn) expect(MISSIONS.some((m) => m.id === id)).toBe(true);
  for (const m of MISSIONS) expect(PAYOFF[m.id]).toBeTruthy();
  for (const s of STARTERS) expect(Object.keys(PROFILES)).toContain(s.cmd.split(' ')[1]);
});
