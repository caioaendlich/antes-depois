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
const P=require('../partes.js');
// pessoa sintética no quadrado de 256: cabelo, rosto, pescoço mais estreito que o rosto, ombros de pele e roupa
function pessoa(){
 const N=256,p=new Uint8Array(N*N*6),põe=(x,y,c)=>{for(let k=0;k<6;k++)p[(y*N+x)*6+k]=k===c?255:0};
 for(let y=0;y<N;y++)for(let x=0;x<N;x++){
  let c=0;const dx=Math.abs(x-128);
  if(y>205||(y>185&&dx>48))c=dx<95?4:0;else if(y>178&&dx<80)c=2;else if(y>140&&dx<24)c=2;
  if(y>50&&y<170&&dx<46)c=1;
  if(y>70&&y<=158&&dx<34*Math.sqrt(Math.max(0,1-((y-110)/50)**2)))c=3;else if(y>140&&y<186&&dx<24)c=2;
  if(y>150&&y<176&&x>196&&x<214)c=1;   // mecha solta, longe da cabeça
  põe(x,y,c);
 }return p;
}
const rosto={chin:[.5,158/256],top:[.5,58/256],nose:[.5,.45]},W=512;
const cinza=new Float32Array(W*W).fill(.5),partes=pessoa(),A=P.amplia(partes,cinza,W,W),colo=P.pescoco(partes,W,W,rosto);
const vis=(alt,x,y,m=P.mascara(A,W,W,rosto,colo,alt))=>m[Math.round(y*2)*W+Math.round(x*2)]/255;
test('Largura do pescoço vem da leitura, sem confundir com ombro ou rosto',()=>{
 assert.ok(colo.r-colo.l<60/256 && colo.r-colo.l>40/256,JSON.stringify(colo));assert.ok(Math.abs((colo.l+colo.r)/2-.5)<.02);
 assert.equal(P.pescoco(new Uint8Array(256*256*6),W,W,rosto),null);
});
test('Rosto e cabelo inteiros, roupa fora, pescoço na largura dele até se dissolver',()=>{
 assert.ok(vis(.23,128,110)>.98);assert.ok(vis(.23,90,120)>.95);          // rosto e cabelo
 assert.ok(vis(.23,128,215)<.02);assert.ok(vis(.23,60,200)<.02);          // roupa
 assert.ok(vis(.23,128,163)>.9);assert.ok(vis(.23,128,196)<.05);          // começo e fim do pescoço
 assert.ok(vis(.23,112,166)>.8*vis(.23,128,166),'virou V');              // borda acompanha o centro
 assert.ok(vis(.23,70,182)<.05,'sobrou ombro');assert.ok(vis(.23,205,163)<.05,'mecha solta ficou');
 assert.ok(vis(.5,128,180)>vis(.23,128,180)+.2);                          // ajuste manual desce o fim
});
test('O recorte antigo do pescoço não existe mais e o pincel Restaurar continua mandando',()=>{
 assert.ok(!/neckEnvelope|pescocoNatural|cervicalMatte|tecidoDe|neckOf\(/.test(html));
 const b=html.slice(html.indexOf('function bustSource('),html.indexOf('function shapeOf('));
 assert.ok(b.indexOf('drawImage(it.plus')>b.indexOf("drawImage(v, 0, 0"));assert.ok(/it\.minus && it\.edited/.test(b));
});
