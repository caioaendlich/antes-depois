// Assina os arquivos do app em sw.js. Uso: node tests/assina.mjs 170   (o número novo; sem número, só refaz as assinaturas)
import fs from 'fs'; import path from 'path'; import { createHash } from 'crypto'; import { fileURLToPath } from 'url';
const [, , versao, pasta] = process.argv, R = pasta || path.join(path.dirname(fileURLToPath(import.meta.url)), '..'), arq = path.join(R, 'sw.js'); let s = fs.readFileSync(arq, 'utf8');
if (versao && !/^\d+$/.test(versao)) throw new Error('versão tem de ser um número');
if (versao) { s = s.replace(/const C='ad-app-v\d+'/, `const C='ad-app-v${versao}'`); const h = path.join(R, 'index.html'); fs.writeFileSync(h, fs.readFileSync(h, 'utf8').replace(/const VERSAO = \d+;/, `const VERSAO = ${versao};`)); }
const F = JSON.parse(/const F=(\[[^\]]*\]);/.exec(s)[1]), S = Object.fromEntries(F.map(u => [u, createHash('sha256').update(fs.readFileSync(path.join(R, u === './' ? 'index.html' : u))).digest('hex').slice(0, 16)]));
s = s.replace(/const S=\{[^}]*\};/, 'const S=' + JSON.stringify(S) + ';'); fs.writeFileSync(arq, s); console.log(/ad-app-v\d+/.exec(s)[0], F.length, 'arquivos assinados');
