// Gera dist/index.html: um arquivo só, sem backend.
import { build } from 'esbuild';
import { mkdir, readFile, writeFile } from 'node:fs/promises';

const out = await build({
  entryPoints: ['src/main.tsx'], bundle: true, write: false, format: 'iife', target: 'es2020', jsx: 'automatic',
  minifyWhitespace: true, legalComments: 'none', charset: 'utf8', define: { 'process.env.NODE_ENV': '"production"' },
});
const font = async (name, file, weight = 400) => `@font-face{font-family:"${name}";font-weight:${weight};font-display:swap;src:url(data:font/woff2;base64,${(await readFile(`node_modules/@fontsource/${file}`)).toString('base64')}) format("woff2")}`;
const css = [
  await font('Press Start 2P', 'press-start-2p/files/press-start-2p-latin-400-normal.woff2'),
  await font('Jersey 10', 'jersey-10/files/jersey-10-latin-400-normal.woff2'),
  await font('Cabin', 'cabin/files/cabin-latin-400-normal.woff2'),
  await font('Cabin', 'cabin/files/cabin-latin-700-normal.woff2', 700),
  await readFile('src/styles.css', 'utf8'),
].join('\n');
const js = out.outputFiles[0].text.replace(/<\/script/g, '<\\/script');
const html = `<!DOCTYPE html>
<html lang="pt-BR"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Escape room do AI-DLC</title>
<meta name="claude:search" content="Jogo de escape room no navegador que ensina a usar o AI-DLC Workflows no dia a dia. A pessoa explora salas ilustradas, acha evidências, abre cadeados e revisa requisitos, planos e diffs antes de aprovar cada portão. Tem duas salas jogáveis, trilha de auditoria, pontuação e checklist. As histórias se passam em um banco fictício, com Pix e cartão. Introdução clara, em tons de pêssego; o jogo tem visual de arcade retrô, em pixel art escura.">
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Overpass:wght@400;600;700;800&family=Overpass+Mono:wght@400;600;700&display=swap">
<style>${css}</style></head><body><div id="app"></div><script>${js}</script></body></html>
`;
await mkdir('dist', { recursive: true });
await writeFile('dist/index.html', html);
console.log(`dist/index.html, ${Math.round(html.length / 1024)} KB`);
