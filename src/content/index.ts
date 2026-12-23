import { cartao } from './cartao';
import { pix } from './pix';

export const MISSIONS = [pix, cartao];
/** Salas projetadas no catálogo, ainda sem implementação. */
export const LOCKED_ROOMS = [
  { room: 'Sala 3', title: 'Triagem da mesa', about: 'Extrato, portabilidade de salário e tarifa: um perfil para cada pedido' },
  { room: 'Sala 4', title: 'O fechamento dos outros', about: 'Retomar a conciliação contábil que uma colega deixou pela metade' },
  { room: 'Sala 5', title: 'O empréstimo que cresceu', about: 'Mudança de escopo em um produto de crédito que já existe' },
  { room: 'Sala 6', title: 'Alerta na leitura de boletos', about: 'Correção de segurança contra o relógio' },
];
