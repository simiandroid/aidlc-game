# Escape room do AI-DLC

Jogo de navegador que ensina a **usar** o [AI-DLC Workflows](https://awslabs.github.io/aidlc-workflows/) no dia a dia. As histórias se passam em um banco fictício. Cada sala tem um pedido de software, evidências escondidas e uma porta cujas travas são portões de aprovação. O que você aprova sem ler volta mais adiante.

## Jogar

Abra `dist/index.html` no navegador. É um arquivo só, sem backend. O progresso fica no próprio navegador. As fontes do jogo e da introdução vão embutidas no arquivo (licença OFL). A fonte do Santander é proprietária, por isso não está aqui; a introdução a usa quando ela já está instalada no computador. A fonte de leitura vem do Google Fonts e, sem internet, o jogo usa a do sistema.

## Publicar

Cada push na `main` testa o jogo e o sobe para [escape.aidlc.live](https://escape.aidlc.live), com S3 e CloudFront. A configuração inicial está em [docs/publicar.md](docs/publicar.md).

## Desenvolver

```bash
npm install
npm test            # motor, conteúdo e balanceamento
npm run typecheck
npm run build       # gera dist/index.html
```

| Pasta | O que tem |
| --- | --- |
| `src/engine` | Motor determinístico: `reduce(missão, partida, ação)`, pontuação, exportação e números de balanceamento (`balance.ts`) |
| `src/content` | Uma sala por arquivo, só com dados. `lobby.ts` tem a introdução, a comparação e as explicações por etapa; `showcase.ts`, as capacidades e os comandos para começar |
| `src/ui` | Telas em React e cenas em SVG |
| `tests` | Regras do motor e jogadores simulados |

## Criar uma sala

1. Copie `src/content/pix.ts` e troque evidências, defeitos e passos.
2. Cada defeito tem uma etapa de origem e, nas linhas dos artefatos, a versão com erro (`bad`) e a correta (`text`). Uma linha com o mesmo defeito em um artefato posterior mostra a consequência.
3. Desenhe a posição dos objetos em `ART`, em `src/ui/Scene.tsx`, e registre a sala em `src/content/index.ts`.
4. Rode `npm test`: os testes de conteúdo e de balanceamento valem para toda sala registrada.

## O que é do AI-DLC e o que é do jogo

Fases, etapas, perfis, comandos, estados e a maioria dos eventos de auditoria seguem a documentação da versão 2.12. O evento `INCIDENTE`, as horas, a bateria e os pontos são do jogo. Etapas sem surpresa são aprovadas em grupo para a partida caber em poucos minutos; no AI-DLC cada uma tem seu portão.
