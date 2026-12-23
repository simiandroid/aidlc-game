import type { Run } from '../engine/types';

export interface Save { runs: Record<string, Run>; best: Record<string, number>; introDone?: boolean; hideLessons?: boolean }
const KEY = 'aidlc-escape-v2';
export function loadSave(): Save {
  try { const s = JSON.parse(localStorage.getItem(KEY) ?? '') as Save; if (s.runs && s.best) return s; } catch { /* sem armazenamento ou primeira visita */ }
  return { runs: {}, best: {} };
}
export function storeSave(s: Save) { try { localStorage.setItem(KEY, JSON.stringify(s)); } catch { /* o jogo segue sem salvar */ } }
