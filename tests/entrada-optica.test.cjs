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
test('Pescoço acompanha o eixo cervical e limita largura, altura manual e fallback',()=>{
 const opts={neckCut:{}},it={w:800,h:1000};
 const neck=vm.runInNewContext(html.slice(html.indexOf('function neckEnvelope('),html.indexOf('const bustCache'))+';neckEnvelope',{opts,faceOf:i=>i.face,neckGeo:i=>i.geo,neckOf:()=>null});
 assert.equal(neck(it,'A'),null);
 it.face={chin:[.5,.6],top:[.5,.2],nose:[.4,.4]};
 const v=neck(it,'A');assert.ok(v.x>400 && v.tip>600 && v.half<=107.2);
 it.geo={C:[400,600],fhi:400,R:[430,990],neckW:800};
 opts.neckCut.A=.14;
 assert.equal(neck(it,'A').tip,656);assert.equal(neck(it,'D').tip,674);
 assert.equal(neck(it,'D').half,107.2);assert.ok(neck(it,'D').x>400);
});
test('Base cervical mantém largura abaixo do queixo e dissolve sem ponta',()=>{
 const alpha=vm.runInNewContext(html.slice(html.indexOf('function cervicalAlpha('),html.indexOf('function cervicalMatte('))+';cervicalAlpha');
 for(const depth of [.16,.2,.35]){
  assert.ok(alpha(.16,depth*.5,.25,depth)>.38);
  assert.equal(alpha(0,depth,.25,depth),0);
  assert.equal(alpha(.35,.04,.25,depth),0);
  assert.ok(alpha(.16,depth*.28,.25,depth)>alpha(.16,depth*.85,.25,depth));
 }
});
