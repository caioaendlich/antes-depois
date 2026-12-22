const test = require('node:test'), assert = require('node:assert'), fs = require('fs'), path = require('path');
const html = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8');
const IG = new Function(html.match(/const IG = \{[^\n]*\};/)[0] + 'return IG;')();
test('cabeçalho e rodapé ficam fora do que o Instagram cobre no story', () => {
  assert.ok(IG.nome - 14 > IG.topo && IG.topo > 140);
  assert.ok(IG.rotulo - IG.nome > 50 && IG.rotuloProto - IG.titulo > 50);
  assert.ok(IG.assinatura + 16 < IG.base && IG.assinatura - IG.frase > 30);
  assert.match(html, /nameY: IG\.nome, titleY: IG\.titulo, lineY: IG\.frase, handY: IG\.assinatura/);
});
test('Topo descido à mão antes da v108 não desce duas vezes', () => {
  const linha = html.match(/  if \(edit\?\.opts && eo\.topoIG == null[^\n]*/)[0];
  const f = new Function('edit', 'eo', 'IG', linha + '\nreturn eo.headY;');
  const roda = eo => f({ opts: eo }, { ...eo }, IG);
  assert.equal(roda({ layout: 'espectral', headY: 100 }), 17); assert.equal(roda({ layout: 'galeria', headY: 40 }), 0);
  assert.equal(roda({ layout: 'classico', headY: 40 }), 40); assert.equal(roda({ layout: 'espectral', headY: 100, topoIG: 1 }), 100);
});
