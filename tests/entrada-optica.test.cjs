const assert=require('node:assert/strict'),{test}=require('node:test'),vm=require('node:vm');
const html=require('fs').readFileSync(require.resolve('../index.html'),'utf8');
const {portraitLight,lensReveal}=vm.runInNewContext(html.slice(html.indexOf('function portraitLight('),html.indexOf('function galleryPose('))+';({portraitLight,lensReveal})');
test('A luz segue o eixo dos olhos durante a passagem e a escala manual',()=>{
 const o={item:{w:100,h:200,pyr:{pts:[{x:.2,y:.3},{x:.8,y:.4}]}},faceH:300,m:{transformPoint:({x,y})=>({x:2*x,y:2*y})}};
 const a=portraitLight(o), b=portraitLight(o,{x:80,y:120,origin:250,dy:50,size:.5});
 assert.equal(a.x,100);assert.equal(a.y,140);assert.equal(b.x,260);assert.equal(b.y,705);assert.equal(b.angle,a.angle);assert.equal(b.unit,a.unit/2);
 assert.equal(portraitLight({...o,item:{}}),undefined);
});
test('Lupa perde a curva ao chegar ao recorte exato, sem alterar área ou posição',()=>{
 let rect,curves=0;const g={beginPath(){},rect(...p){rect=p},moveTo(){},lineTo(){},closePath(){},quadraticCurveTo(){curves++}};
 lensReveal(g,55,935,970,324,.5);assert.equal(curves,4);
 lensReveal(g,55,935,970,324,1);assert.deepEqual(rect,[55,935,970,324]);
});
test('Pescoço acompanha o eixo do rosto, aceita altura manual e tem reserva sem leitura',()=>{
 const opts={neckCut:{}},it={w:800,h:1000};
 const neck=vm.runInNewContext(html.slice(html.indexOf('const PESCOCO_ALT'),html.indexOf('const bustCache'))+';neckEnvelope',{opts,faceOf:i=>i.face,neckGeo:i=>i.geo,neckOf:()=>null});
 assert.equal(neck(it,'A'),null);
 it.face={chin:[.5,.6],top:[.5,.2],nose:[.4,.4]};
 const v=neck(it,'A');assert.ok(v.x>400 && v.tip>700 && v.r>v.l);   // virado: a nuca recebe mais que a garganta
 it.geo={C:[400,600],fhi:400,R:[430,990],neckW:800};
 opts.neckCut.A=.14;
 assert.equal(neck(it,'A').tip,656);assert.ok(neck(it,'D').tip>neck(it,'A').tip);   // o ajuste manual manda
 it.face={chin:[.5,.6],top:[.5,.2],nose:[.5,.4]};
 const f=neck(it,'D');assert.equal(f.l,f.r);
});
test('Pescoço não afunila: a largura do queixo continua até perto da base',()=>{
 const m=vm.runInNewContext(html.slice(html.indexOf('function pescocoNatural('),html.indexOf('// Onde há tecido abaixo'))+';pescocoNatural');
 const meia=(y,alt)=>{let d=0;while(d<1 && m(d,y,.25,alt)>=.5*m(0,y,.25,alt))d+=.005;return d};
 for(const alt of [.2,.32,.5]){
  assert.ok(meia(alt*.7,alt)>.8*meia(alt*.05,alt),'virou V em '+alt);
  assert.equal(m(0,alt,.25,alt),0);assert.equal(m(.5,.04,.25,alt),0);
 }
 assert.ok(!/cervicalAlpha/.test(html));
});
test('O pincel Restaurar passa por cima da máscara do pescoço',()=>{
 const b=html.slice(html.indexOf('function bustSource('),html.indexOf('function shapeOf('));
 assert.ok(b.indexOf('it.plus')>b.indexOf('cervicalMatte('));
});
