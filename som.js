/* Som dos vídeos (Caio, 29/12/2026 09:40): curto, sutil, no compasso da imagem, com cara de espaço.
   São quatro peças, feitas com gravações de instrumentos em domínio público (som/CREDITOS.txt). Cada uma responde a um gesto do filme:
   sopro: a luz atravessa a tela, e o som atravessa junto · horizonte: o arco se acende e fecha · vidro: aparece um detalhe, num acorde ainda aberto · flor: o acorde se completa, e isso só acontece no Depois.
   O som é montado uma vez, a partir dos tempos que o próprio filme conta (roteiro(), em feixe.js), e é o mesmo na prévia e no arquivo */
(function(root){
'use strict';
const SR=48000,PECAS=['sopro','horizonte','vidro','flor'];
const CLR=(v,a,b)=>v<a?a:v>b?b:v,S=u=>{u=CLR(u,0,1);return u*u*(3-2*u)},su=(t,a,b)=>S((t-a)/((b-a)||1e-6));
// as curvas do arco são as mesmas da imagem (feixe.js)
const golpe=(t,a,b)=>{const x=Math.pow(CLR((t-a)/(b-a),0,1),.85),p=Math.pow(x,3.6),q=Math.pow(1-x,3.6);return p/(p+q)},bate=(t,a,b)=>1-Math.pow(1-Math.pow(CLR((t-a)/(b-a),0,1),4),2.3);
// PICO: onde está o ponto forte de cada peça, em segundos dentro dela. VOL: quanto dela entra
const PICO={sopro:.80,vidro:.24,flor:.22},VOL={sopro:.74,horizonte:.40,vidro:.50,flor:.86};
// na Evolução e nos vários focos, cada passo sobe um degrau do acorde (em semitons)
const DEGRAUS=[0,5,7,12,14,17];
/* r: o que o filme conta. Devolve o que tocar e quando, em segundos do vídeo */
function partitura(r){
  const T=r.T||{},E=[],ponto=(som,t,x={})=>E.push({som,t,...x}),chega=(t,x)=>ponto(r.ultima===false?'vidro':'flor',t,x),passa=(t,vol,pan)=>ponto('sopro',t,{vol,...(pan?{pan}:{})}),meio=(q,k=.44)=>q[0]+(q[1]-q[0])*k,sobe=i=>({semi:DEGRAUS[i%DEGRAUS.length],vol:.85});
  passa(r.luz.centro+.08,1,r.luz.pan);
  let arco=T.anel||[r.luz.centro-.1,r.luz.centro+1.7],chama=0,recua=null;
  if(r.evo){const M=T.mudas,n=M.length;M.slice(0,-1).forEach((m,i)=>ponto('vidro',meio(m,.5),sobe(i)));chega(meio(M[n-1],.5));chama=.5;
    if(T.volta){const [a,b]=arco=T.volta;passa(meio(T.volta,.5),.42,[[a,0],[a+(b-a)*.3,.5],[a+(b-a)*.7,-.5],[b,0]])}else passa(meio(arco),.36)}
  else if(r.foco){chama=.5;const L=T.trocas?T.trocas.filter(q=>q.para).map(q=>q.t):[T.muda],antes=L.filter(q=>q[0]<T.abre[0]),fim=L.find(q=>q[0]>=T.abre[0]);passa(meio(T.fecha,.7),.34);antes.forEach((q,i)=>ponto('vidro',meio(q,.6),antes.length>1?sobe(i):{}));passa(meio(T.abre),.40);chega(fim?meio(fim,.6):meio(T.abre)+.06)}
  else if(r.morph){passa(meio(T.muda,.5),.50);chega(meio(T.muda,.62))}
  else if(r.perto){passa(meio(r.perto,.5),.42);chega(r.perto[1]-.25)}
  else{const fecha=meio(arco,r.chega?.70:.44),abre=T.pulso!=null?T.pulso+.08:fecha+.16;passa(fecha,.44);if(r.olha){ponto('vidro',abre);chega(r.olha[0]+.14);recua=r.olha}else chega(abre)}
  return {dura:r.dura,eventos:E.sort((a,b)=>a.t-b.t),arco,bate:!!r.chega&&!r.perto,chama,entra:r.evo?T.entra||null:r.foco?T.fecha:null,recua,cauda:r.ultima===false?.8:0};
}
// quanto do arco se ouve no instante t, de 0 a 1. Ele cresce como a luz cresce no anel e, depois de fechado, se recolhe sozinho. Na Evolução e no Foco ele já fica aceso, baixinho, para as notas não soarem soltas no silêncio
function forca(p,t){const [a,b]=p.arco,c=a+(b-a)*(p.bate?.9:.72),sobe=(p.bate?bate:golpe)(t,a,b),g=p.entra?p.chama*su(t,p.entra[0],p.entra[1]):0;return Math.max(sobe*(t<c?1:.26+.74*Math.exp(-(t-c)/.85)),g*(1-sobe))}
// enquanto o Antes escurece, o som também recolhe
const recolhe=(p,t)=>p.recua?su(t,p.recua[0],p.recua[1])*(1-su(t,p.recua[2],p.recua[3]+.3)):0;
const some=(p,t)=>{const f=p.dura+p.cauda;return 1-su(t,f-(p.cauda?1.1:Math.min(1.6,p.dura*.3)),f-.05)};
function curva(f,ate,passo=1/60){const n=Math.max(2,Math.ceil(ate/passo)+1);return Float32Array.from({length:n},(_,i)=>f(ate*i/(n-1)))}
/* liga tudo num contexto de áudio, a partir do instante zero dele */
function liga(ctx,saida,pecas,p){
  const fim=p.dura+p.cauda,mestre=ctx.createGain();mestre.gain.setValueCurveAtTime(curva(t=>some(p,t),fim),0,fim);mestre.connect(saida);
  const fonte=(nome,em)=>{const s=ctx.createBufferSource();s.buffer=pecas[nome];s.connect(em);return s};
  const g=ctx.createGain(),q=ctx.createBiquadFilter();q.type='lowpass';q.Q.value=1.2;q.frequency.setValueCurveAtTime(curva(t=>240*Math.pow(2,4.4*Math.min(1,forca(p,t))-1.9*recolhe(p,t)),fim),0,fim);
  g.gain.setValueCurveAtTime(curva(t=>VOL.horizonte*Math.pow(forca(p,t),1.3)*(1-.42*recolhe(p,t)),fim),0,fim);q.connect(g);g.connect(mestre);const h=fonte('horizonte',q);h.loop=true;h.start(0);
  for(const e of p.eventos){
    const v=Math.pow(2,(e.semi||0)/12),ini=e.t-PICO[e.som]/v,de=Math.max(0,ini),alto=VOL[e.som]*(e.vol??1),n=ctx.createGain();let ultimo=n;
    if(ini>=0)n.gain.value=alto;else{const sobe=CLR(e.t*.5,.04,.22);n.gain.setValueCurveAtTime(curva(t=>alto*S(t/sobe),sobe),0,sobe)}   // o vídeo já começa com a luz no rosto: a peça entra andando, sem estalo
    if(e.pan){const L=e.pan,b=ctx.createStereoPanner(),em=t=>{if(t<=L[0][0])return L[0][1];for(let i=1;i<L.length;i++)if(t<=L[i][0])return L[i-1][1]+(L[i][1]-L[i-1][1])*(t-L[i-1][0])/((L[i][0]-L[i-1][0])||1e-6);return L[L.length-1][1]};b.pan.setValueCurveAtTime(curva(em,fim),0,fim);n.connect(b);ultimo=b}
    ultimo.connect(mestre);const s=fonte(e.som,n);s.playbackRate.value=v;s.start(de,Math.max(0,-ini)*v)}
}

/* ---------- no aparelho ---------- */
let pecas=null,pedido=null,ctx=null,tocando=null,sono=0;const prontos=new Map();
const Off=()=>root.OfflineAudioContext||root.webkitOfflineAudioContext;
// lê as quatro peças uma vez só
function prepara(){return pecas?Promise.resolve(pecas):pedido||(pedido=(async()=>{const c=new (Off())(2,SR,SR),o={};await Promise.all(PECAS.map(async n=>{const r=await fetch('som/'+n+'.flac');if(!r.ok)throw new Error('som '+n+' '+r.status);o[n]=await c.decodeAudioData(await r.arrayBuffer())}));return pecas=o})().catch(e=>{pedido=null;throw e}))}
async function monta(r){
  const k=JSON.stringify(r);if(prontos.has(k))return prontos.get(k);const P=await prepara(),p=partitura(r),c=new (Off())(2,Math.ceil((p.dura+p.cauda)*SR),SR);liga(c,c.destination,P,p);const b=await c.startRendering();prontos.set(k,b);if(prontos.size>3)prontos.delete(prontos.keys().next().value);return b}
// O iPhone só deixa tocar depois de um toque na tela: isto é chamado em todo toque enquanto o som está ligado. Com o som ligado ele toca mesmo com o aparelho no silencioso, como no app Fotos
function acorda(){clearTimeout(sono);try{if(root.navigator?.audioSession)navigator.audioSession.type='playback'}catch(_){}try{const A=root.AudioContext||root.webkitAudioContext;ctx=ctx||new A({sampleRate:SR,latencyHint:'playback'});if(ctx.state!=='running')ctx.resume().catch(()=>{})}catch(e){console.warn('som',e)}}
function para(){const q=tocando;tocando=null;if(!q||!ctx)return;try{const t=ctx.currentTime;q.g.gain.cancelScheduledValues(t);q.g.gain.setTargetAtTime(0,t,.025);q.s.stop(t+.16)}catch(_){}}
// junto: no vídeo contínuo, o fim da animação anterior ainda se ouve
function toca(b,desde=0,junto=false){
  if(!junto)para();if(!b||!ctx)return false;const s=ctx.createBufferSource(),g=ctx.createGain(),q={s,g};s.buffer=b;s.connect(g);g.connect(ctx.destination);s.onended=()=>{if(tocando===q)tocando=null;g.disconnect()};tocando=q;
  const vai=t=>{t+=Math.min(.12,ctx.outputLatency||ctx.baseLatency||0);if(t<b.duration)s.start(0,Math.max(0,t));else if(tocando===q)tocando=null};   // o som sai do alto-falante um pouco depois de pedido: começa adiantado o mesmo tanto
  if(ctx.state==='running')vai(desde);else{const t0=performance.now();ctx.resume().then(()=>{if(tocando===q)vai(desde+(performance.now()-t0)/1e3)}).catch(()=>{if(tocando===q)tocando=null})}
  return true}
function dorme(){para();clearTimeout(sono);if(ctx)sono=setTimeout(()=>{if(!tocando&&ctx.state==='running')ctx.suspend().catch(()=>{})},300);try{if(root.navigator?.audioSession)navigator.audioSession.type='auto'}catch(_){}}

/* ---------- dentro do arquivo ---------- */
const ASC=new Uint8Array([0x11,0x90]);   // AAC-LC, 48 kHz, dois lados
let cfg;async function codec(){   // AAC é o que o iPhone e o Instagram leem. Opus só onde não há AAC
  if(cfg!==undefined)return cfg;cfg=null;if(typeof AudioEncoder==='undefined'||typeof AudioData==='undefined'||!Off())return cfg;
  for(const [codec,mux] of [['mp4a.40.2','aac'],['opus','opus']]){const c={codec,sampleRate:SR,numberOfChannels:2,bitrate:192000,...(mux==='aac'?{aac:{format:'aac'}}:{})};try{if((await AudioEncoder.isConfigSupported(c)).supported){cfg={mux,c};break}}catch(_){}}
  return cfg}
const trilha=c=>({codec:c.mux,numberOfChannels:2,sampleRate:SR});
/* codifica o som e entrega os pacotes na ordem do vídeo, para as duas faixas ficarem lado a lado no arquivo */
class Faixa{
  constructor(c){this.c=c;this.L=[];this.todos=[];this.n=0;this.erro=null;
    this.e=new AudioEncoder({error:e=>{this.erro=e},output:(q,m)=>{let d=new Uint8Array(q.byteLength);q.copyTo(d);let meta=m;
      // O Safari pode entregar o AAC com um cabeçalho em cada pacote e sem dizer como ler: no MP4 o pacote vai cru e com a descrição. Sem isso o vídeo sai mudo (Media Studio, 03/12/2026)
      if(c.mux==='aac'){const adts=d.length>9&&d[0]===0xFF&&(d[1]&0xF6)===0xF0;if(adts)d=d.subarray(d[1]&1?7:9);if(!m?.decoderConfig?.description||adts)meta={...(m||{}),decoderConfig:{codec:'mp4a.40.2',sampleRate:SR,numberOfChannels:2,...(m?.decoderConfig||{}),description:ASC}}}
      const p={d,t:Math.max(0,q.timestamp),dur:q.duration??Math.round(1024e6/SR),meta};this.L.push(p);this.todos.push(p)}});this.e.configure(c.c)}
  // E e D: os dois lados do trecho seguinte
  poe(E,D){for(let i=0;i<E.length;i+=4800){const n=Math.min(4800,E.length-i),d=new Float32Array(n*2);d.set(E.subarray(i,i+n),0);d.set(D.subarray(i,i+n),n);const a=new AudioData({format:'f32-planar',sampleRate:SR,numberOfFrames:n,numberOfChannels:2,timestamp:Math.round(this.n*1e6/SR),data:d});this.e.encode(a);a.close();this.n+=n}}
  ate(mux,t){while(this.L.length&&this.L[0].t<=t){const q=this.L.shift();mux.addAudioChunkRaw(q.d,'key',q.t,q.dur,q.meta)}}
  // a mesma faixa num arquivo só de som, pequeno
  sozinha(Muxer,Alvo){const m=new Muxer({target:new Alvo(),audio:trilha(this.c),fastStart:'in-memory',firstTimestampBehavior:'offset'});for(const q of this.todos)m.addAudioChunkRaw(q.d,'key',q.t,q.dur,q.meta);m.finalize();return new Blob([m.target.buffer],{type:'audio/mp4'})}
  async fecha(){await this.e.flush();if(this.erro)throw this.erro}
  larga(){try{this.e.close()}catch(_){}}
}
// abre o arquivo pronto e ouve: o vídeo com som só é entregue se o som estiver mesmo lá dentro
async function confere(blob,dura){const c=new (Off())(1,SR,SR),b=await c.decodeAudioData(await blob.arrayBuffer());let pico=0;for(let k=0;k<b.numberOfChannels;k++){const d=b.getChannelData(k);for(let i=0;i<d.length;i+=7){const v=Math.abs(d[i]);if(v>pico)pico=v}}return {dura:b.duration,pico,ok:pico>.004&&Math.abs(b.duration-dura)<.35}}
const api={SR,PECAS,PICO,VOL,DEGRAUS,golpe,bate,partitura,forca,recolhe,some,liga,prepara,monta,acorda,toca,para,dorme,codec,trilha,Faixa,confere,get tocando(){return !!tocando},get ctx(){return ctx}};
if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.PrismaSom=api;
})(typeof self!=='undefined'?self:globalThis);
