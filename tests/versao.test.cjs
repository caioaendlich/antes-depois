// A versão nova entra inteira, sem interromper, e o app abre da cópia do aparelho (29/12/2026)
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('fs'),path=require('path'),vm=require('vm'),{createHash,webcrypto}=require('crypto');
const R=path.join(__dirname,'..'),ler=n=>fs.readFileSync(path.join(R,n),'utf8'),sw=ler('sw.js'),html=ler('index.html');
const F=JSON.parse(/const F=(\[[^\]]*\]);/.exec(sw)[1]),S=JSON.parse(/const S=(\{[^}]*\});/.exec(sw)[1]),V=+/ad-app-v(\d+)/.exec(sw)[1],assina=n=>createHash('sha256').update(fs.readFileSync(path.join(R,n==='./'?'index.html':n))).digest('hex').slice(0,16);
test('Cada arquivo do app está assinado em sw.js (se falhar: node tests/assina.mjs)',()=>{assert.deepEqual(Object.keys(S),F);for(const u of F)assert.equal(S[u],assina(u),u+' mudou depois da assinatura')});
test('A versão na tela é a mesma da cópia do aparelho',()=>assert.equal(+/const VERSAO = (\d+);/.exec(html)[1],V));
test('Tudo o que a página carrega está na cópia do aparelho',()=>{const usa=[...html.matchAll(/<script src="([^"]+)"|<link rel="(?:stylesheet|manifest)" href="([^"]+)"|new Worker\('([^']+)'\)|import\('\.\/([^']+)'\)/g)].map(m=>m[1]||m[2]||m[3]||m[4]).filter(u=>!/^https/.test(u));for(const u of [...usa,'leitor.js','import-metadata-worker.js'])assert.ok(F.includes(u),u)});

// um aparelho de mentira: guarda, rede e a linha de trabalho que serve o app
function aparelho({versoes=[],ativa=false,rede={},base='https://x.io/antes-depois/'}={}){
  const L=new Map(versoes.map(v=>[v,new Map()])),ouve={},feito={pulou:0,tomou:0,pedidos:[]},abs=u=>new URL(typeof u==='string'?u:u.url,base).href,chave=u=>{const q=new URL(abs(u));q.search='';return q.href};
  const caches={open:async n=>{if(!L.has(n))L.set(n,new Map());const m=L.get(n);return{match:async q=>m.get(chave(q))?.clone(),put:async(q,r)=>{m.set(chave(q),r)},add:async q=>{m.set(chave(q),await fetch(q))}}},keys:async()=>[...L.keys()],delete:async n=>L.delete(n)};
  const fetch=async q=>{const u=abs(q),n=u.slice(base.length)||'./';feito.pedidos.push(n);if(rede.fora)throw new TypeError('sem rede');const b=rede[n]??(n==='./'?rede['index.html']:undefined);if(b===undefined&&!F.includes(n))return new Response('modelo');return new Response(b??fs.readFileSync(path.join(R,n==='./'?'index.html':n)))};
  class Req{constructor(u){this.url=abs(u)}}
  const self={location:base+'sw.js',registration:{active:ativa?{}:null},addEventListener:(n,f)=>{ouve[n]=f},skipWaiting:async()=>{feito.pulou++},clients:{claim:async()=>{feito.tomou++}},crypto:webcrypto};
  vm.runInNewContext(sw,{self,caches,fetch,Request:Req,URL,crypto:webcrypto,Uint8Array,Promise,Error});
  const roda=async(n,x={})=>{let p=null;ouve[n]({waitUntil:q=>{p=q},...x});await p},pede=async(u,mode='no-cors')=>{let p='passou';ouve.fetch({request:{method:'GET',url:abs(u),mode},respondWith:q=>{p=q}});return p==='passou'?p:(await p).text()};
  return{L,feito,roda,pede,C:'ad-app-v'+V}}
test('Instala inteira ou não instala: um arquivo de outra versão para tudo e o aparelho segue com a que tem',async()=>{
  const a=aparelho({versoes:['ad-app-v'+(V-1)],ativa:true,rede:{'feixe.js':'// de ontem'}});await assert.rejects(a.roda('install'),/outra versão: feixe\.js/);assert.equal(a.L.get(a.C)?.size||0,0);assert.equal(a.feito.pulou,0);assert.ok(a.L.has('ad-app-v'+(V-1)));
  const b=aparelho();await b.roda('install');assert.equal(b.L.get(b.C).size,F.length);assert.equal(b.feito.pulou,1,'aparelho novo: assume na hora');
});
test('Página até a 168 não sabe pedir: assume na hora. Da 169 em diante, só quando a página pede',async()=>{
  const velha=aparelho({versoes:['ad-app-v168'],ativa:true});await velha.roda('install');assert.equal(velha.feito.pulou,1);
  const nova=aparelho({versoes:['ad-app-v169x','ad-app-v900'],ativa:true});await nova.roda('install');assert.equal(nova.feito.pulou,0);await nova.roda('message',{data:'outra'});assert.equal(nova.feito.pulou,0);await nova.roda('message',{data:'troca'});assert.equal(nova.feito.pulou,1);
  await nova.roda('activate');assert.deepEqual([...nova.L.keys()].filter(k=>/^ad-/.test(k)),[nova.C]);assert.equal(nova.feito.tomou,1);
});
test('Abre da cópia do aparelho, com ou sem rede; termos, teleprompter e outras páginas passam direto',async()=>{
  const a=aparelho({rede:{}});await a.roda('install');const n=a.feito.pedidos.length;assert.equal(await a.pede('./','navigate'),html);assert.equal(await a.pede('index.html?studio=disco','navigate'),html);assert.equal(await a.pede('feixe.js?v=3'),ler('feixe.js'));assert.equal(a.feito.pedidos.length,n,'nada foi à rede');
  assert.equal(await a.pede('tp/index.html','navigate'),'passou');assert.equal(await a.pede('termos/x.html','navigate'),'passou');assert.equal(await a.pede('EDITOR_OCT2026.md','navigate'),'passou');
});

// ---- o lado da página
const registro=(()=>{const i=html.indexOf("if ('serviceWorker' in navigator) {");return html.slice(i,html.indexOf('</script>',i))})();
async function pagina({controlada=true,livre=()=>true,espera=null}={}){
  const ouve={},reg={},pedidos=[],q={recargas:0,tempos:[]},r={active:{},waiting:espera&&{postMessage:m=>pedidos.push(m)},installing:null,addEventListener:(n,f)=>{reg[n]=f},update:async()=>{}},ctx={navigator:{onLine:true,serviceWorker:{controller:controlada?{}:null,addEventListener:(n,f)=>{ouve[n]=f},register:async()=>r}},window:{addEventListener(){},__naEntrada:livre},document:{hidden:false,addEventListener(){}},location:{reload(){q.recargas++}},setTimeout:f=>{q.tempos.push(f)}};
  vm.runInNewContext(registro,ctx);await new Promise(f=>setTimeout(f,5));return{ouve,reg,r,pedidos,q,ctx}}
test('A troca só é pedida com a tela inicial parada, e a página recarrega uma vez só',async()=>{
  let livre=false;const p=await pagina({livre:()=>livre,espera:true});assert.deepEqual(p.pedidos,[],'no meio de uma montagem ninguém troca');livre=true;p.ctx.window.__trocaVersao();assert.deepEqual(p.pedidos,['troca']);
  livre=false;p.ouve.controllerchange();assert.equal(p.q.recargas,0);livre=true;p.q.tempos.pop()();assert.equal(p.q.recargas,1);p.ouve.controllerchange();assert.equal(p.q.recargas,1);
  const n=await pagina({controlada:false,espera:true});assert.deepEqual(n.pedidos,[]);n.ouve.controllerchange();assert.equal(n.q.recargas,0,'primeira visita não recarrega');
});
test('Tela inicial parada: sem álbum, aviso, espera, busca ou nome sendo escrito',()=>{const t=html.slice(html.indexOf('window.__naEntrada ='),html.indexOf('let pSortMem = null;'));for(const x of ["screen === 'home'",'!explorer','!importing','!Est.trabalho',"$('out').hidden","$('newForm').hidden","!$('pSearch').value","dialog[open]",'INPUT|TEXTAREA'])assert.ok(t.includes(x),x);assert.match(html,/if \(s === 'home'\) setTimeout\(\(\) => window\.__trocaVersao\?\.\(\), 600\)/)});

// ---- a primeira abertura depois de atualizar
const guarda=(()=>{const i=html.indexOf('// Primeira abertura depois de atualizar');return html.slice(i,html.indexOf('</script>',i))})();
function abre({velhos=false,online=true,vez=null}={}){
  const el=()=>({style:{},append(...x){this.f=x},hidden:false}),corpo=[],q={recargas:0,saiu:[],tempos:[]},guardado={'prisma.troca':vez},novo={comparisonLabel(){}},w=velhos?{PhotoDates:{},PairMatch:{},PrismaFeixe:{Filme:{}},PrismaEspera:{}}:{PhotoDates:novo,PairMatch:{melhores(){}},PrismaFeixe:{Filme:{le(){}}},PrismaAndamento:{},PrismaEspera:{}};
  vm.runInNewContext(guarda,{window:w,document:{createElement:el,body:{appendChild:x=>corpo.push(x)}},sessionStorage:{getItem:k=>guardado[k],setItem:(k,v)=>{guardado[k]=v},removeItem:k=>{delete guardado[k]}},navigator:{onLine:online,serviceWorker:{getRegistrations:async()=>['https://x.io/antes-depois/','https://x.io/photo-studio/'].map(scope=>({scope,unregister:async()=>{q.saiu.push(scope)}}))}},location:{href:'https://x.io/antes-depois/index.html',reload(){q.recargas++}},addEventListener(){},setTimeout:(f,ms)=>q.tempos.push([f,ms]),Promise});
  return{w,corpo,q,guardado,diz:()=>corpo[0]?.f[1].textContent,botao:()=>corpo[0]?.f[2].hidden===false}}
test('Arquivos de duas versões juntos: nada começa, a tela diz que está atualizando, e há saída se a troca não vier',async()=>{
  const n=abre();assert.equal(n.w.__mistura,undefined);assert.equal(n.corpo.length,0);assert.match(html,/const W = 1080, H = 1920; if \(window\.__mistura\) return;/);
  const v=abre({velhos:true});assert.equal(v.w.__mistura,true);assert.match(v.diz(),/^Atualizando/);assert.equal(v.botao(),false);assert.equal(v.q.tempos[0][1],20000);v.q.tempos[0][0]();await new Promise(r=>setTimeout(r,5));assert.deepEqual(v.q.saiu,['https://x.io/antes-depois/'],'só a cópia do Prisma, nunca a do Media Studio');assert.equal(v.q.recargas,1);
  const b=abre({velhos:true,vez:1});b.q.tempos[0][0]();await new Promise(r=>setTimeout(r,5));assert.equal(b.q.recargas,0,'não fica em círculo');assert.ok(b.botao());assert.match(b.diz(),/continuam guardadas/);
  const s=abre({velhos:true,online:false});assert.match(s.diz(),/Conecte à internet/);assert.equal(s.q.tempos.length,0);
});
test('Instalação que falhou some; na consulta seguinte o Prisma pede de novo',async()=>{
  let n=0;const morta={active:null,waiting:null,installing:null,addEventListener(){},update(){throw new Error('não era para consultar')}},ouve={},ctx={navigator:{onLine:true,serviceWorker:{controller:null,addEventListener(){},register:async()=>{n++;return morta}}},window:{addEventListener(){}},document:{hidden:false,addEventListener:(k,f)=>{ouve[k]=f}},location:{},setTimeout(){}};
  vm.runInNewContext(registro,ctx);await new Promise(f=>setTimeout(f,5));await ouve.visibilitychange();assert.equal(n,2);
});
test('A letra do app e das montagens vem no próprio app, e vai na cópia do aparelho',()=>{for(const w of [300,400,500,600,700]){assert.ok(html.includes(`font-weight:${w};font-display:block;src:url(fonte/figtree-${w}.woff2)`));assert.ok(F.includes(`fonte/figtree-${w}.woff2`));assert.equal(fs.readFileSync(path.join(R,`fonte/figtree-${w}.woff2`)).subarray(0,4).toString(),'wOF2')}assert.doesNotMatch(html,/googleapis\.com\/css2\?family=Figtree/);assert.match(ler('fonte/OFL.txt'),/SIL OPEN FONT LICENSE/i)});
