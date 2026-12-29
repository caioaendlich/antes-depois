// Espera do Prisma: o campo da gravação de Caio. O anel nasce fino, engorda até saturar, desmancha em névoa e volta fino.
// Cada canal de cor tem a própria fase: de um lado da borda o claro, do outro o oposto.
// Desde 29/12/2026 é a única espera do app (montar, gerar, importar, abrir) e roda fora da linha principal: o anel não engasga enquanto as fotos são recortadas.
(()=>{
function motor(c){const FS=`#version 300 es
precision highp float;out vec4 o;uniform vec2 R;uniform float dpr;uniform vec4 a[5];uniform float f[5];// a: meia medida, largura, maciez, força; f: fase
float sd(vec2 p,float b){vec2 q=abs(p)/b;float N=3.4;return (pow(pow(q.x,N)+pow(q.y,N),1./N)-1.)*b;}
void main(){vec2 p=vec2(gl_FragCoord.x-.5*R.x*dpr,.5*R.y*dpr-gl_FragCoord.y)/dpr;float r=length(p*vec2(1.,.8));
 vec3 c=vec3(mix(.33,.082,smoothstep(40.,max(R.x,R.y)*.60,r)))*vec3(.985,1.,1.03),s=vec3(0.);
 for(int i=0;i<5;i++){if(a[i].w<=0.)continue;float d=sd(p,a[i].x),w=a[i].y,m=abs(d),x=f[i]+p.y/a[i].x*1.15+p.x/a[i].x*.30;
  float k=d/(abs(d)+a[i].z)*w/(m+w)*(.35+.65*exp(-m/(w*4.5+9.)));
  s+=a[i].w*k*vec3(cos(x),cos(x+.72),cos(x+1.95));}
 float livre=smoothstep(30.,58.,sd(p,46.)+46.);c+=s*mix(.10,1.,livre);
 float h=fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5453);o=vec4(clamp(c+(h-.5)/255.,0.,1.),1.);}`;
 const pulso=(t,p,k)=>Math.pow(.5+.5*Math.sin(6.28318*t/p),k);
 // largura, maciez e força no instante t: engorda, satura, desmancha, afina
 const vida=t=>{const g=pulso(t,4.6,2.6),n=pulso(t-1.05,4.6,5);return[1.1+10*g+7*n,.35+11*n,1.4+.75*g-1.1*n]};
 const cena=(T,W,H)=>{const A=[[80+7*Math.sin(T*1.36-.6),...vida(T),T*.85]],L=Math.max(W,H)*.62;for(let i=0;i<3;i++){const u=(T/7.4+i/3)%1,m=74+Math.pow(u,1.7)*L,v=vida(T-1.1-i*1.5),e=Math.min(1,u*5)*Math.pow(1-u,.8);A.push([m,v[0]*(.35+.45*u),v[1]*.6,v[2]*.55*e,T*.85-1.7-u*4])}return A};
 const g=c.getContext('webgl2',{alpha:false,antialias:false,powerPreference:'low-power'});if(!g)return null;const U={},P=g.createProgram();
 for(const [t,q] of [[g.VERTEX_SHADER,'#version 300 es\nin vec2 p;void main(){gl_Position=vec4(p,0.,1.);}'],[g.FRAGMENT_SHADER,FS]]){const k=g.createShader(t);g.shaderSource(k,q);g.compileShader(k);if(!g.getShaderParameter(k,g.COMPILE_STATUS))console.warn(g.getShaderInfoLog(k));g.attachShader(P,k)}
 g.linkProgram(P);g.useProgram(P);g.bindBuffer(g.ARRAY_BUFFER,g.createBuffer());g.bufferData(g.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),g.STATIC_DRAW);const a=g.getAttribLocation(P,'p');g.enableVertexAttribArray(a);g.vertexAttribPointer(a,2,g.FLOAT,false,0,0);for(const n of ['R','dpr','a[0]','f[0]'])U[n]=g.getUniformLocation(P,n);
 return{desenha(T,W,H,D){if(g.isContextLost()||!W||!H)return;const w=Math.round(W*D),h=Math.round(H*D);if(c.width!==w||c.height!==h){c.width=w;c.height=h}g.viewport(0,0,w,h);const A=cena(T,W,H),a=[],f=[];for(const q of A){a.push(q[0],q[1],q[2],q[3]);f.push(q[4])}while(f.length<5){a.push(1,1,1,0);f.push(0)}g.uniform2f(U.R,W,H);g.uniform1f(U.dpr,D);g.uniform4fv(U['a[0]'],a);g.uniform1fv(U['f[0]'],f);g.drawArrays(g.TRIANGLES,0,3)},
  perdeu:()=>g.isContextLost(),solta(){const k=g.getExtension('WEBGL_lose_context');k&&k.loseContext()}}}
// o mesmo desenho, numa linha de trabalho à parte. A tela de uma espera que acabou descansa e serve para a próxima: o Safari só aceita quatro desenhos por linha
function ajudante(){const V=new Map(),sono=new Map(),prox=f=>self.requestAnimationFrame?self.requestAnimationFrame(f):setTimeout(()=>f(performance.now()),16);let roda=false,ult=0,passo=33;
 const anda=()=>{const t=performance.now();if(t-ult>=passo-2){const f=t-ult;if(ult&&f>130)passo=Math.min(110,passo+12);else if(f<60&&passo>33)passo-=1;ult=t;for(const v of V.values())if(!v.calmo)v.m.desenha(t/1000,v.W,v.H,v.D)}if(V.size)prox(anda);else{roda=false;ult=0}},
 liga=(id,v)=>{V.set(id,v);v.m.desenha(v.calmo?.35:performance.now()/1000,v.W,v.H,v.D);self.postMessage({id,ok:1});if(!roda){roda=true;prox(anda)}};
 self.onmessage=e=>{const d=e.data;if(d.c){let m=null;try{m=motor(d.c)}catch(_){}if(!m){self.postMessage({id:d.id,nao:1});return}liga(d.id,{m,W:d.W,H:d.H,D:d.D,calmo:d.calmo})}
  else if(d.de){const v=sono.get(d.de);sono.delete(d.de);if(!v||v.m.perdeu()){v?.m.solta();self.postMessage({id:d.id,nao:1,velha:1});return}liga(d.id,Object.assign(v,{W:d.W,H:d.H,D:d.D,calmo:d.calmo}))}
  else if(d.dorme){const v=V.get(d.id);V.delete(d.id);if(v)sono.set(d.dorme,v)}
  else if(d.fim){const v=V.get(d.id);V.delete(d.id);if(v)v.m.solta()}else if(d.W){const v=V.get(d.id);if(v){v.W=d.W;v.H=d.H;v.D=d.D;if(v.calmo)v.m.desenha(.35,v.W,v.H,v.D)}}}}
let obra=null,seq=0;const quem=new Map(),livres=[];
const equipe=()=>{if(obra!==null)return obra;try{if(!('transferControlToOffscreen' in HTMLCanvasElement.prototype)||!window.Worker)return obra=false;const prova=new OffscreenCanvas(2,2).getContext('webgl2');if(!prova)return obra=false;prova.getExtension('WEBGL_lose_context')?.loseContext();
  const u=URL.createObjectURL(new Blob(['"use strict";'+motor+';('+ajudante+')();'],{type:'text/javascript'}));obra=new Worker(u);obra.onmessage=e=>quem.get(e.data.id)?.(e.data);obra.onerror=()=>{obra=false;livres.length=0;for(const f of quem.values())f({nao:1})}}catch(_){obra=false}return obra};
/* rotulo: a etapa. em: o elemento que a espera cobre (sem ele, a tela inteira).
   devolve texto (etapa), nota (detalhe da etapa), valor (0 a 1), zera, parar (botão) e fecha, que some devagar e avisa quando acabou */
const nova=(rotulo,{em=null}={})=>{const d=document.createElement('div');d.className='anelTela'+(em?' local':'');d.setAttribute('role','status');d.setAttribute('aria-live','off');const p=document.createElement('p'),t=document.createElement('div'),s=document.createElement('small'),n=document.createElement('span'),x=document.createElement('button');x.type='button';x.textContent='Parar';x.hidden=true;s.textContent=rotulo||'';t.className='anelTexto';t.append(s,n);d.append(p,t,x);(em||document.body).append(d);
 const calmo=matchMedia('(prefers-reduced-motion:reduce)').matches,D=Math.min(devicePixelRatio||1,1.5),id=++seq;let c=null,m=null,longe=false,vivo=true,ult=0,alvo=0,v=0,passo=33,vazias=0,chave=0;
 const tela=fica=>{const n=document.createElement('canvas');if(fica&&c)c.after(n);else{c?.remove();d.prepend(n)}return c=n},mede=()=>{const W=d.clientWidth||innerWidth,H=d.clientHeight||innerHeight,k=em?Math.min(1,Math.min(W,H)/270):1;return[W/k,H/k,D*k]},// Se o aparelho não mostrar o desenho feito na outra linha, o anel passa para esta. Só depois de três leituras vazias, e com uma imagem se desfazendo na outra: nunca pisca
 confere=()=>{if(!vivo||!longe)return;if(!document.hidden){let tem=true;try{const k=document.createElement('canvas');k.width=40;k.height=80;const q=k.getContext('2d',{willReadFrequently:true});q.drawImage(c,0,0,40,80);tem=q.getImageData(0,0,40,80).data.some(v=>v>0);k.width=k.height=0}catch(_){}if(tem)return;vazias++}
  if(vazias<3){setTimeout(confere,800);return}const velho=c;perto(true);setTimeout(()=>{velho.remove();obra?.postMessage?.({id,fim:1})},700)},
 perto=fica=>{if(!vivo)return;longe=false;tela(fica===true);try{m=motor(c)}catch(_){m=null}if(m){const [W,H,E]=mede();m.desenha(calmo?.35:performance.now()/1000,W,H,E);if(fica)c.getBoundingClientRect();c.classList.add('on')}},aqui=()=>{const w=equipe();if(!w){perto();return}
  try{const [W,H,E]=mede(),l=livres.pop();longe=true;quem.set(id,q=>{if(!vivo)return;if(q.velha){aqui();return}if(q.nao){perto();return}c.classList.add('on');setTimeout(confere,900)});
   if(l){c?.remove();c=l.c;chave=l.chave;c.classList.remove('on');d.prepend(c);w.postMessage({id,de:chave,W,H,D:E,calmo})}else{const o=tela().transferControlToOffscreen();chave=id;w.postMessage({id,c:o,W,H,D:E,calmo},[o])}}catch(_){perto()}};aqui();
 const olho=typeof ResizeObserver==='function'?new ResizeObserver(()=>{if(longe&&obra){const [W,H,E]=mede();obra.postMessage({id,W,H,D:E})}}):null;olho?.observe(d);
 const roda=q=>{if(!vivo)return;if(q-ult>=passo-2){const f=q-ult;if(m&&ult&&f>120)passo=Math.min(100,passo+11);else if(f<60&&passo>33)passo-=1;ult=q;v+=(alvo-v)*.3;if(alvo-v<.002)v=alvo;p.textContent=Math.floor(v*100+.001)+'%';if(m&&!calmo){const [W,H,E]=mede();m.desenha(q/1000,W,H,E)}}requestAnimationFrame(roda)};p.textContent='0%';requestAnimationFrame(roda);requestAnimationFrame(()=>d.classList.add('on'));
 return{el:d,congela:()=>vivo=false,texto:q=>{if(s.textContent!==q)s.textContent=q||''},nota:q=>{if(n.textContent!==q)n.textContent=q||''},valor:q=>{alvo=Math.max(alvo,Math.min(1,q||0))},zera:()=>{alvo=v=0},parar:fn=>{x.hidden=!fn;x.onclick=fn},
  fecha:()=>new Promise(fim=>{d.classList.remove('on');d.style.pointerEvents='none';setTimeout(()=>{vivo=false;olho?.disconnect();quem.delete(id);if(longe&&obra){if(livres.length<2){obra.postMessage({id,dorme:chave});c.remove();livres.push({c,chave})}else obra.postMessage({id,fim:1})}d.remove();m?.solta();fim()},380)})}};
window.PrismaEspera={nova}})();
