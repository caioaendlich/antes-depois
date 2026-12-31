// Ajuste dos rostos com o dedo dentro do vídeo (Caio, 28/12/2026 00:18)
const test=require('node:test'),assert=require('node:assert/strict'),vm=require('node:vm'),F=require('../feixe.js'),html=require('fs').readFileSync(require.resolve('../index.html'),'utf8');
const corta=(a,b)=>{const i=html.indexOf(a),j=html.indexOf(b,i);assert.ok(i>=0&&j>i,a);return html.slice(i,j)};
function filme(nome,esp=false){const f=Object.create(F.Filme.prototype),P=F.CENAS[nome].perto;f.esp=esp;f.c={nome,esc:300,foto:1,olho:{A:[288,700],D:[792,700]},...(P?{perto:{esc:600,olho:{A:[270,860],D:[810,860]},faixa:{A:[534,544],D:[536,546]}}}:{})};f.R={A:{l:100},D:{l:100}};f.nivel={A:2,D:0};f.K={A:{},D:{}};return f;}
test('Sem ajuste nada muda; com ajuste só o rosto escolhido anda',()=>{const f=filme('espectral');f.ajusta({});f.poeAjuste();assert.deepEqual(f.c.olho,{A:[288,700],D:[792,700]});assert.equal(f.K.A.s,3);
 f.mexe({A:{s:1.2,dx:40,dy:-30,r:5}});assert.deepEqual(f.c.olho,{A:[328,670],D:[792,700]});assert.ok(Math.abs(f.K.A.s-3.6)<1e-9);assert.ok(Math.abs(f.K.A.g-7*Math.PI/180)<1e-9);
 f.mexe({A:{dx:10}});assert.deepEqual(f.c.olho.A,[298,700]);});   // não acumula
test('Rosto espelhado: o dedo para a direita leva o rosto para a direita da tela',()=>{const f=filme('espectral',true);f.ajusta({A:{dx:40,r:5}});f.poeAjuste();assert.equal(f.c.olho.A[0],248);assert.ok(f.K.A.g<0);});
test('Clássica: o ajuste vale na chegada e entra na proporção no começo',()=>{const f=filme('classica');f.ajusta({D:{dx:60,dy:20}});f.poeAjuste();assert.deepEqual(f.c.perto.olho.D,[870,880]);assert.deepEqual(f.c.olho.D,[822,710]);});
test('O vídeo herda o ajuste da foto da mesma montagem, e o ajuste do vídeo não mexe na foto',()=>{
 const c={Fx:{volta:null},lugarDaFoto:()=>null,ENCAIXE:3,displayTf:t=>t.b?{s:t.s/t.b.s,dx:t.dx-t.b.dx,dy:t.dy-t.b.dy,r:t.r}:t,T0:()=>({s:1,dx:0,dy:0,r:0}),linked:false,curComp:null,MODO_FIM:/ · x$/,tf:{A:{s:1.43,dx:10,dy:5,r:2,em:'classico',b:{v:3,s:1.3,dx:0,dy:5}},D:{s:1,dx:0,dy:0,r:0,em:'classico',b:{v:2,s:1,dx:-50,dy:0},por:{detalhe:{s:1,dx:0,dy:44,r:0}}}}};
 vm.createContext(c);vm.runInContext(corta('const FOTO_DO_VIDEO','const fxAviso')+';this.le=fxAjuste;this.poe=fxGuardaAjuste',c);
 const a=c.le('classica');assert.ok(Math.abs(a.A.s-1.1)<1e-9);assert.equal(a.A.dx,10);assert.equal(a.A.r,2);assert.equal(a.D.dx,0,'ajuste feito na régua antiga não entra');assert.equal(c.le('detalhe').D.dy,44);assert.equal(c.le('transversal').A.dx,0);
 c.poe('classica',{A:{s:1,dx:-20,dy:0,r:0}});assert.equal(c.le('classica').A.dx,-20);assert.equal(c.tf.A.dx,10);c.poe('detalhe',null);assert.equal(c.le('detalhe').D.dy,0);});
test('Toda abertura e troca de vídeo leva o ajuste',()=>{assert.equal((html.match(/monta\([^\n]*?fxAjuste\(/g)||[]).length>=3,true);assert.match(html,/ajuste: fxAjuste\(Fx\.modo\)/);assert.match(html,/if \(id === 'framePanel'\) return fxAjEntra\(\)/,'o botão Ajustar serve para a foto e para o vídeo');});
// Caio, 31/12/2026 12:03: "ao invés de manter a cabeça no lugar do jeito que eu tinha posicionado, ele reposicionou, deu zoom e recortou o pescoço errado"
function morph(esp=false){const f=Object.create(F.Filme.prototype),lm=[];lm[152]=[640,1000];f.esp=esp;f.c={nome:'morph',esc:426,foto:1,morph:{},olho:{A:[346,979],D:[346,979]}};const R=()=>({w:1200,h:1600,o:[600,600],l:402,lm});f.R={A:R(),D:R()};f.nivel={A:-1.7,D:-3.3};f.K={A:{},D:{}};return f;}
test('O rosto ajustado à mão na foto sai no mesmo lugar, tamanho e giro no vídeo, dos dois lados',()=>{for(const esp of [false,true]){const f=morph(esp),g=4*Math.PI/180,k=1.1,w=1200,h=1600,ca=Math.cos(g)*k,sa=Math.sin(g)*k,M=[ca*w,sa*w,-sa*h,ca*h,33,57];
 f.ajusta({A:{lugar:M},D:{lugar:M}});f.poeAjuste();const u=esp?.5:.5,X=M[0]*u+M[2]*.375+M[4],Y=M[1]*u+M[3]*.375+M[5];
 for(const s of 'AD'){assert.ok(Math.abs(f.c.olho[s][0]-(esp?1080-X:X))<1e-6);assert.ok(Math.abs(f.c.olho[s][1]-Y)<1e-6);assert.ok(Math.abs(f.K[s].s-k)<1e-9,'tamanho');assert.ok(Math.abs(f.K[s].g-(esp?-g:g))<1e-9,'o nível automático não gira de novo');assert.equal(f.ajuste[s].lugar,undefined);}}});
test('A curva do pescoço desce com o queixo e não mexe em quem não foi ajustado',()=>{const f=morph();f.ajusta({});f.poeAjuste();assert.ok(f.pescoco('A')<1e-9);assert.equal(f.queixo('A'),979+426);
 f.mexe({A:{dy:150}});assert.ok(Math.abs(f.pescoco('A')-150)<1e-6);f.mexe({A:{s:1.25}});const p=f.pescoco('A');assert.ok(p>85&&p<=426*.25+110,String(p));f.mexe({A:{dy:-80,s:.8}});assert.ok(f.pescoco('A')<1e-9);
 const s=require('fs').readFileSync(require.resolve('../feixe.js'),'utf8');assert.doesNotMatch(s,/MO\?\[1,1436,146,1\]/);assert.match(s,/qx:MO\?this\.queixo\('A'\)/);});
test('Vale o último ajuste: o da foto passa por cima do vídeo quando a foto mudou depois',()=>{
 const c={Fx:{volta:null},lugarDaFoto:()=>({A:[1,0,0,1,7,0],D:[1,0,0,1,9,0]}),ENCAIXE:3,displayTf:t=>t,T0:()=>({s:1,dx:0,dy:0,r:0}),linked:false,curComp:null,MODO_FIM:/ · x$/,tf:{A:{s:1,dx:0,dy:0,r:0,em:'morph'},D:{s:1,dx:0,dy:40,r:3,em:'morph'}}};
 vm.createContext(c);vm.runInContext(corta('const FOTO_DO_VIDEO','const fxAviso')+';this.le=fxAjuste;this.poe=fxGuardaAjuste',c);
 let a=c.le('morph');assert.equal(a.A.lugar[4],7,'os dois rostos vêm da foto, mesmo que só um tenha sido mexido');assert.equal(a.D.lugar[4],9);assert.equal(a.inteiro,true);
 c.poe('morph',{D:{s:1.1,dx:5,dy:0,r:0}});a=c.le('morph');assert.equal(a.D.s,1.1);assert.equal(a.D.lugar,undefined);
 c.tf.D.dy=60;a=c.le('morph');assert.equal(a.D.lugar[4],9);c.tf.D.dy=0;c.tf.D.r=0;a=c.le('morph');assert.equal(a.D.s,1);assert.equal(a.inteiro,undefined);
 for(const s of 'AD')c.tf[s].por={v_morph:{s:1.3,dx:0,dy:0,r:0}};assert.equal(c.le('morph').D.s,1.3,'ajuste antigo do vídeo, com a foto no automático');c.tf.D.r=2;assert.equal(c.le('morph').D.lugar[4],9);});
