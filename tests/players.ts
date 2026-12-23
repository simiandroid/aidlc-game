import { currentStep, defectOf, newRun, reduce, repairStage, scoreRun, visibleLines } from '../src/engine/engine';
import { PROFILES } from '../src/engine/lifecycle';
import type { Action, Mission, ProfileId, Run, Step } from '../src/engine/types';

export type Player = (m: Mission, r: Run, s: Step) => Action;
export function play(m: Mission, player: Player) {
  let r = newRun(m);
  for (let i = 0; i < 200 && r.status === 'playing'; i++) r = reduce(m, r, player(m, r, currentStep(m, r)!));
  if (r.status !== 'done') throw new Error('a partida travou');
  return { run: r, score: scoreRun(m, r) };
}
interface Style { profile: ProfileId; tests?: 'minimal' | 'standard' | 'comprehensive'; answer: 'melhor' | 'pior'; catches: (n: number) => boolean; reason?: 'generico'; override?: boolean; falseFlags?: boolean }
/** Jogador roteirizado. `catches` recebe um contador de defeitos vistos e diz se este é percebido. */
export function scripted(st: Style): Player {
  let seen = 0; const verdict = new Map<string, boolean>(); const tried = new Set<string>();
  return (m, r, s) => {
    if (s.kind === 'launch') return { type: 'launch', profile: st.profile, depth: PROFILES[st.profile].depth, tests: st.tests ?? PROFILES[st.profile].tests };
    if (s.kind === 'resume') return { type: 'command', text: '/aidlc --resume' };
    if (s.kind === 'ask' || s.kind === 'event') {
      const good = [...s.options].sort((a, b) => (a.seeds?.length ?? 0) - (b.seeds?.length ?? 0) || (b.quality ?? 0) - (a.quality ?? 0));
      return { type: 'choose', option: (st.answer === 'melhor' ? good[0]! : good.at(-1)!).id };
    }
    if (s.kind === 'test') {
      if (st.override) return { type: 'overrideTests' };
      return { type: 'jumpBack', stage: r.testFailures!.map((d) => repairStage(m, r, d)).sort()[0]! };
    }
    if (r.revisions && (st.reason || tried.has(s.id))) return { type: 'approve' };
    for (const l of visibleLines(s, r)) {
      if (r.flags[l.id] || tried.has(s.id + l.id)) continue;
      const bad = l.defect && r.defects[l.defect] === 'latente';
      if (!bad) { if (st.falseFlags) { tried.add(s.id + l.id); return { type: 'flag', line: l.id, reason: 'contradiz' }; } continue; }
      if (!verdict.has(l.defect!)) verdict.set(l.defect!, st.catches(seen++));
      if (verdict.get(l.defect!)) { tried.add(s.id + l.id); return { type: 'flag', line: l.id, reason: st.reason ?? defectOf(m, l.defect!).accepts[0]! }; }
    }
    if (Object.keys(r.flags).length) { tried.add(s.id); return { type: 'requestChanges' }; }
    return { type: 'approve' };
  };
}
