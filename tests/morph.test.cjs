const {test}=require('node:test'),assert=require('node:assert/strict');
const {phase,anchors,delta,mix}=require('../morph.js');
const a=[{x:1,y:1},{x:3,y:1},{x:2,y:2},{x:2,y:3}];
const moved=n=>a.map(p=>({...p,x:p.x+n}));
test('Morph segura os extremos sem deformação',()=>{
  assert.equal(phase(.7),0);assert.equal(phase(.96),1);
  assert.ok(Math.abs(phase(.82)-.5)<1e-6);
});
test('Morph mede posições intermediárias e deixa o fundo estável',()=>{
  const p=anchors(a,moved(10),.5);
  assert.equal(p[0].x,6);assert.ok(Math.abs(delta(p,6,1)[0]-10)<.01);
  assert.deepEqual(delta(p,1080,1920),[0,0]);
});
test('Ausência de pontos, medidas inválidas e discrepâncias grandes usam fusão simples',()=>{
  for(const d of [[],moved(200),moved(NaN),moved(1).slice(1)])assert.deepEqual(anchors(a,d,.25),[]);
});
test('Amostragem inversa mantém uma única borda em translação e não altera fontes',()=>{
  const frame=at=>Uint8ClampedArray.from({length:32*12*4},(_,i)=>(i>>2)%32===at?250:0);
  const left=frame(8),right=frame(12),out=new Uint8ClampedArray(left.length);
  mix(left,right,out,32,12,anchors(a,moved(4),.5),.5,1);
  assert.ok(out[40]>245);assert.ok(out[32]<5&&out[48]<5);
  assert.deepEqual(left,frame(8));assert.deepEqual(right,frame(12));
});
test('Morph no editor e no lote com o motor no cache do aplicativo',()=>{
 const fs=require('node:fs'),h=fs.readFileSync(require.resolve('../index.html'),'utf8');
 assert.match(h,/id="lyM"/);assert.match(h,/morph: 'Morph'/);
 assert.match(h,/Galeria\|Detalhe\|Morph/);
 assert.match(fs.readFileSync(require.resolve('../sw.js'),'utf8'),/"morph.js"/);
});
