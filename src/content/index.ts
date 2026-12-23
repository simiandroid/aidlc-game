import { loja } from './loja';
import { plantao } from './plantao';

export const MISSIONS = [plantao, loja];
/** Salas projetadas no catálogo, ainda sem implementação. */
export const LOCKED_ROOMS = [
  { room: 'Sala 3', title: 'Triagem de plantão', about: 'Express, classic ou focado: três pedidos, uma chave para cada' },
  { room: 'Sala 4', title: 'O trabalho dos outros', about: 'Retomada e investigação pela auditoria' },
  { room: 'Sala 5', title: 'O pedido que cresceu', about: 'Mudança de escopo em código existente' },
  { room: 'Sala 6', title: 'Alerta de vulnerabilidade', about: 'Correção de segurança contra o relógio' },
];
