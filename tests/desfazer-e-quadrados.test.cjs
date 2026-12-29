// Caio, 28/12/2026 01:01: desfazer nos ajustes; quadrados juntos ou separados, na foto e no vídeo
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('fs'),path=require('path');
const html=fs.readFileSync(path.join(__dirname,'../index.html'),'utf8'),X=require('../feixe.js');
const pedaco=(a,b)=>{const i=html.indexOf(a);assert.ok(i>0,a);return html.slice(i,html.indexOf(b,i))};
test('Desfazer e refazer aparecem no editor, no Foco do vídeo e no Ajustar do vídeo',()=>{
  // desde 29/12/2026 há um par só, por cima da prévia, que serve para a foto e para o vídeo
  assert.equal((html.match(/class="ebtn desf"/g)||[]).length,1);assert.equal((html.match(/class="ebtn ref"/g)||[]).length,1);
  assert.ok(pedaco('id="view"','id="halves"').includes('id="histFoto"'));assert.match(html,/video: \(\) => !\$\('feixe'\)\.hidden && !!Fx\.f/);
});
const cria=()=>{const ev={},doc={querySelectorAll:()=>[],addEventListener(){}} ,t0=()=>({s:1,dx:0,dy:0,r:0,por:{x:1}});
  const S={tf:{A:t0(),D:t0()},opts:{layout:'foco'},agora:0};
  const f=new Function('S','document','ptrs','fxAjPts','fxDedos','performance','Fx','screen','tool','items','sel','active','curComp','DEFAULT_OPTS','$','headLbl','syncDiscBase','syncLupaUI','focoUI','syncSliders','render','savePair','travelHistory',
   'const tf=S.tf,opts=S.opts;'+pedaco('const Hist = {',"setTimeout(() => { Hist.pronto")+';Hist.pronto=true;return Hist');
  const n=()=>{},H=f(S,doc,new Map(),new Map(),new Map(),{now:()=>S.agora},{f:null},'edit','move',{A:[{id:1}],D:[{id:2}]},{A:0,D:0},'A',{id:'c'},{headY:0,fade:.8,baseY:0,boxGap:20},()=>({hidden:true}),n,n,n,n,n,n,()=>H.depois(),n);return {S,H}};
test('Cada gesto é um passo; desfaz e refaz na ordem, sem perder o que é de outra montagem',()=>{
  const {S,H}=cria(),mexe=fn=>{S.agora+=2000;H.antes(true);fn();H.quando=S.agora;H.depois()};
  mexe(()=>{S.tf.A.dx=10});mexe(()=>{S.opts.foco={x:1}});mexe(()=>{});
  assert.equal(H.fila().past.length,2);H.anda(false);assert.equal(S.opts.foco,undefined);assert.equal(S.tf.A.dx,10);H.anda(false);assert.equal(S.tf.A.dx,0);assert.deepEqual(S.tf.A.por,{x:1});
  H.anda(true);assert.equal(S.tf.A.dx,10);H.anda(true);assert.deepEqual(S.opts.foco,{x:1});assert.equal(H.fila().future.length,0);
  S.opts.layout='detalhe';assert.equal(H.fila().past.length,0);S.opts.layout='foco';assert.equal(H.fila().past.length,2);
});
test('O encaixe automático que acontece entre dois gestos não vira passo',()=>{const {S,H}=cria();S.agora=5000;H.antes(true);H.quando=S.agora;H.depois();S.tf.A.dx=99;S.agora+=4000;H.depois();assert.equal(H.fila().past.length,0)});
test('O dedo no quadrado do vídeo leva a pele junto, na mesma medida, também no rosto espelhado',()=>{
  for(const esp of [false,true]){const f=Object.create(X.Filme.prototype);Object.assign(f,{esp,R:{A:{w:1000,h:1500}},K:{A:{g:.2}},fotos:{A:{}}});const L0={x:.5,y:.5,s:2000,giro:.1},L=f.mexePele('A',L0,{x:40,y:0});
    const g=(esp?-1:1)*.2+.1,dx=(L.x-.5)*2000,dy=(L.y-.5)*1500*2;assert.ok(Math.abs(Math.hypot(dx,dy)-40)<1e-6);assert.ok(Math.abs(-(Math.cos(g)*dx-Math.sin(g)*dy)-40)<1e-6,'anda para onde o dedo foi');
    assert.equal(f.mexePele('A',L0,{x:0,y:0,k:1.5}).s,3000)}
});
test('A pinça gira o quadrado em graus uma vez só',()=>{const t=pedaco('if (lupaDrag && lupaDrag.pinch && ptrs.size >= 2)','quickRender(); return;');assert.match(t,/P0\.giro \+= EditorActions\.turnDelta/);assert.doesNotMatch(t,/180/)});
