const test = require('node:test');
const assert = require('node:assert/strict');
const D = require('../photo-dates.js');

test('zoom misto só aceita Antes 1x e Depois 2x nessa ordem', () => {
  const modes = D.zoomPairs('mixed',false);
  const accept = (a,d) => modes.some(([za,zd])=>D.comparisonZoom(a)===za && D.comparisonZoom(d)===zd);
  const wide={focal35:26}, close={focal35:52};
  assert.ok(accept(wide,close));
  assert.ok(accept({digitalZoom:1},{digitalZoom:2}));
  for(const pair of [[close,wide],[wide,wide],[close,close],[wide,{}],[wide,{focal35:80}]]) assert.ok(!accept(...pair));
});
test('revisão inclui o novo modo e seleção direta conserva os modos existentes', () => {
  assert.deepEqual(D.zoomPairs(1,true),[[1,1],[2,2],[1,2]]);
  assert.deepEqual(D.zoomPairs(1,false),[[1,1]]);
  assert.deepEqual(D.zoomPairs(2,false),[[2,2]]);
  assert.equal(D.zoomGroup({}),9);
  assert.equal(D.comparisonZoom({}),1);
});
test('nomes salvam três comparações distintas e mantêm o ângulo na reabertura', () => {
  const names=D.zoomPairs(1,true).map(z=>D.angleName('45° esquerda',...z));
  assert.deepEqual(names,['45° esquerda · 1x','45° esquerda · 2x','45° esquerda · 1x → 2x']);
  for(const n of names) assert.equal(D.angleBase(n),'45° esquerda');
  assert.equal(D.angleBase('Frente'),'Frente');
});
