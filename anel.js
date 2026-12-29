// Anel prismático. Um lado da borda acende, o outro recebe a cor oposta; topo e base se contrariam.
// Um único contexto WebGL desenha todos os anéis e copia para telas 2D pequenas. Parado, não gasta quadro.
(()=>{const VS='#version 300 es\nin vec2 p;void main(){gl_Position=vec4(p,0.,1.);}',FS=`#version 300 es
precision highp float;out vec4 o;uniform vec2 R;uniform float dpr;uniform int n;uniform vec4 r[6],k[6],corpo;uniform float T,onda,perola;// r: centro e meia medida; k: raio, fase, força, espessura
float sd(vec2 p,vec2 b,float c){vec2 q=abs(p)-b+c,m=max(q,0.);return min(max(q.x,q.y),0.)+pow(pow(m.x,2.7)+pow(m.y,2.7),1./2.7)-c;}
// os três pares da gravação: dourado e azul, branco e preto, gelo e brasa
vec3 par(float x){x=fract(x/6.2832)*6.;vec3 a[7]=vec3[7](vec3(1.,.76,.30),vec3(1.,.97,.90),vec3(.58,.86,1.),vec3(.14,.32,1.),vec3(.05,.03,.12),vec3(.95,.33,.08),vec3(1.,.76,.30));int i=int(x);float f=x-float(i);return mix(a[i],a[i+1],f*f*(3.-2.*f));}
void main(){vec2 p=vec2(gl_FragCoord.x,R.y*dpr-gl_FragCoord.y)/dpr;vec3 c=vec3(0.),cor=vec3(0.);float al=0.,tapa=1.;
 for(int i=0;i<n;i++){vec2 q=p-r[i].xy;float e=k[i].w;vec2 u=q/max(r[i].zw,1.);
  float o1=atan(u.y,u.x),d=sd(q,r[i].zw,k[i].x),vive=i==0?onda:0.;
  // a luz corre pela órbita; a borda ondula menos de meio ponto e o halo respira com ela
  float on=sin(o1*2.-T*1.35)*.55+sin(o1*3.+T*.9+1.7)*.45;d+=on*.14*vive;
  float x=mix(k[i].y+u.y*1.05+u.x*.38,k[i].y+o1+.55*sin(o1*2.-T*.8)-T*.95,vive);
  float a=abs(d),perto=smoothstep(13.,3.,a/max(1.,e*.7)),halo=1.+vive*(.9+.9*on),larg=e*(3.2+vive*(.9+2.1*on)),forca=mix(1.,d>0.?.62:.30,vive);
  vec3 luz=mix(par(x),par(x+3.1416),smoothstep(-.4,.4,d));
  if(i==0&&corpo.a>0.){float m=clamp(.5-d*dpr,0.,1.),y=q.y/r[i].w;cor=corpo.rgb*(1.-.14*smoothstep(-1.,1.,y));al=corpo.a*m;cor*=al;if(perola>.5)tapa=smoothstep(-.7,.5,d);}
  c+=(i==0?tapa:1.)*k[i].z*(luz*(exp(-a*a/(e*e))*1.05+exp(-a/larg)*.20*perto*halo*forca)+vec3(.96,.97,1.)*exp(-a*a/(e*e*.16))*mix(.34,.13+.10*on,vive));}
 float pico=max(c.r,max(c.g,c.b));vec3 solto=1.-exp(-c*1.4);c=mix(solto,c/max(pico,1e-4)*(1.-exp(-pico*1.6)),.72*onda);c=cor+c*(1.-cor);
 float h=fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5453);c=max(c+(h-.5)/255.*step(.004,max(c.r,max(c.g,c.b))),0.);o=vec4(min(c,1.),clamp(max(al,max(c.r,max(c.g,c.b))),0.,1.));}`;
let g,P,U={},cv;const D=()=>Math.min(devicePixelRatio||1,3);
const abre=()=>{if(g&&!g.isContextLost())return true;cv=document.createElement('canvas');g=cv.getContext('webgl2',{alpha:true,premultipliedAlpha:true,antialias:false,preserveDrawingBuffer:true});if(!g)return false;P=g.createProgram();for(const [t,s] of [[g.VERTEX_SHADER,VS],[g.FRAGMENT_SHADER,FS]]){const x=g.createShader(t);g.shaderSource(x,s);g.compileShader(x);if(!g.getShaderParameter(x,g.COMPILE_STATUS)){console.warn(g.getShaderInfoLog(x));g=null;return false}g.attachShader(P,x)}g.linkProgram(P);if(!g.getProgramParameter(P,g.LINK_STATUS)){g=null;return false}g.useProgram(P);g.bindBuffer(g.ARRAY_BUFFER,g.createBuffer());g.bufferData(g.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),g.STATIC_DRAW);const a=g.getAttribLocation(P,'p');g.enableVertexAttribArray(a);g.vertexAttribPointer(a,2,g.FLOAT,false,0,0);for(const n of ['R','dpr','n','r[0]','k[0]','corpo','T','onda','perola'])U[n]=g.getUniformLocation(P,n);return true};
// anéis: [x,y,meiaL,meiaA,raio,fase,força,espessura]
const pinta=(alvo,W,H,A,corpo=[0,0,0,0],teto=3,T=0,onda=0,perola=0)=>{if(!abre()||!W||!H)return;const d=Math.min(D(),teto),w=Math.round(W*d),h=Math.round(H*d);if(cv.width<w)cv.width=w;if(cv.height<h)cv.height=h;if(alvo.width!==w||alvo.height!==h){alvo.width=w;alvo.height=h}g.viewport(0,0,w,h);const r=[],k=[];for(const a of A.slice(0,6)){r.push(...a.slice(0,4));k.push(...a.slice(4,8))}while(r.length<24){r.push(0,0,0,0);k.push(0,0,0,1)}g.uniform2f(U.R,W,H);g.uniform1f(U.dpr,d);g.uniform1i(U.n,Math.min(6,A.length));g.uniform4fv(U['r[0]'],r);g.uniform4fv(U['k[0]'],k);g.uniform4fv(U.corpo,corpo);g.uniform1f(U.T,T);g.uniform1f(U.onda,onda);g.uniform1f(U.perola,perola);g.drawArrays(g.TRIANGLES,0,3);const x=alvo.getContext('2d');x.clearRect(0,0,w,h);x.drawImage(cv,0,cv.height-h,w,h,0,0,w,h)};
const calmo=()=>matchMedia('(prefers-reduced-motion:reduce)').matches,suave=t=>1-Math.pow(1-t,3),PAD=14,RAIO=15;
const tela=(pai)=>{const c=document.createElement('canvas');c.className='anel';c.setAttribute('aria-hidden','true');pai.append(c);return c};
// escolha principal: a peça desliza no vão e a luz corre em volta dela, sem parar
// só anima o que está à vista; a 30 quadros por segundo; some da conta com a tela oculta
const vivos=new Set();let bate=0,ant=0,conf=0;
const visivel=s=>{const q=s.getBoundingClientRect();if(!q.width||q.bottom<0||q.top>innerHeight)return false;const t=document.elementFromPoint(Math.min(innerWidth-1,Math.max(0,q.left+q.width/2)),Math.min(innerHeight-1,Math.max(0,q.top+q.height/2)));return !!t&&(s.contains(t)||t.contains(s))};
const pulso=t=>{bate=0;if(document.hidden||!vivos.size)return;if(t-conf>400){conf=t;for(const v of vivos)v.ver=visivel(v.s)}const mexe=[...vivos].some(v=>v.t0),lim=mexe?0:31;if(t-ant>=lim){ant=t;for(const v of vivos)if(v.ver)v.quadro(t)}if([...vivos].some(v=>v.ver)&&!calmo())bate=requestAnimationFrame(pulso);else bate=-setTimeout(()=>{bate=0;acorda()},500)};
const acorda=()=>{if(!bate)bate=requestAnimationFrame(pulso)};document.addEventListener('visibilitychange',()=>{if(!document.hidden){bate=0;conf=0;acorda()}});
const DUR=560;
const liga=s=>{if(!s||s.classList.contains('comLente'))return;s.classList.add('comLente');const c=tela(s);let de,para,sujo=true;const v={s,t0:0,ver:true};
 v.quadro=t=>{if(!para)return;const W=s.clientWidth+PAD*2,H=s.clientHeight+PAD*2;if(sujo){Object.assign(c.style,{left:-PAD+'px',top:-PAD+'px',width:W+'px',height:H+'px',clipPath:`inset(${PAD}px round 20px)`});sujo=false}const p=v.t0?Math.min(1,(t-v.t0)/DUR):1,e=suave(Math.max(0,p)),m=para.map((q,i)=>de[i]+(q-de[i])*e),fl=Math.sin(Math.PI*Math.max(0,p)),calma=calmo();
  pinta(c,W,H,[[m[0]+PAD,m[1]+PAD,m[2]+fl*2.5,m[3]-fl*.7,RAIO-1,1.7,2.05+.3*fl,.72+.12*fl]],[.135,.14,.153,1],3,calma?1.2:t/1000,1);if(p>=1)v.t0=0};
 const vai=an=>{const b=[...s.querySelectorAll('button')].find(b=>b.getAttribute('aria-pressed')==='true');sujo=true;if(!b||!b.offsetWidth){c.style.visibility=b?'':'hidden';para=null;return}c.style.visibility='';const n=[b.offsetLeft+b.offsetWidth/2,b.offsetTop+b.offsetHeight/2,b.offsetWidth/2-.5,b.offsetHeight/2-.5];if(!para||!an||calmo()){de=para=n;v.t0=0}else{if(n[0]===para[0]&&n[2]===para[2])return;const p=v.t0?suave(Math.min(1,(performance.now()-v.t0)/DUR)):1;de=para.map((q,j)=>de[j]+(q-de[j])*p);para=n;v.t0=performance.now()}v.ver=true;v.quadro(performance.now());acorda()};
 vivos.add(v);new MutationObserver(()=>vai(true)).observe(s,{subtree:true,attributes:true,attributeFilter:['aria-pressed','hidden']});new ResizeObserver(()=>vai(false)).observe(s);vai(false)};
// ação principal: a pérola tem a mesma borda, quase apagada; acende no toque
const botao=b=>{if(!b||b.classList.contains('comAnel'))return;b.classList.add('comAnel');const c=tela(b);let f=0,alvo=0,fase=3.6,rod=0,ant=0;
 const q=t=>{const h=Math.min(.05,(t-ant)/1000||.016);ant=t;f+=(alvo-f)*Math.min(1,h*(alvo?16:4));fase+=h*f*5;const w=b.offsetWidth,a=b.offsetHeight,W=w+PAD*2,H=a+PAD*2;Object.assign(c.style,{left:-PAD+'px',top:-PAD+'px',width:W+'px',height:H+'px'});pinta(c,W,H,[[W/2,H/2,w/2+.4,a/2+.4,RAIO,fase,1.15*f,1.1+.8*f]],[.945,.953,.968,1],3,0,0,1);if(alvo||f>.01)rod=requestAnimationFrame(q);else rod=0},anda=()=>{if(!rod){ant=performance.now();rod=requestAnimationFrame(q)}};
 b.addEventListener('pointerdown',()=>{if(!calmo()){alvo=1;anda()}});for(const e of ['pointerup','pointercancel','pointerleave'])b.addEventListener(e,()=>{alvo=0});new ResizeObserver(anda).observe(b);
 // o app troca o texto destes botões e leva a tela junto: devolve
 new MutationObserver(()=>{if(c.parentNode!==b){b.append(c);anda()}}).observe(b,{childList:true})};
window.PrismaAnel={vivos,liga,botao,pinta};
// Sem WebGL, manter os controles nativos e não insistir na GPU a cada quadro.
if(!abre())return;
liga(document.querySelector('#mountControls .seg'));liga(document.querySelector('#fxModo'));for(const i of ['save','fxVideo','completa','gOk'])botao(document.getElementById(i))})();
