// A foto do Morph abre nivelada como o vídeo (Caio, 31/12/2026 12:57), e o ajuste à mão nos modos do Anel sobrevive a reabrir a montagem
const test=require('node:test'),assert=require('node:assert/strict'),vm=require('node:vm'),F=require('../feixe.js'),html=require('fs').readFileSync(require.resolve('../index.html'),'utf8');
const corta=(a,b)=>{const i=html.indexOf(a),j=html.indexOf(b,i);assert.ok(i>=0&&j>i,a);return html.slice(i,j)};
const rosto=(graus,z=0)=>{const lmf=new Float32Array(1404),w=1000,h=1000,p=(i,x,y,zz)=>{lmf[3*i]=x;lmf[3*i+1]=y;lmf[3*i+2]=zz},a=graus*Math.PI/180;p(168,.5,.4,0);p(152,.5+.3*Math.sin(a),.4+.3*Math.cos(a),0);p(234,.4,.5,-z);p(454,.6,.5,z);return {lmf,w,h}};
const perto=(a,b)=>assert.ok(Math.abs(a-b)<.01,a+' '+b);
test('De frente os dois rostos vão à vertical; virado, o Depois acompanha o Antes',()=>{
 let n=F.nivelDoPar(rosto(3),rosto(-2));perto(n.A,3);perto(n.D,-2);
 n=F.nivelDoPar(rosto(3,.3),rosto(-2,.3));perto(n.A,0);perto(n.D,-5);
 n=F.nivelDoPar(rosto(6,.3),rosto(6,.3));perto(n.A,2);perto(n.D,2);});
function nivel(TF,A=rosto(3),D=rosto(-2)){const it=q=>({_lmf:q.lmf,w:q.w,h:q.h});const c={PrismaFeixe:F,place:()=>({r0:1}),displayTf:t=>t.b?{s:t.s/t.b.s,dx:t.dx-t.b.dx,dy:t.dy-t.b.dy,r:t.r}:t,opts:{},render(){},malhaDe:async()=>{}};vm.createContext(c);
 vm.runInContext(corta('const semAjuste','\n')+';'+corta('const doMorph','// Onde os dois rostos')+';this.f=nivelDoMorph',c);const v=c.f([it(A),it(D)],TF);return v&&[...v]}
const T=(o={})=>({s:1,dx:0,dy:0,r:0,em:'morph',...o});
test('Só entra em quem está no automático ou já foi ajustado por cima do nível',()=>{
 const v=nivel({A:T(),D:T()});perto(v[0],2);perto(v[1],-3);   // o que falta além do nível dos olhos
 assert.equal(nivel({A:T({dy:40}),D:T()}),null,'ajuste antigo à mão fica como estava');assert.ok(nivel({A:T({dy:40,nv:1}),D:T({nv:1})}));
 assert.ok(nivel({A:T({em:'espectral',dx:50}),D:T({em:'espectral'})}),'ajuste de outro modo não conta');assert.equal(nivel({A:T({em:'espectral',por:{morph:{s:1,dx:9,dy:0,r:0}}}),D:T({em:'espectral'})}),null);
 assert.equal(nivel({A:T(),D:T()},rosto(22),rosto(0)),null,'leitura ruim do rosto não gira a cabeça');});
const c={FOTO_DO_VIDEO:{classica:'classico',espectral:'espectral',detalhe:'detalhe',morph:'morph'}};vm.createContext(c);vm.runInContext(corta('function withAutoBase','// Da foto para a montagem')+';this.f=withAutoBase',c);
const abre=(A,D,auto=true)=>c.f(JSON.parse(JSON.stringify({A,D})),auto);
test('Reabrir não toma o ajuste à mão por posição automática',()=>{
 const t=abre(T({dx:44,dy:73}),T({dx:-20,dy:60}));assert.equal(t.A.b,undefined);assert.equal(t.D.b,undefined);
 assert.equal(abre({s:1.3,dx:5,dy:0,r:0},{s:1.3,dx:9,dy:0,r:0}).A.b.dx,5,'montagem antiga, sem modo anotado, mantém a base');});
test('O ajuste que a 170 à 172 engoliu volta, e só ele',()=>{
 const g=q=>({...q,b:{s:q.s,dx:q.dx,dy:q.dy}}),a=g(T({dx:44,dy:73})),d=g(T({dx:-20,dy:60}));let t=abre(a,d);assert.equal(t.A.b,undefined);assert.equal(t.A.dx,44);assert.equal(t.D.b,undefined);
 t=abre({...a,dx:50},d);assert.ok(t.A.b&&t.D.b,'mexeu depois de reabrir: vale o que ele viu por último');
 t=abre(g(T({s:1.3,dx:5})),g(T({s:1.3,dx:9})));assert.ok(t.A.b&&t.D.b,'posição calibrada antiga fica');
 t=abre({...a,por:{v_morph:{s:1.1,dx:0,dy:0,r:0,de:''}}},d);assert.ok(t.A.b,'ajuste do vídeo feito depois continua valendo');
 t=abre(T({em:'espectral',por:{morph:a}}),T({em:'espectral',por:{morph:d}}));assert.equal(t.A.por.morph.b,undefined);});
