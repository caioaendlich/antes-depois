// Espera do vídeo: o campo da gravação de Caio. O anel nasce fino, engorda até saturar, desmancha em névoa e volta fino.
// Cada canal de cor tem a própria fase: de um lado da borda o claro, do outro o oposto.
(()=>{const FS=`#version 300 es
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
const nova=(rotulo)=>{const d=document.createElement('div');d.className='anelTela';d.setAttribute('role','status');d.setAttribute('aria-live','off');const c=document.createElement('canvas'),p=document.createElement('p'),s=document.createElement('small'),x=document.createElement('button');x.type='button';x.textContent='Parar';x.hidden=true;s.textContent=rotulo||'';d.append(c,p,s,x);document.body.append(d);
 const g=c.getContext('webgl2',{alpha:false,antialias:false,powerPreference:'low-power'});let P,U={},vivo=true,ult=0,alvo=0,v=0,passo=33;const calmo=matchMedia('(prefers-reduced-motion:reduce)').matches;
 if(g){P=g.createProgram();for(const [t,q] of [[g.VERTEX_SHADER,'#version 300 es\nin vec2 p;void main(){gl_Position=vec4(p,0.,1.);}'],[g.FRAGMENT_SHADER,FS]]){const k=g.createShader(t);g.shaderSource(k,q);g.compileShader(k);if(!g.getShaderParameter(k,g.COMPILE_STATUS))console.warn(g.getShaderInfoLog(k));g.attachShader(P,k)}g.linkProgram(P);g.useProgram(P);g.bindBuffer(g.ARRAY_BUFFER,g.createBuffer());g.bufferData(g.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),g.STATIC_DRAW);const a=g.getAttribLocation(P,'p');g.enableVertexAttribArray(a);g.vertexAttribPointer(a,2,g.FLOAT,false,0,0);for(const n of ['R','dpr','a[0]','f[0]'])U[n]=g.getUniformLocation(P,n)}
 const desenha=T=>{if(!g||g.isContextLost())return;const W=d.clientWidth,H=d.clientHeight,D=Math.min(devicePixelRatio||1,1.5),w=Math.round(W*D),h=Math.round(H*D);if(c.width!==w||c.height!==h){c.width=w;c.height=h}g.viewport(0,0,w,h);const A=cena(T,W,H),a=[],f=[];for(const q of A){a.push(q[0],q[1],q[2],q[3]);f.push(q[4])}while(f.length<5){a.push(1,1,1,0);f.push(0)}g.uniform2f(U.R,W,H);g.uniform1f(U.dpr,D);g.uniform4fv(U['a[0]'],a);g.uniform1fv(U['f[0]'],f);g.drawArrays(g.TRIANGLES,0,3)};
 const roda=t=>{if(!vivo)return;if(t-ult>=passo-2){const f=t-ult;if(ult&&f>120)passo=Math.min(100,passo+11);else if(f<60&&passo>33)passo-=1;ult=t;v+=(alvo-v)*.35;if(alvo-v<.002)v=alvo;p.textContent=Math.round(v*100)+'%';if(!calmo)desenha(t/1000)}requestAnimationFrame(roda)};desenha(calmo?.35:performance.now()/1000);p.textContent='0%';requestAnimationFrame(roda);requestAnimationFrame(()=>d.classList.add('on'));
 return{el:d,desenha,congela:()=>vivo=false,texto:t=>{s.textContent=t},valor:q=>{alvo=Math.max(0,Math.min(1,q))},zera:()=>{alvo=v=0},parar:fn=>{x.hidden=!fn;x.onclick=fn},fecha:()=>{d.classList.remove('on');setTimeout(()=>{vivo=false;d.remove();const k=g&&g.getExtension('WEBGL_lose_context');k&&k.loseContext()},380)}}};
window.PrismaEspera={nova}})();
