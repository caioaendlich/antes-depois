// Prisma em uma página só (Caio, 29/12/2026 03:45): Montagem completa, uma espera, botões por frequência de uso, guardar sozinho e o Depois em destaque no fim do vídeo
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('fs'),path=require('path'),vm=require('node:vm');
const ler=n=>fs.readFileSync(path.join(__dirname,'..',n),'utf8'),html=ler('index.html'),sw=ler('sw.js'),X=require('../feixe.js'),PhotoDates=require('../photo-dates.js'),PairMatch=require('../pair-match.js'),Andamento=require('../andamento.js');
const pedaco=(a,b)=>{const i=html.indexOf(a),j=html.indexOf(b,i);assert.ok(i>=0&&j>i,a);return html.slice(i,j)};

// ---- Montagem completa
const foto=(id,lado,pose,zoom,mais={})=>({id,kind:lado,pose,poseManual:true,focal35:zoom===2?52:26,zoomMetaVersion:1,yaw:{Frente:0,'45° D':-35,'Perfil D':-75}[pose]||0,eyeOpening:.3,_nit:1,_lum:.5,capturedAt:lado==='A'?1000:9000,w:900,h:1200,pyr:{w:900,h:1200,pts:[{x:.4,y:.4},{x:.6,y:.4},{x:.5,y:.5},{x:.5,y:.62}],oval:null,fore:null},...mais});
function plano(L){const c={A:L.filter(s=>s.kind==='A'),D:L.filter(s=>s.kind==='D')};
  const f=new Function('PhotoDates','PairMatch','compList','zoomOf','shotPose',pedaco('const ORDEM_ANGULOS = ','const ultimaDe =')+";const ANGLE_POSE={'Perfil esquerdo':'Perfil E','45° esquerda':'45° E','Frente':'Frente','45° direita':'45° D','Perfil direito':'Perfil D'};return planoDe")(PhotoDates,PairMatch,(c,s)=>c[s],s=>PhotoDates.comparisonZoom(s),s=>s.pose);return (bases)=>f(c,bases)}
test('Montagem completa: cada ângulo nas três comparações, Frontal primeiro, só com o que as fotos permitem',()=>{
  const L=[];for(const p of ['Frente','45° D'])for(const z of [1,2])for(const s of ['A','D'])L.push(foto(p+z+s,s,p,z));L.push(foto('sóDepois','D','Perfil D',1));
  assert.deepEqual(plano(L)().map(p=>p.nome),['Frente · 1x','Frente · 1x → 2x','Frente · 2x','45° direita · 1x','45° direita · 1x → 2x','45° direita · 2x']);
  for(const p of plano(L)()){assert.equal(p.a.kind,'A');assert.equal(p.d.kind,'D')}assert.deepEqual(plano(L)(['45° direita']).length,3);
});
test('O melhor par: nunca o Depois antes do Antes, e olho fechado ou foto tremida perdem para a foto boa',()=>{
  const a=foto('a','A','Frente',1),boa=foto('boa','D','Frente',1),pisca=foto('pisca','D','Frente',1,{eyeOpening:.05}),treme=foto('treme','D','Frente',1,{_nit:.25}),velha=foto('velha','D','Frente',1,{capturedAt:10});
  const r=PairMatch.melhores([a],[pisca,treme,velha,boa],'Frente');assert.equal(r[0].d.id,'boa');assert.ok(!r.some(q=>q.d.id==='velha'));
});
test('Nunca passa por cima do que ele já ajustou: só completa o que falta, e refazer pede confirmação',()=>{
  const t=pedaco('async function completa','async function montaUma');assert.match(t,/\.filter\(p => !jaTem\(c, p\.nome\)\)/);assert.match(pedaco("$('folderMais').onclick",'const MODE_NAMES'),/Refazer troca as comparações automáticas[\s\S]*completa\(c, true\)/);assert.match(t,/await T\.fecha\(async \(\) => \{ if \(primeira\) await abreSemEspera/,'abre direto na página, por baixo da espera');
});
test('Nomes das comparações na tela',()=>{const r=PhotoDates.comparisonLabel;assert.deepEqual(['Frente · 1x','Frente · 1x → 2x','45° direita · 2x','Frente · 1x · Espectral'].map(r),['1×','1× → 2×','2×','1×']);assert.equal(r('Frente · 1x').includes('x'),false)});

// ---- uma espera
test('A porcentagem é uma só, do começo ao fim, e nunca volta',()=>{
  let t=0;const A=Andamento.novo([{nome:'Lendo',n:2,s:.1},{nome:'Recortando',n:3,s:4},{nome:'Montando',n:2,s:1}],()=>t);let v=[];const anda=ms=>{for(let i=0;i<ms;i+=100){t+=100;v.push(A.valor())}};
  anda(300);A.feito();A.feito();A.etapa('Recortando',3);assert.equal(A.texto,'Recortando');assert.equal(A.detalhe,'1 de 3');anda(9000);const parado=A.valor();assert.ok(parado<.42,'sem terminar a foto, não passa dela: '+parado);A.feito();A.feito();A.feito();A.etapa('Montando',2);A.parcial(.5);v.push(A.valor());A.nota('Frontal · 1×');assert.equal(A.detalhe,'Frontal · 1×');A.feito();A.feito();A.acaba();v.push(A.valor());
  assert.ok(v.every((x,i)=>!i||x>=v[i-1]));assert.equal(v.at(-1),1);
});
test('Etapa que não tem nada a fazer é pulada sem aparecer',()=>{const A=Andamento.novo([{nome:'Lendo',n:0,s:1},{nome:'Montando',n:1,s:1}],()=>0);assert.equal(A.texto,'Montando')});
test('Só existe uma espera de tela cheia, e o que é dentro da prévia passa por esperaCurta',()=>{
  assert.equal((html.match(/PrismaEspera\?\.nova\(/g)||[]).length,1);assert.equal((html.match(/fxEspera\(A\.texto\)/g)||[]).length,1);assert.equal((html.match(/fxEspera\(rotulo, \$\('view'\)\)/g)||[]).length,1);
  assert.equal((html.match(/[^.\w]fxEspera\(/g)||[]).length,4,'a função, a de tela cheia, a da prévia e a de gravar um vídeo');for(const q of ['losango','class="pyr"','importProgress','id="busy"'])assert.ok(!html.includes(q),q);
});
test('A espera segue a fila certa e não pisca: aparece por inteiro ou não aparece',()=>{const t=pedaco('function esperaCurta(','const Capa = {');assert.match(t,/const falta = 620 - /);assert.match(pedaco('function trabalho(','function esperaCurta('),/const falta = 700 - /)});

// ---- botões: o mais usado em cima e à esquerda
test('Ordem dos botões por frequência de uso',()=>{
  const ordem=(t,re)=>[...t.matchAll(re)].map(m=>m[1]),pe=pedaco('id="mountControls"','<input type="file" id="fileA"');
  assert.deepEqual(ordem(pe,/data-ly="(\w+)"/g),['espectral','detalhe','morph','galeria','foco','classico']);assert.deepEqual(ordem(pe,/data-m="(\w+)"/g),['espectral','detalhe','morph','transversal','foco','classica','evolucao']);
  assert.deepEqual(ordem(pe,/<\/svg>(\w+)<\/button>/g),['Ajustar','Fotos','Retocar','Estilo']);assert.ok(pe.indexOf('id="save"')<pe.indexOf('id="gerarVarios"'));assert.ok(html.indexOf('id="continua"')<html.indexOf('id="projList"'));assert.ok(html.indexOf('id="completa"')<html.indexOf('id="folderAlbum"'));
  assert.equal((html.match(/id="saveAngle"|id="comboDlg"|id="contDlg"|id="folderModes"/g)||[]).length,0,'telas e botões repetidos que saíram');
});
test('O contador de uso guarda só nomes de botão: nada de paciente, foto ou data',()=>{
  const t=pedaco("document.addEventListener('click', e => { const b = e.target.closest","\n");assert.doesNotMatch(t,/textContent|innerText|name|Pj|curComp|aria-label/);
});

// ---- guardar sozinho e voltar ao vídeo sem refazer tudo
test('Guarda pouco depois do toque e na hora em que o app sai da tela; sem mudança, não grava',()=>{
  const ev={},timers=[];let salvou=0;const S={opts:{a:1},rec:{id:'r'}};
  const c={window:{addEventListener:(n,f)=>{ev[n]=f}},document:{hidden:false,addEventListener:(n,f)=>{ev['d_'+n]=f}},setTimeout:f=>{timers.push(f);return timers.length},clearTimeout(){timers.length=0},JSON,opts:S.opts,tf:{A:{},D:{}},items:{A:[{}],D:[{}]},sel:{A:0,D:0},marcaFoto:()=>1,Mesa:{rec:S.rec,troca:0},linked:true,picking:false,screen:'edit',Est:{},recordingAnim:false,Hist:{dedos:new Set()},parPronto:()=>true,savePair:()=>{salvou++}};
  vm.createContext(c);vm.runInContext(pedaco('const Guarda = {','function loadPairTf(')+';this.G=Guarda',c);c.G.zera();ev.pointerup();timers.at(-1)();assert.equal(salvou,0);S.opts.a=2;ev.pointerup();timers.at(-1)();assert.equal(salvou,1);
  S.opts.a=3;c.document.hidden=true;ev.d_visibilitychange();assert.equal(salvou,2);c.Est.trabalho={};S.opts.a=4;c.G.ja();assert.equal(salvou,2,'no meio de um trabalho não grava');
});
test('O filme guardado só volta se as fotos forem as mesmas, sem retoque novo',()=>{
  const f=new Function('items','sel','opts','curComp',pedaco('const marcaFoto =','// Alternar entre foto e vídeo')+';return fxMarca'),A={shot:{id:'a'}},D={shot:{id:'d'}},opts={},m=f({A:[A],D:[D]},{A:0,D:0},opts,{id:'c'}),um=m();assert.equal(m(),um);
  A._pint=1;assert.notEqual(m(),um);A._pint=0;D.retouch=[{x:1}];assert.notEqual(m(),um);D.retouch=undefined;opts.neckCut={A:.3};assert.notEqual(m(),um);opts.neckCut=undefined;D.shot={id:'outra'};assert.notEqual(m(),um);
  assert.match(html,/if \(id === 'toolsPanel'\) \{ fxDescarta\(\); abreRetoque\('rt'\); \}/);
});
test('No retoque, o toque escolhe a foto; perto do meio vale a que está marcada',()=>assert.match(html,/p\.x < W \* \.38 \? 'A' : p\.x > W \* \.62 \? 'D' : active/));

// ---- o Depois em destaque no fim
const cena=(nome,olhar=true)=>{const c={...X.BASE,...JSON.parse(JSON.stringify(X.CENAS[nome]))},f=Object.create(X.Filme.prototype);if(olhar&&X.OLHA[nome]){c.tempo.olha=X.OLHA[nome];c.dura=X.OLHA[nome][3]+1}return Object.assign(f,{c,olhar,t0:.65,dura:c.dura||(c.perto&&!c.foto?6.4:5.2)})};
test('O Antes recua depois que tudo parou, o Depois fica sozinho perto de um segundo e o último quadro é a foto',()=>{
  assert.deepEqual(Object.keys(X.OLHA).sort(),['classica','detalhe','espectral']);
  for(const n of Object.keys(X.OLHA)){const f=cena(n),[a,b,c,d]=X.OLHA[n],mov=Math.max(...Object.entries(X.CENAS[n].tempo).flatMap(q=>q[1]));assert.ok(a>=mov+.2,n+' espera tudo parar');assert.equal(f.recuado(a),0);assert.equal(f.recuado((b+c)/2),1);assert.ok(c-b>=.9&&c-b<=1.2,n);assert.equal(f.recuado(d),0);assert.equal(f.recuado(f.dura),0);assert.ok(f.dura-d>=.9,n+' termina parado, igual à foto')}
});
test('No vídeo contínuo só a última animação faz o destaque; as do meio terminam como antes',()=>{for(const n of Object.keys(X.OLHA)){const f=cena(n),s=cena(n,false);assert.ok(Math.abs(f.fimContinuo(false)-s.fimContinuo(false))<1e-9,n);assert.equal(f.fimContinuo(true),f.dura);f.segue=true;assert.equal(f.recuado((X.OLHA[n][1]+X.OLHA[n][2])/2),0)}assert.match(html,/f\.segue = !ultima;/)});
test('Transversal, Morph, Foco e Evolução não mudaram, e desligar devolve o fim de antes',()=>{for(const n of ['morph','foco','evolucao','A-frontal','A-45','A-perfil'])assert.equal(cena(n).recuado(3.9),0);assert.equal(cena('espectral',false).dura,5.2);assert.match(html,/id="fxOlhar" checked/)});

// ---- pacote
test('Os arquivos novos entram na página e na cópia sem internet',()=>{for(const f of ['andamento.js','mesa.css']){assert.match(sw,new RegExp('const F=\\[[^\\]]*"'+f.replace('.','\\.')+'"'));assert.ok(html.includes(f))}assert.ok(html.indexOf('href="mesa.css"')>html.indexOf('href="vao.css"'))});
