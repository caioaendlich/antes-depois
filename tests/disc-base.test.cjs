const {test}=require('node:test');
const assert=require('node:assert/strict');
const vm=require('node:vm');
const html=require('node:fs').readFileSync(require('node:path').join(__dirname,'../index.html'),'utf8');
const fn=html.slice(html.indexOf('function discBase('),html.indexOf('function syncDiscBase('));
const base=vm.runInNewContext(fn+';discBase');
test('O fundo move os dois elementos sem variar o intervalo',()=>{
  const a=base({}),b=base({baseY:40}),c=base({baseY:40,boxGap:-70});
  assert.equal(a.edge,1240);assert.equal(a.boxY,1260);
  assert.equal(b.edge-a.edge,40);assert.equal(b.boxY-a.boxY,40);
  assert.equal(c.edge,b.edge);assert.equal(c.boxY,1210);
});
test('A posição anterior é recuperável e as lupas respeitam o rodapé',()=>{
  const old=base({baseY:-50,boxGap:110});
  assert.equal(old.edge,1190);assert.equal(old.boxY,1300);
  for(let baseY=-300;baseY<=200;baseY+=10)for(let boxGap=-150;boxGap<=250;boxGap+=10){
    const r=base({baseY,boxGap});
    assert.ok(r.boxY+390<=1720);assert.equal(r.edge+r.gap,r.boxY);
    assert.ok(r.gap<=r.maxGap && r.dy<=r.maxBase);
  }
});
