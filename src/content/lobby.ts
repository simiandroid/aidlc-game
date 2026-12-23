/** Saguão: explica o AI-DLC e compara o mesmo pedido em três formas de trabalhar. */
export const CYCLE = [
  { title: 'A IA pergunta', text: 'O que falta saber vira pergunta, com a pessoa certa para responder.' },
  { title: 'A IA produz', text: 'Escreve requisitos, plano, código e testes, etapa por etapa.' },
  { title: 'Você decide', text: 'No portão, você aprova ou pede mudanças. Sem isso, a etapa não avança.' },
  { title: 'Fica registrado', text: 'Pergunta, resposta e aprovação vão para o disco, e a próxima etapa parte daí.' },
];
/** Peças da fechadura do saguão: o mesmo ciclo contado com o pedido do limite do cartão. */
export const CYCLE_PIECES = [
  { id: 'Você decide', text: 'Você lê o requisito de 80% e aprova.' },
  { id: 'Fica registrado', text: 'O requisito e a sua aprovação vão para a auditoria.' },
  { id: 'A IA pergunta', text: '"Aviso o cliente com 80% ou com 90% do limite?"' },
  { id: 'A IA produz', text: 'Com a sua resposta, ela escreve: "Avisar com 80% do limite".' },
];
/** Explica por que a peça não entra na posição tentada (0 = primeira). */
export function cycleWhy(piece: string, position: number): string {
  if (piece === 'A IA pergunta') return 'Tarde demais. A IA precisa saber se é 80% ou 90% antes de escrever qualquer coisa.';
  if (piece === 'A IA produz') return position === 0 ? 'Cedo demais. Ninguém respondeu ainda se é 80% ou 90%, e a IA teria de adivinhar.' : 'Tarde demais. Você só consegue decidir sobre um requisito que já foi escrito.';
  if (piece === 'Você decide') return position === 3 ? 'Tarde demais. A aprovação precisa acontecer antes de ser registrada.' : 'Cedo demais. A IA ainda não escreveu nada para você aprovar.';
  return 'Cedo demais. Ainda não existe uma aprovação para registrar.';
}

export const PHASE_NOTES = [
  ['Initialization', 'Prepara a pasta de trabalho e reconhece o projeto. Roda sozinha.'],
  ['Ideation', 'Vale a pena fazer? Intenção, viabilidade e escopo.'],
  ['Inception', 'O que exatamente? Requisitos, desenho e divisão em Units.'],
  ['Construction', 'Plano, código e testes, uma parte de cada vez.'],
  ['Operation', 'Deploy, monitoramento e resposta a incidentes.'],
] as const;

export const PATHS = ['Sem IA', 'Só prompt e harness', 'AI-DLC'] as const;
export const REQUEST = 'Avisar o cliente quando o limite do cartão estiver acabando.';
export const MOMENTS: { title: string; paths: [string, string, string] }[] = [
  { title: 'O pedido chega', paths: [
    'Vira história no backlog e espera o refinamento.',
    'A dev cola o pedido no chat, e a IA começa a escrever código em segundos.',
    'A IA lê o pedido, propõe um perfil e mostra quantas etapas e portões ele terá.'] },
  { title: 'Falta uma regra: avisar com 80% ou 90% do limite?', paths: [
    'A dúvida espera a próxima conversa com produto.',
    'A IA supõe 80% e segue. Ninguém percebe que houve uma escolha.',
    'A IA pergunta antes de escrever, e a pergunta vai marcada para o product owner.'] },
  { title: 'O código é escrito', paths: [
    'A pessoa escreve tudo. Conhece cada linha, e leva mais tempo.',
    'Sai rápido. A revisão costuma ficar para o fim, com o diff inteiro de uma vez.',
    'A IA mostra o plano, você aprova, e o código sai em partes que dá para revisar.'] },
  { title: 'Um cliente recebe o aviso errado', paths: [
    'O time procura a causa em tickets, e-mails e na memória de quem participou.',
    'A conversa já foi encerrada. É preciso adivinhar de onde veio o 80%.',
    'A auditoria mostra a pergunta, a resposta e a aprovação. Você volta para aquela etapa.'] },
  { title: 'Outra pessoa assume o trabalho', paths: [
    'Depende da documentação que o time conseguiu manter.',
    'Ela abre uma conversa nova e explica tudo outra vez.',
    'Ela roda /aidlc --resume e continua do estado que está no disco.'] },
];
export const VERDICT: { title: string; paths: [string, string, string] }[] = [
  { title: 'Escrever o código', paths: ['Mais lento', 'Rápido', 'Rápido, com paradas para decidir'] },
  { title: 'O que ninguém definiu', paths: ['Espera reunião', 'Vira suposição', 'Vira pergunta'] },
  { title: 'Quando o erro aparece', paths: ['Na revisão ou nos testes', 'Quase sempre no fim', 'No portão da etapa'] },
  { title: 'Por que foi feito assim', paths: ['Depende do time', 'Some com a conversa', 'Está na auditoria'] },
];

/** Explicação de cada momento da sala, com o que mudaria nos outros caminhos. */
export interface Lesson { title: string; what: string; noAi: string; promptOnly: string }
export const LESSONS: Record<string, Lesson> = {
  launch: { title: 'O que é um perfil de workflow?', what: 'O perfil define quais etapas rodam. Um conserto pequeno pede poucas; um produto novo pede mais. Profundidade é o nível de detalhe dos documentos, e a estratégia de testes define quantos testes são escritos.', noAi: 'O processo costuma ser o mesmo para tudo, ou depende de quem pega a tarefa.', promptOnly: 'Você decide na hora, a cada conversa, o quanto planejar e testar.' },
  ask: { title: 'Por que a IA está perguntando?', what: 'Antes de escrever o documento da etapa, a IA lista o que não sabe. Sua resposta fica em um arquivo e vale para tudo que vem depois.', noAi: 'A dúvida espera uma reunião.', promptOnly: 'A IA pode perguntar, mas muitas vezes supõe e segue sem avisar.' },
  '2.1': { title: 'O que é Reverse Engineering?', what: 'Em projeto que já existe, a IA lê o código e descreve o que encontrou. Você confere se o mapa está certo antes de mexer.', noAi: 'Alguém precisa conhecer o sistema ou passar dias lendo.', promptOnly: 'A IA lê os arquivos que achar relevantes, e você não vê o que ela entendeu.' },
  '2.3': { title: 'O que é Requirements Analysis?', what: 'As respostas viram requisitos. Plano, código e testes partem desta lista, então um erro aqui se multiplica.', noAi: 'Os requisitos existem, mas podem se afastar do código com o tempo.', promptOnly: 'O requisito é o próprio prompt. O que você não escreveu fica por conta da IA.' },
  '2.7': { title: 'O que é uma Unit?', what: 'Uma parte do trabalho que pode ser construída e verificada sozinha. As dependências entre Units definem a ordem.', noAi: 'A divisão sai no planejamento e muda durante a sprint.', promptOnly: 'A IA tenta fazer tudo de uma vez, e o diff fica grande demais para revisar.' },
  plan: { title: 'Por que aprovar um plano antes do código?', what: 'O plano diz o que será alterado. Corrigir uma frase é mais barato do que corrigir código pronto.', noAi: 'A conversa sobre a solução acontece no refinamento ou só no pull request.', promptOnly: 'Alguns harnesses têm um modo de plano, mas usar ou não depende de você.' },
  '3.5': { title: 'O que olhar em Code Generation?', what: 'O código está pronto, e você compara o diff com os requisitos aprovados. Compilar não prova que ele faz o que foi pedido.', noAi: 'A revisão acontece no pull request, dias depois.', promptOnly: 'Você lê o diff, mas não há uma lista aprovada para comparar.' },
  test: { title: 'O que acontece quando o teste falha?', what: 'O workflow para. Consertar só o sintoma deixa a causa viva, então você volta para a etapa em que o erro nasceu.', noAi: 'Um bug é aberto, e alguém investiga de onde veio.', promptOnly: 'A IA pode ajustar o código até o teste passar, mesmo que o erro esteja no requisito.' },
  '4.1': { title: 'Por que há um portão no deploy?', what: 'A estratégia de entrega também é um documento que você aprova: quanto do tráfego, quando e como voltar atrás.', noAi: 'Costuma haver um comitê ou uma janela de mudança.', promptOnly: 'O deploy fica fora da conversa, ou acontece sem revisão.' },
  resume: { title: 'Como o trabalho sobrevive à queda?', what: 'Estado, artefatos e auditoria ficam no disco do projeto. Outra sessão, ou outra pessoa, continua dali.', noAi: 'A pessoa lembra, ou pergunta para quem estava lá.', promptOnly: 'O que estava só na conversa precisa ser explicado de novo.' },
  event: { title: 'O que fazer quando o escopo muda?', what: 'Mudança cabe no AI-DLC. Você volta aos requisitos ou abre um novo intent, que é outro trabalho com registro próprio.', noAi: 'Entra na próxima sprint, ou é encaixada sem registro.', promptOnly: 'É só pedir, e a IA faz. Ninguém compara com o que foi combinado.' },
};
