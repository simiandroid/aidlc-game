export type ProfileId =
  | 'classic' | 'express' | 'feature' | 'enterprise' | 'mvp' | 'poc'
  | 'bugfix' | 'refactor' | 'infra' | 'security-patch' | 'workshop';
export type Level = 'minimal' | 'standard' | 'comprehensive';
/** Motivo que a pessoa dá ao pedir mudança em uma linha. */
export type Reason = 'vago' | 'contradiz' | 'escopo' | 'generico';
export type Dimension = 'clareza' | 'escopo';

export interface Evidence {
  id: string;
  title: string;
  /** Nome do objeto na cena que guarda a evidência. */
  object: string;
  body: string[];
  lock?: Lock;
}

export type Lock =
  | { kind: 'code'; prompt: string; answer: string; hint: string; /** Um por dígito: o que ele conta e onde conferir. */ parts: { label: string; hint: string }[] }
  | { kind: 'order'; prompt: string; items: string[]; answer: string[]; hint: string; /** Dica de cada item quando fica fora do lugar. */ why: Record<string, string> };

export interface Defect {
  id: string;
  title: string;
  dim: Dimension;
  /** Etapa em que o defeito nasce: é para lá que o retorno precisa ir. */
  origin: string;
  accepts: Reason[];
  /** Menor estratégia de testes que expõe o defeito em Build and Test; null = só aparece depois da entrega. */
  exposedBy: Level | null;
  symptom: string;
  impact: string;
  /** Horas de retrabalho se o defeito sair pela porta. */
  escapeHours: number;
  lesson: string;
  /** Item do checklist levado para uma sessão real. */
  practice: string;
}

export interface Line {
  id: string;
  /** Texto quando não há defeito, ou depois de corrigido. Ausente = a linha some. */
  text?: string;
  /** Texto mostrado enquanto o defeito está ativo. */
  bad?: string;
  defect?: string;
  source: { evidence: string | null; quote: string };
  /** Prefixo de diff. */
  sign?: '+' | '-' | ' ';
}

export interface Option {
  id: string;
  label: string;
  detail?: string;
  seeds?: string[];
  hours?: number;
  /** 0 a 1: quanto esta escolha vale no uso do harness. */
  quality?: number;
  reply: string;
}

interface StepBase { id: string; stage: string; title: string }
export interface LaunchStep extends StepBase { kind: 'launch' }
export interface AskStep extends StepBase {
  kind: 'ask'; question: string; who: string; options: Option[];
  /** Com profundidade minimal a pergunta não é feita e vale esta opção. */
  skippedAtMinimal?: string;
}
export interface GateStep extends StepBase {
  kind: 'gate'; gate: 'stage' | 'plan'; file: string; view: 'doc' | 'diff';
  intro: string; lines: Line[]; seeds: string[]; unit?: string;
}
export interface EventStep extends StepBase { kind: 'event'; text: string; options: Option[] }
export interface ResumeStep extends StepBase { kind: 'resume'; text: string }
export interface TestStep extends StepBase { kind: 'test' }
export type Step = LaunchStep | AskStep | GateStep | EventStep | ResumeStep | TestStep;

export interface Fit { profile: Partial<Record<ProfileId, number>>; depth: Level[]; tests: Level[]; why: string }

export interface Mission {
  id: string;
  room: string;
  title: string;
  theme: 'operacoes' | 'agencia';
  tags: string[];
  minutes: string;
  intro: string;
  greenfield: boolean;
  request: string;
  deadline: number;
  battery: number;
  fit: Fit;
  /** Etapas sem as quais a entrega não sai, com o custo de improvisar. */
  mustHave: { stages: string[]; hours: number; text: string } | null;
  evidence: Evidence[];
  defects: Defect[];
  steps: Step[];
}

export interface AuditEntry { at: number; stage: string; event: string; text: string }
export type DefectState = 'latente' | 'corrigido';
export interface Outcome {
  defect: string;
  how: 'na origem' | 'mais adiante' | 'nos testes' | 'depois da entrega';
  hours: number;
}
export interface GateReply { line: string; ok: boolean; text: string }

export interface Run {
  mission: string;
  status: 'playing' | 'done';
  step: number;
  config: { profile: ProfileId; depth: Level; tests: Level } | null;
  found: string[];
  unlocked: string[];
  hours: number;
  rework: number;
  battery: number;
  /** defeito → estado; ausente = ainda não nasceu. */
  defects: Record<string, DefectState>;
  outcomes: Outcome[];
  traced: string[];
  flags: Record<string, Reason>;
  replies: GateReply[];
  revisions: number;
  imprecise: number;
  commandScore: { got: number; max: number };
  testFailures: string[] | null;
  testRounds: number;
  skipped: string[];
  notice: string;
  audit: AuditEntry[];
}

export type Action =
  | { type: 'find'; evidence: string }
  | { type: 'unlock'; evidence: string; attempt: string }
  | { type: 'launch'; profile: ProfileId; depth: Level; tests: Level }
  | { type: 'choose'; option: string }
  | { type: 'command'; text: string }
  | { type: 'trace'; line: string }
  | { type: 'flag'; line: string; reason: Reason | null }
  | { type: 'requestChanges' }
  | { type: 'approve' }
  | { type: 'jumpBack'; stage: string }
  | { type: 'overrideTests' };
