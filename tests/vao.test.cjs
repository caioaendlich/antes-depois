const test=require('node:test'),assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs');
const ler=n=>fs.readFileSync(require.resolve('../'+n),'utf8'),html=ler('index.html'),sw=ler('sw.js');

test('Visual novo carrega depois da base e fica disponível sem rede',()=>{
  assert.ok(html.indexOf('href="vao.css"')>html.indexOf('href="prata.css"'));
  assert.ok(html.indexOf('src="anel.js"')>html.indexOf('id="fxModo"'));
  for(const f of ['vao.css','anel.js','espera.js'])assert.match(sw,new RegExp('const F=\\[[^\\]]*"'+f.replace('.','\\.')+'"'));
});

const trecho=html.slice(html.indexOf('function fxEspera('),html.indexOf("$('fxVideo').onclick"));
const roda=async({espera,erro,lote})=>{
  const no={disabled:false,textContent:'Frente · Morph · 1 de 1'},Fx={f:{dura:4,out:{},quadro(){},roteiro(){}},lote:!!lote,espera:null};
  const ctx={Fx,window:{PrismaEspera:espera},console:{warn(){}},$:()=>no,cancelAnimationFrame(){},fxPausa(){},somMonta:()=>null,fxBotoes(){},fxProgresso(){},fxAviso(){},fxMostra(){},nomeVideo:()=>'Morph',keepAwake:async()=>{},working:0,queue:[],importing:false,recordingAnim:false,
    animQuadroAQuadro:async(d,a)=>{for(const t of [0,1,2,3])a.desenha(t);if(erro)throw new Error('codificador');return{ok:1}}};
  vm.createContext(ctx);vm.runInContext(trecho,ctx);let r,e;try{r=await ctx.fxGravar()}catch(x){e=x}return{r,e,Fx};
};
const falsa=()=>{const l={v:[],fechou:0};return{l,nova:()=>({valor:x=>l.v.push(x),zera(){},texto:t=>l.t=t,fecha:()=>l.fechou++})}};

test('A porcentagem vem do vídeo de verdade e a espera sempre fecha',async()=>{
  let q=falsa(),k=await roda({espera:q});assert.equal(k.r.ok,1);assert.deepEqual(q.l.v,[0,.25,.5,.75]);assert.equal(q.l.fechou,1);
  q=falsa();k=await roda({espera:q,erro:true});assert.match(k.e.message,/codificador/);assert.equal(q.l.fechou,1);assert.equal(k.Fx.gravando,false);
});
test('Se a espera falhar ou faltar, o vídeo é gravado do mesmo jeito',async()=>{
  assert.equal((await roda({espera:{nova(){throw new Error('sem luz')}}})).r.ok,1);
  assert.equal((await roda({espera:undefined})).r.ok,1);
});

test('Sem WebGL o botão de vídeo conserva a superfície clara e não há tentativas por quadro',()=>{
  let tentativas=0;
  const c={window:{},document:{addEventListener(){},createElement:()=>({getContext(){tentativas++;return null}}),
    querySelector(){assert.fail('controle sem GPU deve permanecer em CSS')} }};
  vm.runInNewContext(ler('anel.js'),c);
  assert.equal(tentativas,1);
  assert.match(ler('vao.css'),/\.btn\.primary\.comAnel\{border:0;background:var\(--perola\)/);
});
