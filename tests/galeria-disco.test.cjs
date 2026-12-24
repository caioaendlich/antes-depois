const {test} = require('node:test');
const assert = require('node:assert/strict');
const vm = require('node:vm');
const html = require('node:fs').readFileSync(require('node:path').join(__dirname,'../index.html'),'utf8');
const pose = vm.runInNewContext(html.slice(html.indexOf('function galleryPose('),html.indexOf('function passagem('))+';galleryPose');

test('Galeria sai do disco e chega exatamente à diagonal ajustada',()=>{
  for(const mode of ['A','B']) for(const [i,x,y] of [[0,307,485],[1,774,1233]]){
    const start=pose(0,i,x,y,mode), end=pose(.63,i,x,y,mode);
    assert.equal(start.alpha,0);
    assert.ok(Math.abs(start.origin-540)<230);
    assert.equal(end.origin,x);
    assert.equal(end.dy+645,y);
    assert.equal(end.size,1);
    assert.equal(end.alpha,1);
    for(let j=0;j<63;j++){
      const a=pose(j/100,i,x,y,mode),b=pose((j+1)/100,i,x,y,mode);
      assert.ok(b.size>=a.size && b.alpha>=a.alpha);
    }
  }
});
test('As duas opções mudam o sentido do deslocamento inicial sem inverter as fotos',()=>{
  const gap=(t,m)=>pose(t,1,716,1090,m).origin-pose(t,0,355,505,m).origin;
  assert.ok(gap(.23,'A')>gap(.1,'A'));
  assert.ok(gap(.23,'B')<gap(.1,'B'));
  for(const m of ['A','B']) for(let i=0;i<=63;i++) assert.ok(gap(i/100,m)>0);
});
test('Escolha da Galeria independe da Clássica e do anel Espectral',()=>{
  const opts={avanco:'original',avancoClassico:'A'};
  const choice=vm.runInNewContext(html.slice(html.indexOf('function galleryAdvance('),html.indexOf("$('avanco').onchange"))+';galleryAdvance',{opts});
  assert.equal(choice(),'B');
  opts.avancoGaleria='A';
  assert.equal(choice(),'A');
  assert.equal(opts.avanco,'original');
});
