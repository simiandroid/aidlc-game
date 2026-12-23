import { defectOf, launchCommand, scoreRun } from './engine';
import type { Mission, Run } from './types';

export const EXIT_TITLE = { principal: 'Saiu pela porta principal', alarme: 'Saiu com o alarme tocando', emergencia: 'Saiu pela saída de emergência' };
export const hoursText = (n: number) => `${Number(n.toFixed(1)).toLocaleString('pt-BR')} h`;

/** Itens que escaparam primeiro; os que a pessoa já domina ficam no fim. */
export function checklist(m: Mission, r: Run): { text: string; missed: boolean }[] {
  const rows = m.defects.map((d) => {
    const o = r.outcomes.find((x) => x.defect === d.id);
    return { text: d.practice, missed: !!o && o.how !== 'na origem' };
  });
  return rows.sort((a, b) => Number(b.missed) - Number(a.missed));
}

export function toMarkdown(m: Mission, r: Run): string {
  const s = scoreRun(m, r);
  return [
    `# ${m.room}: ${m.title}`, '',
    `${EXIT_TITLE[s.exit]}, ${s.total} de 100. ${hoursText(r.hours)} de ${m.deadline} h, sendo ${hoursText(r.rework)} de retrabalho.`, '',
    '## Comando usado', '', '```text', launchCommand(m, r.config!), '```', '',
    '## Para a próxima sessão real', '',
    ...checklist(m, r).map((c) => `- [ ] ${c.text}${c.missed ? ' (escapou nesta partida)' : ''}`), '',
    '## O que cada decisão custou', '',
    ...(r.outcomes.length ? r.outcomes.map((o) => `- ${defectOf(m, o.defect).title}: resolvido ${o.how}, ${hoursText(o.hours)} de retrabalho.`) : ['- Nenhum defeito passou por esta partida.']), '',
    '## Auditoria', '',
    ...r.audit.map((e) => `- ${hoursText(e.at)} · ${e.stage} · ${e.event} · ${e.text}`), '',
  ].join('\n');
}

const HUMAN = ['QUESTION_ANSWERED', 'DECISION_RECORDED', 'SESSION_RESUMED', 'GATE_REJECTED', 'GATE_APPROVED', 'PLAN_APPROVAL_RECORDED', 'STAGE_JUMPED'];
/** O que a IA entregou nesta partida e quantas vezes a pessoa decidiu. */
export function producedBy(m: Mission, r: Run): { files: string[]; decisions: number } {
  const seen = new Set(r.audit.filter((e) => e.event === 'STAGE_AWAITING_APPROVAL').map((e) => e.text));
  const files = m.steps.flatMap((s) => (s.kind === 'gate' && seen.has(`${s.file} aguarda você.`) ? [s.file] : []));
  const automatic = (t: string) => t.startsWith('Etapas sem surpresa') || t.startsWith('test-results.md: tudo') || t === m.mustHave?.text;
  return { files: [...new Set([...files, 'test-results.md'])], decisions: r.audit.filter((e) => HUMAN.includes(e.event) && !automatic(e.text)).length };
}
