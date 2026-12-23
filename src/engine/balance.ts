import type { Level } from './types';

/** Todos os números de balanceamento do jogo. São regras do jogo, não medidas do AI-DLC. */
export const B = {
  stageHours: 1,
  /** Etapas que o jogo resume, sem decisão nova para a pessoa. */
  condensedHours: 0.5,
  condensedBattery: 1,
  revisionHours: 0.5,
  revisionBattery: 3,
  traceBattery: 2,
  questionBattery: 1,
  lockMissBattery: 2,
  /** Bateria negativa vira pausa: 1 h a cada 4 pontos. */
  overdraftPerHour: 4,
  testHours: { minimal: 0, standard: 1, comprehensive: 3 } satisfies Record<Level, number>,
  /** Defeito herdado, corrigido N portões depois da origem: 2^(N-1) h. */
  lateFix: (gatesLate: number) => 2 ** (gatesLate - 1),
  penalty: { 'na origem': 0, 'mais adiante': 12, 'nos testes': 22, 'depois da entrega': 34 },
  weights: { clareza: 0.25, escopo: 0.25, retrabalho: 0.3, harness: 0.2 },
  /** Retrabalho igual a esta fração do prazo zera a nota de retrabalho. */
  reworkCeiling: 1.25,
  /** Cada pedido impreciso tira 24% da parcela de precisão e 2 pontos do total. */
  imprecisePenalty: 24,
  noisePerRequest: 2,
  maxNoisePenalty: 20,
  lateSlope: 25,
  maxLatePenalty: 10,
  exits: { principal: 85, alarme: 40 },
};
export const LEVEL_RANK: Record<Level, number> = { minimal: 0, standard: 1, comprehensive: 2 };
