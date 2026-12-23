import type { Step } from '../engine/types';

/** Portão de etapa é explicado pela etapa; os demais passos, pelo tipo. */
export const lessonKey = (s: Step): string => (s.kind === 'gate' ? (s.gate === 'plan' ? 'plan' : s.stage) : s.kind);
