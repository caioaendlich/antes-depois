const {test} = require('node:test');
const assert = require('node:assert/strict');
const vm = require('node:vm');
const html = require('node:fs').readFileSync(require('node:path').join(__dirname,'../index.html'),'utf8');
const COL = {A:291.6,D:788.4};
const pose = vm.runInNewContext(html.slice(html.indexOf('function classicPose('),html.indexOf('function classicEntry('))+';classicPose',{COL});

test('As duas entradas terminam nas colunas da foto, inclusive de perfil',()=>{
  for(const side of ['A','D']) for(const dir of [-1,0,1]) for(const choice of ['A','B']){
    const start=pose(0,side,dir,choice), end=pose(.63,side,dir,choice);
    assert.equal(start.alpha,0);
    assert.equal(start.text,0);
    assert.equal(end.origin,COL[side]);
    assert.equal(end.dy,0);
    assert.equal(end.size,1);
    assert.equal(end.alpha,1);
    assert.equal(pose(.76,side,dir,choice).text,1);
  }
});
test('Os dois movimentos variam a distância entre os rostos em sentidos opostos',()=>{
  const gap=(t,a)=>pose(t,'D',0,a).origin-pose(t,'A',0,a).origin;
  assert.ok(gap(.32,'A')>gap(.12,'A'));
  assert.ok(gap(.32,'B')<gap(.12,'B'));
});
test('Anel original continua no Espectral e a Clássica aceita sua própria escolha',()=>{
  const opts={avanco:'original'};
  const choice=vm.runInNewContext(html.slice(html.indexOf('function classicAdvance('),html.indexOf("$('avanco').onchange"))+';classicAdvance',{opts});
  assert.equal(choice(),'B');
  opts.avancoClassico='A';
  assert.equal(choice(),'A');
  assert.equal(opts.avanco,'original');
});
