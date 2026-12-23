/** Do que o AI-DLC é capaz: o que cada sala demonstra, o que ficou pronto e como começar de verdade. */
export const CAPABILITIES: { title: string; text: string; seenIn: string[] }[] = [
  { title: 'Entender um sistema que já existe', text: 'Lê o código e entrega um mapa que você confere antes de mexer.', seenIn: ['pix'] },
  { title: 'Levar um conserto do incidente ao deploy', text: 'Causa, plano, correção, testes e estratégia de entrega no mesmo fluxo.', seenIn: ['pix'] },
  { title: 'Construir um serviço que só existia em uma visão', text: 'Sai de um documento de produto e divide o trabalho em partes testáveis.', seenIn: ['cartao'] },
  { title: 'Continuar de onde parou', text: 'A sessão cai, a pessoa muda, e o trabalho segue do que está no disco.', seenIn: ['cartao'] },
  { title: 'Absorver uma mudança sem perder o controle', text: 'O pedido novo volta aos requisitos ou vira outro trabalho, e nada entra escondido.', seenIn: ['cartao'] },
  { title: 'Responder "quem decidiu isso?"', text: 'Cada resposta e cada aprovação ficam na auditoria, prontas para consulta.', seenIn: ['pix', 'cartao'] },
];
export const BEYOND = [
  'Testar se uma ideia é viável antes de investir nela, com o perfil poc.',
  'Responder a uma vulnerabilidade com um fluxo próprio, o security-patch.',
  'Construir partes independentes ao mesmo tempo, quando você pede.',
  'Guardar uma correção sua como regra do time, para não corrigir duas vezes.',
];

/** Resultado que a pessoa vê funcionando ao sair da sala. */
export const PAYOFF: Record<string, { title: string; text: string; screen: { app: string; lines: [string, string][]; ok: string } }> = {
  pix: { title: 'O Pix agora sai uma vez só', text: 'O app repetiu o pedido, e o cliente recebeu o mesmo comprovante, sem outro débito.',
    screen: { app: 'Pix', lines: [['Para', 'Ana'], ['Valor', 'R$ 250,00'], ['Pedidos recebidos', '2'], ['Débitos na conta', '1']], ok: 'Comprovante original' } },
  cartao: { title: 'A contestação está pronta para o deploy', text: 'O cliente contesta pelo app, recebe o protocolo por e-mail, e o caso aparece no painel do analista.',
    screen: { app: 'Contestação', lines: [['Compra', 'R$ 389,90'], ['Protocolo', 'enviado por e-mail'], ['Situação', 'em análise'], ['Atualizado', 'às 14h30']], ok: 'Caso no painel' } },
};

export const STARTERS: { label: string; cmd: string; why: string }[] = [
  { label: 'Tenho um defeito conhecido', cmd: '/aidlc bugfix Corrigir o arredondamento da parcela no simulador', why: 'São 6 etapas depois da preparação, com aprovação do plano. É um bom primeiro teste: pequeno, real e fácil de conferir.' },
  { label: 'Quero testar uma ideia', cmd: '/aidlc poc Testar a leitura de comprovantes por foto', why: 'Mostra se a abordagem funciona. O código serve para aprender, não para ir à produção.' },
  { label: 'Vou criar algo novo', cmd: '/aidlc classic Ler ./vision.md e construir o cadastro de favorecidos', why: 'Cobre requisitos, desenho, código e testes. Escreva antes uma página de visão.' },
  { label: 'O trabalho é regulado', cmd: '/aidlc enterprise Incluir a análise de renda na contratação de crédito', why: 'Ciclo completo com documentação detalhada. Pede mais tempo de revisão.' },
];
export const SETUP: [string, string][] = [
  ['Instale o aidlc', 'O comando para o seu sistema está no guia oficial.'],
  ['Conecte ao harness', 'Na pasta do projeto, rode aidlc config e escolha o que você usa. Depois rode aidlc doctor para conferir.'],
  ['Descreva o trabalho', 'Abra o harness no projeto e use o comando abaixo, trocando pelo seu pedido.'],
];
