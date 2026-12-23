import { B, LEVEL_RANK } from './balance';
import { PROFILES, routeOf, stageName, stageSlug } from './lifecycle';
import type { Action, Defect, GateStep, Line, Mission, Outcome, Run, Step } from './types';

export function newRun(m: Mission): Run {
  return {
    mission: m.id, status: 'playing', step: 0, config: null, found: [], unlocked: [], hours: 0, rework: 0, battery: m.battery,
    defects: {}, outcomes: [], traced: [], flags: {}, replies: [], revisions: 0, imprecise: 0,
    commandScore: { got: 0, max: 0 }, testFailures: null, testRounds: 0, skipped: [], notice: '', audit: [],
  };
}

export const currentStep = (m: Mission, r: Run): Step | undefined => m.steps[r.step];
export const defectOf = (m: Mission, id: string): Defect => {
  const d = m.defects.find((x) => x.id === id);
  if (!d) throw new Error(`Defeito desconhecido: ${id}`);
  return d;
};
const isLatent = (r: Run, id?: string) => !!id && r.defects[id] === 'latente';
const stageOrder = (a: string, b: string) => a.localeCompare(b);
export const routeFor = (m: Mission, r: Run) => (r.config ? routeOf(r.config.profile, m.greenfield) : []);

/** Onde o defeito pode ser consertado nesta rota: a própria origem ou, se ela não roda, a etapa anterior que roda. */
export function repairStage(m: Mission, r: Run, defect: string): string {
  const origin = defectOf(m, defect).origin;
  const route = routeFor(m, r);
  return route.filter((s) => s <= origin).at(-1) ?? route[0]!;
}

/** Linhas visíveis do artefato, já resolvidas pelo estado dos defeitos. */
export function visibleLines(step: GateStep, r: Run): (Line & { shown: string })[] {
  return step.lines.flatMap((l) => {
    const shown = isLatent(r, l.defect) ? l.bad ?? l.text : l.text;
    return shown === undefined ? [] : [{ ...l, shown }];
  });
}

/** Toda passagem de estado acontece aqui. Mesma sequência de ações, mesmo resultado. */
export function reduce(m: Mission, prev: Run, a: Action): Run {
  if (prev.status === 'done') return prev;
  const r: Run = structuredClone(prev);
  const step = currentStep(m, r);
  if (!step) return prev;
  const log = (event: string, text: string, stage = step.stage) => void r.audit.push({ at: r.hours, stage, event, text });

  switch (a.type) {
    case 'find': {
      const ev = m.evidence.find((e) => e.id === a.evidence);
      if (!ev || r.found.includes(ev.id) || (ev.lock && !r.unlocked.includes(ev.id))) return prev;
      r.found.push(ev.id);
      return r;
    }
    case 'unlock': {
      const ev = m.evidence.find((e) => e.id === a.evidence);
      if (!ev?.lock || r.unlocked.includes(ev.id)) return prev;
      const right = ev.lock.kind === 'code' ? ev.lock.answer : ev.lock.answer.join('>');
      if (a.attempt.trim() !== right) {
        spend(r, B.lockMissBattery);
        r.notice = `O cadeado não abriu. ${ev.lock.hint}`;
        return r;
      }
      r.unlocked.push(ev.id);
      r.found.push(ev.id);
      r.notice = `Cadeado aberto: ${ev.title}.`;
      return r;
    }
    case 'launch': {
      if (step.kind !== 'launch') return prev;
      r.config = { profile: a.profile, depth: a.depth, tests: a.tests };
      r.audit.push({ at: 0, stage: '0.1', event: 'WORKFLOW_STARTED', text: launchCommand(m, r.config) });
      const route = routeFor(m, r);
      r.notice = `Perfil ${a.profile}: ${route.length} etapas depois da Initialization.`;
      r.audit.push({ at: 0, stage: '0.3', event: 'PHASE_COMPLETED', text: 'Initialization rodou sozinha, sem portão.' });
      return advance(m, r);
    }
    case 'choose': {
      if (step.kind !== 'ask' && step.kind !== 'event') return prev;
      const o = step.options.find((x) => x.id === a.option);
      if (!o) return prev;
      spend(r, B.questionBattery);
      r.hours += o.hours ?? 0;
      if (step.kind === 'event') r.rework += o.hours ?? 0;
      for (const d of o.seeds ?? []) r.defects[d] = 'latente';
      if (o.quality !== undefined) score(r, o.quality);
      log(step.kind === 'ask' ? 'QUESTION_ANSWERED' : 'DECISION_RECORDED', `${step.title}: ${o.label}`);
      r.notice = o.reply;
      return advance(m, r);
    }
    case 'command': {
      if (step.kind !== 'resume') return prev;
      const c = a.text.trim().toLowerCase().replace(/\s+/g, ' ');
      if (c === '/aidlc --resume' || c === '/aidlc') {
        score(r, 1);
        log('SESSION_RESUMED', `${c} leu o estado, os artefatos e a auditoria do disco.`);
        r.notice = 'A energia voltou. O fluxo continua de onde parou, mas conversa que não virou arquivo não veio junto.';
        return advance(m, r);
      }
      if (c.startsWith('/aidlc') && (c.includes('--new-intent') || /^\/aidlc [a-z]/.test(c))) {
        score(r, 0);
        r.hours += 4; r.rework += 4;
        log('DECISION_RECORDED', `${c} abriu outro intent. Tempo perdido até voltar ao original.`);
        r.notice = 'Isso começa um trabalho novo ao lado do antigo. Você refez parte do caminho até perceber (4 h) e retomou o intent original.';
        return advance(m, r);
      }
      score(r, 0);
      spend(r, B.lockMissBattery);
      r.notice = 'O terminal não reconheceu. Procure na sala como retomar um trabalho em andamento.';
      return r;
    }
    case 'trace': {
      if (step.kind !== 'gate' || r.traced.includes(a.line)) return prev;
      r.traced.push(a.line);
      spend(r, B.traceBattery);
      return r;
    }
    case 'flag': {
      if (step.kind !== 'gate') return prev;
      if (a.reason) r.flags[a.line] = a.reason;
      else delete r.flags[a.line];
      return r;
    }
    case 'requestChanges': {
      if (step.kind !== 'gate' || !Object.keys(r.flags).length) return prev;
      r.revisions += 1;
      r.hours += B.revisionHours;
      spend(r, B.revisionBattery);
      r.replies = [];
      log('GATE_REJECTED', `${step.file}: ${Object.keys(r.flags).length} pedido(s) de mudança.`);
      for (const line of visibleLines(step, r)) {
        const reason = r.flags[line.id];
        if (!reason) continue;
        const reply = (ok: boolean, text: string) => r.replies.push({ line: line.id, ok, text });
        if (!isLatent(r, line.defect)) {
          r.imprecise += 1;
          reply(false, 'Conferi de novo e a linha já segue a fonte. Mantive como estava.');
          continue;
        }
        const d = defectOf(m, line.defect!);
        if (!d.accepts.includes(reason)) {
          r.imprecise += 1;
          reply(false, reason === 'generico'
            ? 'Mexi na redação, mas sem saber o que está errado não consegui corrigir.'
            : 'Tentei ajustar por esse motivo, mas o problema da linha é outro.');
          continue;
        }
        const late = gatesSinceOrigin(m, r, d);
        const hours = late > 0 ? B.lateFix(late) : 0;
        r.hours += hours; r.rework += hours;
        fix(r, d.id, late > 0 ? 'mais adiante' : 'na origem', hours);
        reply(true, late > 0 ? `Corrigido, incluindo o que já dependia disso (${hours} h de retrabalho).` : 'Corrigido.');
      }
      log('STAGE_REVISING', `${step.file} revisado e apresentado de novo.`);
      r.flags = {};
      return r;
    }
    case 'approve': {
      if (step.kind !== 'gate') return prev;
      log(step.gate === 'plan' ? 'PLAN_APPROVAL_RECORDED' : 'GATE_APPROVED', `${step.file} aprovado.`);
      r.notice = '';
      return advance(m, r);
    }
    case 'jumpBack': {
      if (step.kind !== 'test' || !r.testFailures) return prev;
      const route = routeFor(m, r);
      if (!route.includes(a.stage) || a.stage >= '3.6') return prev;
      const redone = route.filter((s) => s >= a.stage && s <= '3.6').length;
      const hours = redone * B.stageHours;
      r.hours += hours; r.rework += hours;
      log('STAGE_JUMPED', `/aidlc --stage ${stageSlug(a.stage)}: ${redone} etapas reabertas.`);
      const fixed = r.testFailures.filter((id) => repairStage(m, r, id) >= a.stage);
      fixed.forEach((id) => fix(r, id, 'nos testes', hours / fixed.length));
      const earliest = r.testFailures.map((id) => repairStage(m, r, id)).sort(stageOrder)[0]!;
      score(r, a.stage === earliest ? 1 : a.stage < earliest ? 0.5 : 0);
      r.testRounds += 1;
      const left = r.testFailures.filter((id) => !fixed.includes(id));
      if (left.length) {
        r.testFailures = left;
        r.notice = `Você voltou para ${stageName(a.stage)} e os testes ainda falham: ${left.length === 1 ? 'uma falha nasce' : 'há falhas que nascem'} antes dessa etapa.`;
        return r;
      }
      r.notice = 'Os testes passaram depois do retorno.';
      log('GATE_APPROVED', 'test-results.md aprovado.');
      return advance(m, r);
    }
    case 'overrideTests': {
      if (step.kind !== 'test' || !r.testFailures) return prev;
      score(r, 0);
      log('GATE_APPROVED', `test-results.md aprovado com ${r.testFailures.length} falha(s) conhecida(s).`);
      r.testFailures = null;
      return advance(m, r);
    }
  }
}

function spend(r: Run, n: number) {
  const before = Math.max(0, -r.battery);
  r.battery -= n;
  const after = Math.max(0, -r.battery);
  r.hours += (after - before) / B.overdraftPerHour;
}
function score(r: Run, quality: number) { r.commandScore.got += quality; r.commandScore.max += 1; }
function fix(r: Run, id: string, how: Outcome['how'], hours: number) {
  r.defects[id] = 'corrigido';
  r.outcomes.push({ defect: id, how, hours });
}

const planApprovalOn = (r: Run) => !r.config || PROFILES[r.config.profile].planApproval;
function stepRuns(m: Mission, r: Run, s: Step): boolean {
  if (s.kind === 'launch' || s.kind === 'event' || s.kind === 'resume') return true;
  if (!routeFor(m, r).includes(s.stage)) return false;
  if (s.kind === 'gate' && s.gate === 'plan') return planApprovalOn(r);
  if (s.kind === 'ask' && s.skippedAtMinimal) return r.config?.depth !== 'minimal';
  return true;
}

/** Quantos portões jogados separam o atual do primeiro portão em que o defeito podia ser visto. */
function gatesSinceOrigin(m: Mission, r: Run, d: Defect): number {
  const gates = m.steps.map((s, i) => ({ s, i })).filter(({ s }) => s.kind === 'gate');
  const first = gates.find(({ s }) => (s as GateStep).lines.some((l) => l.defect === d.id));
  if (!first) return 0;
  return gates.filter(({ i }) => i > first.i && i <= r.step).length;
}

/** Sai do passo atual, atravessa etapas fora da rota ou condensadas e entra no próximo passo jogável. */
function advance(m: Mission, r: Run): Run {
  const route = routeFor(m, r);
  const extraDepth = r.config!.depth === 'comprehensive' ? 0.25 : 0;
  r.traced = []; r.flags = {}; r.replies = []; r.revisions = 0; r.testFailures = null;

  for (;;) {
    r.step += 1;
    const s = m.steps[r.step];
    const played = new Set(m.steps.filter((x) => stepRuns(m, r, x)).map((x) => x.stage));
    const until = s?.stage ?? '9';
    const condensed = route.filter((x) => !played.has(x) && !r.skipped.includes(x) && x < until);
    if (condensed.length) {
      r.skipped.push(...condensed);
      r.hours += condensed.length * (B.condensedHours + extraDepth);
      spend(r, condensed.length * B.condensedBattery);
      r.audit.push({ at: r.hours, stage: condensed[0]!, event: 'GATE_APPROVED', text: `Etapas sem surpresa, resumidas pelo jogo: ${condensed.map(stageName).join(', ')}.` });
    }
    if (!s) return finish(m, r);
    if (!stepRuns(m, r, s)) {
      // A etapa não roda, mas o erro que ela mostraria nasce do mesmo jeito.
      if (s.kind === 'gate') s.seeds.forEach((d) => (r.defects[d] ??= 'latente'));
      if (s.kind === 'ask') {
        const o = s.options.find((x) => x.id === s.skippedAtMinimal);
        o?.seeds?.forEach((d) => (r.defects[d] ??= 'latente'));
      }
      continue;
    }
    if (s.kind === 'gate') {
      s.seeds.forEach((d) => (r.defects[d] ??= 'latente'));
      r.hours += B.stageHours + extraDepth;
      r.audit.push({ at: r.hours, stage: s.stage, event: 'STAGE_AWAITING_APPROVAL', text: `${s.file} aguarda você.` });
    }
    if (s.kind === 'test') {
      r.hours += B.stageHours + B.testHours[r.config!.tests];
      const seen = m.defects.filter((d) => isLatent(r, d.id) && d.exposedBy && LEVEL_RANK[r.config!.tests] >= LEVEL_RANK[d.exposedBy]);
      if (!seen.length) {
        r.audit.push({ at: r.hours, stage: s.stage, event: 'GATE_APPROVED', text: 'test-results.md: tudo que foi testado passou.' });
        r.notice = 'Build and Test passou.';
        continue;
      }
      r.testFailures = seen.map((d) => d.id);
      r.audit.push({ at: r.hours, stage: s.stage, event: 'STAGE_AWAITING_APPROVAL', text: `Build and Test parou: ${seen.length} falha(s).` });
    }
    return r;
  }
}

function finish(m: Mission, r: Run): Run {
  const route = routeFor(m, r);
  if (m.mustHave && !m.mustHave.stages.every((s) => route.includes(s))) {
    r.hours += m.mustHave.hours; r.rework += m.mustHave.hours;
    r.notice = m.mustHave.text;
    r.audit.push({ at: r.hours, stage: '4.3', event: 'DECISION_RECORDED', text: m.mustHave.text });
  } else r.notice = '';
  for (const d of m.defects) {
    if (!isLatent(r, d.id)) continue;
    r.hours += d.escapeHours; r.rework += d.escapeHours;
    r.outcomes.push({ defect: d.id, how: 'depois da entrega', hours: d.escapeHours });
    r.audit.push({ at: r.hours, stage: '4.5', event: 'INCIDENTE', text: d.impact });
  }
  r.status = 'done';
  r.audit.push({ at: r.hours, stage: '4.7', event: 'WORKFLOW_COMPLETED', text: 'A porta abriu.' });
  return r;
}

export interface Score {
  clareza: number; escopo: number; retrabalho: number; harness: number; late: number; noise: number; total: number;
  exit: 'principal' | 'alarme' | 'emergencia';
}
const clamp = (n: number) => Math.max(0, Math.min(100, n));

export function scoreRun(m: Mission, r: Run): Score {
  const dim = (which: Defect['dim']) => clamp(100 - r.outcomes
    .filter((o) => defectOf(m, o.defect).dim === which)
    .reduce((sum, o) => sum + B.penalty[o.how], 0));
  const c = r.config!;
  const fit = m.fit.profile[c.profile] ?? 0.1;
  const levels = (m.fit.depth.includes(c.depth) ? 0.5 : 0) + (m.fit.tests.includes(c.tests) ? 0.5 : 0);
  const precise = clamp(100 - r.imprecise * B.imprecisePenalty) / 100;
  const commands = r.commandScore.max ? r.commandScore.got / r.commandScore.max : 1;
  const late = Math.min(B.maxLatePenalty, Math.max(0, ((r.hours - m.deadline) / m.deadline) * B.lateSlope));
  const noise = Math.min(B.maxNoisePenalty, r.imprecise * B.noisePerRequest);
  const s = {
    clareza: dim('clareza'), escopo: dim('escopo'),
    retrabalho: clamp(100 - (100 * r.rework) / (B.reworkCeiling * m.deadline)),
    harness: clamp(40 * fit + 20 * levels + 20 * precise + 20 * commands),
  };
  const w = B.weights;
  const total = Math.round(clamp(s.clareza * w.clareza + s.escopo * w.escopo + s.retrabalho * w.retrabalho + s.harness * w.harness - late - noise));
  return { ...s, late, noise, total, exit: total >= B.exits.principal ? 'principal' : total >= B.exits.alarme ? 'alarme' : 'emergencia' };
}

export function launchCommand(m: Mission, c: NonNullable<Run['config']>): string {
  const p = PROFILES[c.profile];
  const flags = (c.depth !== p.depth ? ` --depth ${c.depth}` : '') + (c.tests !== p.tests ? ` --test-strategy ${c.tests}` : '');
  return `/aidlc ${c.profile}${flags} ${m.request}`;
}

/** Horas de retrabalho se tudo que a sala planta sozinha saísse sem ninguém barrar. Regra do jogo, não medida real. */
export const hoursWithoutGates = (m: Mission): number =>
  [...new Set(m.steps.flatMap((s) => (s.kind === 'gate' ? s.seeds : [])))].reduce((sum, id) => sum + defectOf(m, id).escapeHours, 0);
