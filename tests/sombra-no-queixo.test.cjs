// Sombra que o app fazia embaixo da mandíbula (Caio, 31/12/2026 18:56): a leitura hesita na sombra do queixo e a pele ficava meio transparente
const test=require('node:test'),assert=require('node:assert/strict'),P=require('../partes.js'),N=P.N;
const rosto={top:[.5,.2],nose:[.5,.42],chin:[.5,.6]},w=430,h=430;   // rosto elíptico, pescoço reto, cabelo dos lados, blusa embaixo
function cena(troca=0,parte=0){const p=new Uint8Array(N*N*6);for(let y=0;y<N;y++)for(let x=0;x<N;x++){const u=(x+.5)/N,v=(y+.5)/N,o=(y*N+x)*6;
  const face=((u-.5)/.155)**2+((v-.4)/.2)**2<1,pesc=Math.abs(u-.5)<.09&&v>.45&&v<.8,k=face?3:pesc?2:v>=.8&&Math.abs(u-.5)<.35?4:v<.62&&Math.abs(u-.5)<.23&&v>.15?1:0;p[o+k]=235;
  if(k===2&&troca){const f=((u-.5)/.155)**2+((v-.032-.4)/.2)**2<1;if(f){p[o+2]=235*(1-troca);p[o+parte]+=235*troca}}}return p}
const cinza=new Float32Array(w*h).fill(.5),mede=(p,alt=.5)=>{const colo=P.pescoco(p,w,h,rosto),m=P.mascara(P.amplia(p,cinza,w,h),w,h,rosto,colo,alt);let pior=255;for(let x=.44;x<=.56;x+=.01)for(let y=.5;y<.616;y+=.004)pior=Math.min(pior,m[Math.round(y*h)*w+Math.round(x*w)]);return{pior,larg:colo&&colo.r-colo.l,m}};
const certa=mede(cena());
test('Leitura boa: rosto e pescoço inteiros, sem falha embaixo do queixo',()=>{assert.ok(certa.pior>=250,String(certa.pior));assert.ok(Math.abs(certa.larg-.18)<.02,certa.larg)});
for(const [nome,k] of [['fundo',0],['cabelo',1],['roupa',4],['acessório',5]])for(const t of [.42,.6])test(`Leitura que chama ${t*100}% da sombra do queixo de ${nome} não abre faixa nem estreita o pescoço`,()=>{const r=mede(cena(t,k));assert.ok(r.pior>=(t>.5?222:240),String(r.pior));assert.ok(Math.abs(r.larg-certa.larg)<.02,r.larg)});
test('Roupa de verdade continua fora: a blusa não aparece',()=>{const m=certa.m;assert.ok(m[Math.round(.86*h)*w+Math.round(.5*w)]<10)});
test('Gola alta de verdade, encostada no queixo, não vira pele',()=>{const p=cena();for(let y=0;y<N;y++)for(let x=0;x<N;x++){const o=(y*N+x)*6;if(p[o+2]>200&&y/N>.6){p[o+2]=0;p[o+4]=235}}const r=mede(p);assert.ok(r.m[Math.round(.68*h)*w+Math.round(.5*w)]<40,r.m[Math.round(.68*h)*w+Math.round(.5*w)])});
