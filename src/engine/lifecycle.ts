import type { Level, ProfileId } from './types';

/** Fonte: docs/guide/05-scopes-and-depth.md, AI-DLC Workflows 2.12.0. */
export const STAGES: [id: string, name: string, slug: string][] = [
  ['0.1', 'Workspace Scaffold', 'workspace-scaffold'], ['0.2', 'Workspace Detection', 'workspace-detection'], ['0.3', 'State Initialization', 'state-init'],
  ['1.1', 'Intent Capture & Framing', 'intent-capture'], ['1.2', 'Market Research', 'market-research'], ['1.3', 'Feasibility & Constraints', 'feasibility'],
  ['1.4', 'Scope Definition', 'scope-definition'], ['1.5', 'Team Formation', 'team-formation'], ['1.6', 'Rough Mockups', 'rough-mockups'], ['1.7', 'Approval & Handoff', 'approval-handoff'],
  ['2.1', 'Reverse Engineering', 'reverse-engineering'], ['2.2', 'Practices Discovery', 'practices-discovery'], ['2.3', 'Requirements Analysis', 'requirements-analysis'],
  ['2.4', 'User Stories', 'user-stories'], ['2.5', 'Refined Mockups', 'refined-mockups'], ['2.6', 'Domain Design', 'domain-design'],
  ['2.7', 'Units Generation', 'units-generation'], ['2.8', 'Contract Design', 'contract-design'], ['2.9', 'Delivery Planning', 'delivery-planning'],
  ['3.1', 'Functional Design', 'functional-design'], ['3.2', 'NFR Requirements', 'nfr-requirements'], ['3.3', 'NFR Design', 'nfr-design'],
  ['3.4', 'Infrastructure Design', 'infrastructure-design'], ['3.5', 'Code Generation', 'code-generation'], ['3.6', 'Build and Test', 'build-and-test'], ['3.7', 'CI Pipeline', 'ci-pipeline'],
  ['4.1', 'Deployment Pipeline', 'deployment-pipeline'], ['4.2', 'Environment Provisioning', 'environment-provisioning'], ['4.3', 'Deployment Execution', 'deployment-execution'],
  ['4.4', 'Observability Setup', 'observability-setup'], ['4.5', 'Incident Response', 'incident-response'], ['4.6', 'Performance Validation', 'performance-validation'], ['4.7', 'Feedback & Optimization', 'feedback-optimization'],
];
export const PHASES = ['Initialization', 'Ideation', 'Inception', 'Construction', 'Operation'];
export const stageName = (id: string) => STAGES.find((s) => s[0] === id)?.[1] ?? id;
export const stageSlug = (id: string) => STAGES.find((s) => s[0] === id)?.[2] ?? id;

const all = STAGES.map((s) => s[0]).filter((id) => !id.startsWith('0'));
const from = (...prefixes: string[]) => all.filter((id) => prefixes.some((p) => id.startsWith(p)));

export const PROFILES: Record<ProfileId, { stages: string[]; depth: Level; tests: Level; planApproval: boolean; best: string }> = {
  bugfix: { stages: ['2.1', '2.3', '3.5', '3.6', '4.1', '4.3'], depth: 'minimal', tests: 'minimal', planApproval: true, best: 'Defeito conhecido, correção focada e teste de regressão' },
  express: { stages: ['2.1', '2.3', '3.5', '3.6', '4.1', '4.3', '4.4'], depth: 'minimal', tests: 'minimal', planApproval: false, best: 'Requisitos já entendidos; o caminho mais leve até código e teste' },
  classic: { stages: all.filter((s) => s.startsWith('2') || (s.startsWith('3') && s !== '3.7')), depth: 'standard', tests: 'standard', planApproval: true, best: 'Inception e Construction completas, terminando em Build and Test' },
  poc: { stages: ['1.1', '2.1', '2.3', '3.5', '3.6'], depth: 'minimal', tests: 'minimal', planApproval: false, best: 'Descobrir se uma abordagem é viável' },
  mvp: { stages: all.filter((s) => !s.startsWith('4') && !['1.2', '1.5', '1.7'].includes(s)), depth: 'standard', tests: 'standard', planApproval: true, best: 'Primeiro incremento real de um produto, sem a fase Operation' },
  feature: { stages: all, depth: 'standard', tests: 'standard', planApproval: true, best: 'Funcionalidade de produção no ciclo completo' },
  enterprise: { stages: all, depth: 'comprehensive', tests: 'comprehensive', planApproval: true, best: 'Trabalho regulado ou de alto risco' },
  refactor: { stages: ['2.1', '2.3', '3.1', '3.5', '3.6', '4.1', '4.3'], depth: 'minimal', tests: 'minimal', planApproval: true, best: 'Melhorar a estrutura sem mudar o comportamento' },
  'security-patch': { stages: ['2.1', '2.3', '3.2', '3.5', '3.6', '4.1', '4.3'], depth: 'minimal', tests: 'minimal', planApproval: true, best: 'Resposta a uma CVE ou vulnerabilidade' },
  infra: { stages: ['2.2', '2.3', '3.2', '3.3', '3.4', '3.5', '3.6', '3.7', '4.1', '4.2', '4.3', '4.4'], depth: 'standard', tests: 'standard', planApproval: true, best: 'Ambientes, IaC e fundações de deploy' },
  workshop: { stages: from('2', '3', '4'), depth: 'standard', tests: 'minimal', planApproval: true, best: 'Treinamento facilitado em grupo' },
};
/** Reverse Engineering só roda quando já existe código. */
export const routeOf = (p: ProfileId, greenfield: boolean) => PROFILES[p].stages.filter((s) => !(greenfield && s === '2.1'));
