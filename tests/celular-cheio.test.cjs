// v109 (Caio 23/12/2026): celular sem espaço precisa virar aviso claro, não "foto corrompida"
const test = require('node:test'), assert = require('node:assert'), fs = require('fs'), path = require('path');
const h = fs.readFileSync(path.join(__dirname, '../index.html'), 'utf8');
const isFull = eval('(' + h.match(/const isFull = (e => .*);\n/)[1] + ')');
test('reconhece falta de espaço', () => { assert(isFull({ name: 'QuotaExceededError', message: '' })); assert(isFull(new Error('Sem espaço no aparelho'))); assert(isFull(new Error('Gravação no aparelho passou de 45 s'))); });
test('foto corrompida não vira falta de espaço', () => { assert(!isFull(new Error('Formato de foto não suportado'))); assert(!isFull(new Error('Leitura da foto passou de 45 s'))); });
