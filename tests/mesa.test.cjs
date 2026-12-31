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
  const t=pedaco('async function completa','async function montaUma');assert.match(t,/: !jaTem\(c, p\.nome\)/);assert.match(t,/\.filter\(falta\)/);assert.match(pedaco("$('folderMais').onclick",'const MODE_NAMES'),/troca as comparações automáticas[\s\S]*completa\(c, true\)/);assert.match(t,/await T\.fecha\(async \(\) => \{ if \(primeira\) await abreSemEspera/,'abre direto na página, por baixo da espera');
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
  const c={window:{addEventListener:(n,f)=>{ev[n]=f}},document:{hidden:false,addEventListener:(n,f)=>{ev['d_'+n]=f}},setTimeout:f=>{timers.push(f);return timers.length},clearTimeout(){timers.length=0},JSON,opts:S.opts,tf:{A:{},D:{}},items:{A:[{}],D:[{}]},sel:{A:0,D:0},marcaFoto:()=>1,Mesa:{rec:S.rec,troca:0},linked:true,picking:false,screen:'edit',Est:{},recordingAnim:false,Adiante:{agenda(){}},Hist:{dedos:new Set()},parPronto:()=>true,savePair:()=>{salvou++}};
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
  assert.deepEqual(Object.keys(X.OLHA).sort(),['detalhe','espectral']);assert.match(html,/COM_OLHAR = \['espectral', 'detalhe'\]/);
  for(const n of Object.keys(X.OLHA)){const f=cena(n),[a,b,c,d]=X.OLHA[n],mov=Math.max(...Object.entries(X.CENAS[n].tempo).flatMap(q=>q[1]));assert.ok(a>=mov+.2,n+' espera tudo parar');assert.equal(f.recuado(a),0);assert.equal(f.recuado((b+c)/2),1);assert.ok(c-b>=.9&&c-b<=1.2,n);assert.equal(f.recuado(d),0);assert.equal(f.recuado(f.dura),0);assert.ok(f.dura-d>=.9,n+' termina parado, igual à foto')}
});
test('No vídeo contínuo só a última animação faz o destaque; as do meio terminam como antes',()=>{for(const n of Object.keys(X.OLHA)){const f=cena(n),s=cena(n,false);assert.ok(Math.abs(f.fimContinuo(false)-s.fimContinuo(false))<1e-9,n);assert.equal(f.fimContinuo(true),f.dura);f.segue=true;assert.equal(f.recuado((X.OLHA[n][1]+X.OLHA[n][2])/2),0)}assert.match(html,/f\.segue = !ultima;/)});
test('Transversal, Morph, Foco e Evolução não mudaram, e desligar devolve o fim de antes',()=>{for(const n of ['morph','foco','evolucao','A-frontal','A-45','A-perfil'])assert.equal(cena(n).recuado(3.9),0);assert.equal(cena('espectral',false).dura,5.2);assert.match(html,/id="fxOlhar" checked/)});

// ---- pacote
test('Os arquivos novos entram na página e na cópia sem internet',()=>{for(const f of ['andamento.js','mesa.css']){assert.match(sw,new RegExp('const F=\\[[^\\]]*"'+f.replace('.','\\.')+'"'));assert.ok(html.includes(f))}assert.ok(html.indexOf('href="mesa.css"')>html.indexOf('href="vao.css"'))});
test('A linha de trabalho vai na cópia sem internet e usa as mesmas contas do motor',()=>{assert.match(sw,/const F=\[[^\]]*"leitor\.js"/);const l=ler('leitor.js');assert.match(l,/importScripts\('partes\.js', 'feixe\.js'\)/);assert.match(l,/PrismaFeixe\.contas\[tipo\]/)});

// ---- recorte e montagem ao mesmo tempo
async function monta({quebra=[],para=null,prontas=[],antigas=[],refaz=false}={}){
  const L=[],T={parou:false},dorme=ms=>new Promise(r=>setTimeout(r,ms)),fotos=['A1','D1','D2','A2','a1','d1'].map(id=>({id,mask:prontas.includes(id),pt:1,zoomMetaVersion:1})),F=Object.fromEntries(fotos.map(f=>[f.id,f])),pares=[['F1','A1','D1'],['F12','A1','D2'],['F2','A2','D2'],['P1','a1','d1']].map(([nome,a,d])=>({nome,a:F[a],d:F[d]}));
  let conta=null;const A={};const c={angles:antigas};const amb={Pj:{},Est:{},curComp:null,compList:()=>fotos,precisaRosto:()=>false,planoDe:()=>pares,jaTem:(c,n)=>(c.angles||[]).some(a=>a.name===n),semModo:a=>a.name,ultimaDe:()=>null,primeiraDe:()=>null,combinacoes:c=>(c.angles||[]).map(a=>({nome:a.name,base:a})),Mesa:{abre(){},rec:null},fotoLida:s=>!!s.mask,trabalho:E=>{conta=Andamento.novo(E);Object.assign(T,{etapa:(n,q,s)=>{conta.etapa(n,q,s);L.push('etapa '+n+' '+q)},feito:q=>conta.feito(q),parcial:q=>conta.parcial(q),preve:(n,q)=>conta.preve(n,q),nota(){},parar(){},fecha:async f=>{A.fim=conta.valor();await f()}});return T},
    leFoto:async s=>{L.push('lê '+s.id);await dorme(20);if(quebra.includes(s.id))return false;s.mask=true;if(para===s.id)T.parou=true;return true},montaUma:async(c,p,diz)=>{L.push('monta '+p.nome);diz('x');await dorme(5);L.push('pronta '+p.nome);return {nome:p.nome}},nomeCurto:n=>n,MODOS_FOTO:[1,2],motorDescansa:ms=>L.push('motor sai '+ms),touchProj(){},saveComp(){},clearItems(){},linked:true,abreSemEspera:async(c,r)=>{A.abriu=r.nome},openFolder(){},closeOut(){},openPick(){},overlay:(a,t)=>{A.aviso=t},setStatus:t=>{A.status=t},pausa:dorme,window:{},console:{error(){}},leZoom(){},leRosto(){}};
  const f=new Function(...Object.keys(amb),pedaco('async function completa','// monta um par e deixa')+';return completa')(...Object.values(amb));await f(c,refaz);return {L,A,c}}
test('Enquanto uma foto é recortada, as comparações que já têm as duas fotos vão sendo montadas',async()=>{
  const {L,A}=await monta(),i=x=>L.indexOf(x);assert.ok(i('monta F1')>i('lê D1')&&i('monta F1')<i('lê d1'),L.join(' · '));assert.deepEqual(L.filter(x=>/^pronta/.test(x)),['pronta F1','pronta F12','pronta F2','pronta P1']);assert.equal(A.abriu,'F1');assert.equal(A.status,undefined,'deu tudo certo: sem aviso');
  assert.equal(L.filter(x=>x==='motor sai 0').length,1);assert.ok(i('motor sai 0')>i('lê d1')&&i('motor sai 0')<i('pronta P1'),'o motor sai assim que a última foto é lida');assert.ok(i('etapa Montando as comparações 1')>i('lê d1'),'a etapa só muda quando o recorte acaba, com o que ainda falta: '+L.join(' · '));
});
test('Uma foto que não recorta tira só as comparações dela; com tudo já recortado, vai direto montar',async()=>{
  const q=await monta({quebra:['D2']});assert.deepEqual(q.L.filter(x=>/^pronta/.test(x)),['pronta F1','pronta P1']);assert.match(q.A.status,/2 comparações prontas · 1 não saiu/);
  const j=await monta({prontas:['A1','D1','D2','A2','a1','d1']});assert.ok(!j.L.some(x=>/^lê/.test(x)));assert.ok(j.L.includes('etapa Montando as comparações 4'));assert.equal(j.L.filter(x=>/^pronta/.test(x)).length,4);
});
test('Parar no meio termina a foto em curso, guarda o que ficou pronto e abre',async()=>{
  const {L,A}=await monta({para:'D2'});assert.ok(!L.includes('lê A2'));assert.ok(L.includes('pronta F1'));assert.equal(A.abriu,'F1');assert.match(A.status,/você parou antes do fim/);
  const n=await monta({para:'A1'});assert.ok(!n.L.some(x=>/^monta/.test(x)));assert.match(n.A.aviso,/parou antes da primeira/);
});

// ---- o vídeo abre depressa e grava mais rápido, com o mesmo desenho
test('A luz de cada quadro é a mesma conta, feita na hora ou adiantada',()=>{
  const c={...X.BASE,...X.CENAS.espectral},NU=1600,pega=(adiante,leve=false)=>{const G=[];const f=Object.assign(Object.create(X.Filme.prototype),{c,NU,P:new Float32Array(NU*X.NV*3),T:new Float32Array(NU*X.NV*3),adiante,gl:{g:{},textura:(n,a,w,h,f,t,q)=>G.push([n,w,h,q.slice()])}});f.luzDo(.9,leve);return G};
  const hora=pega(null),calc=X.contas.luz({t:.9,c:JSON.parse(JSON.stringify(c)),NU});assert.deepEqual(hora.map(q=>q.slice(0,3)),[['tP',1600,160],['tB',400,120]]);assert.deepEqual(hora[0][3],calc.F);assert.deepEqual(hora[1][3],calc.o);assert.ok(calc.F.some(v=>v>0));
  const falsa={F:new Float32Array(3).fill(7),o:new Float32Array(3).fill(8)},M=new Map([[.9,falsa]]);assert.equal(pega(M)[0][3][0],7,'usa a que já veio pronta');assert.notEqual(pega(M,true)[0][3][0],7,'ao vivo faz a conta leve');assert.deepEqual(pega(new Map([[.9,null]]))[0][3],calc.F,'se a linha falhou, faz na hora');
});
test('Sem linha de trabalho nada espera nem quebra',async()=>{const f=Object.assign(Object.create(X.Filme.prototype),{c:X.CENAS.espectral,t0:.6,fim:2.85,NU:1600});await f.adianta(n=>n/60);assert.equal(f.adiante.size,0);await f.adianta(n=>5+n/60)});
test('Trocar de modo não refaz o relevo da pele quando a luz vem da mesma direção',()=>{
  const sobe=[],d=Object.assign(Object.create(X.Desenho.prototype),{g:{},tx:{},textura(n){sobe.push(n);return this.tx[n]||(this.tx[n]={})}}),r={nm:{dir:'1,2,3',w:1,h:1,d:[]}};d.foto('A',r,[1,2,3]);assert.deepEqual(sobe,['cA','mA','nA']);assert.equal(r.nm,null,'a memória volta');d.foto('A',r,[1,2,3]);assert.equal(sobe.length,3);
  const outra={nm:{dir:'1,2,3',w:1,h:1,d:[]}};d.foto('A',outra,[1,2,3]);assert.equal(sobe.length,6,'foto nova sobe inteira');outra.nm={dir:'0,0,1',w:1,h:1,d:[]};d.foto('A',outra,[0,0,1]);assert.deepEqual(sobe.slice(6),['nA'],'só a direção mudou: só o relevo');
  const n=['espectral','detalhe','classica','foco','morph','evolucao'].map(k=>X.geometria({...X.BASE,...X.CENAS[k]}).D.join());assert.equal(new Set(n).size,1,'todos os modos da foto têm a luz da mesma direção');
});
test('A leitura antecipada só vale para as mesmas fotos, com a tela parada',async()=>{
  const timers=[];let livre=true,marca='m1',lidas=0,solta=0;const c={setTimeout:f=>{timers.push(f);return timers.length},clearTimeout(){},document:{hidden:false,addEventListener(){}},screen:'edit',picking:false,noVideo:()=>!livre,Est:{},Mesa:{},recordingAnim:false,stroke:null,Hist:{dedos:new Set()},parPronto:()=>true,Fx:{},fxMarca:()=>marca,fxFoto:async s=>({copia:s==='A'?{}:null}),freeCanvas:()=>solta++,PrismaFeixe:{Filme:{le:()=>{lidas++;return{A:Promise.resolve(1),D:Promise.resolve(2)}}}}};
  vm.createContext(c);vm.runInContext(pedaco('const Adiante = {',"document.addEventListener('visibilitychange', () => { if (document.hidden) Adiante.larga(); });")+';this.Q=Adiante',c);const Q=c.Q;Q.agenda();await timers.at(-1)();assert.equal(lidas,1);assert.equal(solta,1);assert.ok(Q.pega());await Q.le();assert.equal(lidas,1,'não lê duas vezes');
  marca='m2';assert.equal(Q.pega(),null,'foto mudou: não serve');Q.agenda();assert.equal(Q.l,null);await timers.at(-1)();assert.equal(lidas,2);livre=false;marca='m3';Q.agenda();await timers.at(-1)();assert.equal(lidas,2,'no vídeo não lê');livre=true;c.Fx.guarda={marca:'m3'};await Q.le();assert.equal(lidas,2,'com o filme guardado também não');
});
test('Uma etapa que ainda vem pode ter o tamanho corrigido, sem a porcentagem voltar',()=>{let t=0;const a=Andamento.novo([{nome:'A',n:2,s:4},{nome:'B',n:15,s:1.6}],()=>t);a.feito();const v=a.valor();a.preve('B',2);assert.ok(a.valor()>=v);a.feito();const w=a.valor();a.etapa('B',2);assert.ok(a.valor()>=w&&w>.6,String(w));a.feito(2);assert.equal(a.valor(),1)});
test('Selecionar montagens salva o que a miniatura mostra, e o backup leva o que já foi lido das fotos',()=>{
  assert.match(html,/const ly = a\.mini \? a\.outLy \|\| 'classico' : modoDe\(a\)/);assert.match(html,/r\.out = u; r\.outLy = ly; r\.mini = 1;/);
  const b=pedaco('async function buildBackup','// backup pronto na tela');for(const q of ['poseManual','focal35','digitalZoom','zoomMetaVersion','eyeOpening','_lum','_nit'])assert.ok(b.includes(q+': s.'+q),q);
});
test('Sem montagem nova, abre pela Frontal 1×, seja qual for a ordem em que foram feitas',()=>{
  const f=new Function('PhotoDates','ORDEM_ANGULOS','baseAngle','ordemDaComparacao','combinacoes',pedaco('const primeiraDe =','const jaTem =')+';return primeiraDe'),o=r=>{const i=['1×','1× → 2×','2×'].indexOf(r);return i<0?9:i},L=['Perfil esquerdo · 1x','Frente · 2x','45° direita · 1x','Frente · 1x'].map(nome=>({nome,base:nome}));
  assert.equal(f(PhotoDates,['Frente','45° direita','45° esquerda','Perfil direito','Perfil esquerdo'],n=>PhotoDates.angleBase(n),o,()=>L)({}),'Frente · 1x');
});
test('O anel nunca pisca para se conferir: três leituras vazias antes de trocar, e a troca é uma imagem se desfazendo na outra',()=>{
  const e=ler('espera.js');assert.match(e,/vazias<3\)\{setTimeout\(confere,800\);return\}/);assert.match(e,/const velho=c;perto\(true\);setTimeout\(\(\)=>\{velho\.remove\(\)/);assert.match(e,/if\(fica&&c\)c\.after\(n\)/);assert.match(ler('mesa.css'),/\.anelTela canvas\{opacity:0;transition:opacity \.4s\}/);
});
// ---- nada pisca (conferido quadro a quadro na gravação da tela, no motor do Safari)
test('De fora, a página já aparece com a imagem, a comparação e o modo no lugar',()=>{
  const t=pedaco('  async abre(c, rec, modo) {','  marcaModo(ly) {').replace(/\s\/\/ .*$/gm,''),i=x=>{const k=t.indexOf(x);assert.ok(k>=0,x);return k};
  assert.ok(i('await Capa.prepara(')<i("show('edit')"),'abre a imagem antes de mostrar a tela');assert.ok(i("show('edit')")<i('Capa.poe(im)')&&i('Capa.poe(im)')<i('await quadroPintado()')&&i('await quadroPintado()')<i('await this.carrega('),'pinta antes do trabalho pesado');
  assert.ok(i("classList.add('ja')")<i("show('edit')"),'sem deslizar até o tamanho certo');assert.match(ler('mesa.css'),/#app\.ja,#app\.ja \*\{transition:none!important\}/);assert.match(t,/\? 3500 : 500\)/,'com imagem na tela a espera só entra se demorar de verdade');
});
test('Gerar: nada muda por baixo antes de a espera cobrir tudo, e o resultado entra por baixo dela',()=>{
  const g=pedaco('async function gera(','// ver o vídeo contínuo antes');assert.ok(g.indexOf('await T.coberta')<g.indexOf('fxSolta()')&&g.indexOf('await T.coberta')>0);assert.match(g,/await T\.fecha\(async \(\) => \{ await gVolta\(c, rec, ly0, video0\); if \(F\.length \|\| V\.length\) await mostraPronto\(/);
  const v=pedaco("$('fxVideo').onclick = async","$('vtog').onclick");assert.ok(v.indexOf('await entrega(')<v.indexOf('esp?.fecha()'));const m=pedaco('async function mostraPronto(','function bindCard(');assert.ok(m.indexOf('e.decode')<m.indexOf('overlay(null'),'as peças abrem antes de a tela aparecer');
});
test('A tela do anel é reaproveitada: o Safari só aceita quatro desenhos por linha',()=>{const e=ler('espera.js');assert.match(e,/livres\.length<2/);assert.match(e,/obra\.postMessage\(\{id,dorme:chave\}\)/);assert.match(e,/v\.m\.perdeu\(\)/,'desenho perdido não volta')});
test('Aviso curto não acompanha a troca de tela',()=>{const f=new Function('$','performance',pedaco('let statusEm = 0;','function setStatus(')+';return {avisoVelho,poe:t=>{statusEm=t}}');let on=true,t=0;const q=f(()=>({classList:{remove(){on=false}}}),{now:()=>t});q.poe(0);t=300;q.avisoVelho();assert.ok(on,'acabou de nascer: fica');t=900;q.avisoVelho();assert.ok(!on)});
// ---- álbum, seleção e menus
test('Na seleção a barra de baixo só existe quando há algo marcado, e um botão só marca tudo',()=>{
  assert.ok(!html.includes('id="exAll"')&&!html.includes('id="manageProjects"'));const t=pedaco('function exCounts()',"$('exClear').onclick");assert.match(t,/\$\('exBulk'\)\.hidden = auto \|\| !marcados/);assert.match(t,/\$\('exBar'\)\.hidden = \$\('exBulk'\)\.hidden && \$\('exGoRow'\)\.hidden/);
  for(const [a,b] of [['function itemMenu(','function rememberDraft('],['function comboMenu(','const porFonte =']]){const m=pedaco(a,b);assert.ok(m.indexOf("'Selecionar vários'")<m.indexOf("'Deletar'"),'apagar vem por último')}
});
test('Nenhum comentário engole código: o que vem depois de // é só texto',()=>{
  for(const f of ['index.html','espera.js','andamento.js','feixe.js','leitor.js','editor-actions.js','import-tools.js','sw.js'])ler(f).split('\n').forEach((l,n)=>{const m=/(?:^|[^:"'`\\])\/\/ (.*)$/.exec(l);if(m)assert.ok(!/;\s*(?:if \(|await |return\b|const |let |for \(|try \{)/.test(m[1])&&!/\bawait [a-zA-Z.$]+\(/.test(m[1]),f+':'+(n+1)+' '+m[1].slice(0,120))});
});
test('Refazer não apaga nada antes da hora: a antiga só sai quando a nova está pronta, e a que ele montou à mão fica',async()=>{
  const todas=['A1','D1','D2','A2','a1','d1'],antigas=()=>[{name:'F1'},{name:'F12',mao:1},{name:'F2'},{name:'P1'},{name:'Frente (2)',mao:1}];
  const n=await monta({prontas:todas,antigas:antigas()});assert.ok(!n.L.some(x=>/^monta/.test(x)),'sem refazer, o que existe não é tocado');
  const q=await monta({prontas:todas,antigas:antigas(),refaz:true});assert.deepEqual(q.L.filter(x=>/^monta/.test(x)),['monta F1','monta F2','monta P1']);assert.equal(q.c.angles.length,5,'quem troca é a montagem pronta, não o começo');
  const t=pedaco('async function montaUma(','// abre a montagem por baixo da espera');assert.ok(t.indexOf('semModo(a) !== p.nome')>t.indexOf('Mesa.poeMini(rec'),'troca depois das miniaturas');
  const feito={},amb={liga(){},Mesa:{novo:(c,nome,a,d,q)=>({name:nome,...q}),carrega:async()=>!feito.falha,rec:1,poeMini(){},reduz(){}},MODE_NAMES:{},MODOS_FOTO:['classico'],opts:{},animT:1,anelPronto(){},limpa(){},tf:{A:{},D:{}},pausa(){},semModo:a=>a.name,cloneValue:x=>x,saveComp(){}},f=new Function(...Object.keys(amb),t+';return montaUma')(...Object.values(amb));
  const c={angles:antigas()};await f(c,{nome:'F1',a:{},d:{}},()=>{},true);assert.deepEqual(c.angles.map(a=>a.name),['F12','F2','P1','Frente (2)','F1']);feito.falha=true;await f(c,{nome:'F2',a:{},d:{}},()=>{},true);assert.equal(c.angles.length,5,'se a nova falha, a antiga fica');
});
test('A limpeza de sobras tira só miniatura velha sem dono: a que acabou de nascer fica',async()=>{
  let regra=null;const id=(h,s)=>'angle'+(Date.now()-h*3600000).toString(36)+s,vivo=id(50,'aaaaa'),velho=id(50,'bbbbb'),novo=id(.1,'ccccc'),f=new Function('importing','DB','window','__plog',pedaco('async function sweepOrphans()','async function storageNote()')+';return sweepOrphans')(false,{all:async()=>[{comps:[{angles:[{id:vivo}]}]}],sweep:async t=>{regra=t;return 0}},{},()=>{});
  await f();assert.equal(regra('mini-'+vivo+'-espectral'),false);assert.equal(regra('mini-'+velho+'-espectral'),true);assert.equal(regra('mini-'+novo+'-galeria'),false);assert.equal(regra('mini-antiga1-foco'),true);assert.equal(regra('bgimg-abc'),false);
});
test('Foto nova do mesmo dia das que o projeto já usa vai sozinha para o mesmo lado; na dúvida, pergunta',()=>{
  const F=[{id:'a1',captureDay:'2026-10-02'},{id:'d1',captureDay:'2026-12-15'},{id:'x1',captureDay:'2026-11-01'},{id:'y1',captureDay:'2026-11-20'},{id:'y2',captureDay:'2026-11-20'}],c={A:['a1','y1'],D:['d1','y2'],U:['x1']},f=new Function('projectPhotos',pedaco('function ladoDoDia(','async function receivePool(')+';return ladoDoDia')(()=>F);
  assert.equal(f(c,{captureDay:'2026-10-02'}),'A');assert.equal(f(c,{captureDay:'2026-12-15'}),'D');assert.equal(f(c,{captureDay:'2026-11-20'}),'U','antes e depois no mesmo dia');assert.equal(f(c,{captureDay:'2026-11-01'}),'U');assert.equal(f(c,{captureDay:'2026-12-28'}),'U','dia novo');assert.equal(f(c,{}),'U','sem data');
});
test('O motor de recorte sai da memória quando não há foto para ler, nunca no meio de uma, e volta quando precisa',async()=>{
  const t=pedaco('function resetModel(','// cabelo, rosto, pele do corpo e roupa.')+pedaco('function loadModel() {','function runModel('),tempos=[];let mortos=0,nascidos=0;
  const c=vm.createContext({worker:null,session:false,sessionP:null,wwait:new Map(),wseq:0,working:false,queue:[],importing:false,Est:{},RES:1024,MODEL_SIZE:0,CHUNKS:0,setStatus(){},setTimeout:(f,ms)=>{tempos.push([f,ms]);return tempos.length},clearTimeout:n=>{if(n)tempos[n-1]=null},Worker:class{constructor(){nascidos++}postMessage(m){if(m.type==='load')Promise.resolve().then(()=>this.onmessage({data:{type:'ready'}}))}terminate(){mortos++}}});
  vm.runInContext(t,c);const roda=()=>{const q=tempos.filter(Boolean).pop();for(let i=0;i<tempos.length;i++)tempos[i]=null;q?.[0]()};
  await c.loadModel();assert.equal(nascidos,1);c.wwait.set(1,{res(){},rej(){}});c.worker.onmessage({data:{type:'out',id:1}});assert.equal(tempos.filter(Boolean)[0][1],6000);
  c.working=true;roda();assert.equal(mortos,0,'no meio de uma leitura fica');c.working=false;c.Est.trabalho={};roda();assert.equal(mortos,0);c.Est.trabalho=null;roda();assert.equal(mortos,1);assert.equal(c.sessionP,null);
  await c.loadModel();assert.equal(nascidos,2,'chegou foto: liga de novo');c.wwait.set(2,{res(){},rej(){assert.fail('não pode cortar quem espera')}});c.motorDescansa(0);assert.equal(mortos,1);c.wwait.delete(2);c.motorDescansa(0);assert.equal(mortos,2);
});
