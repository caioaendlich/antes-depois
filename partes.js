/* Partes da pessoa: cabelo, rosto, pele do corpo e roupa, lidas por um modelo (MediaPipe Selfie Multiclass, Google, Apache 2.0).
   Caio 25/12/2026 01:13: sai do Prisma todo recorte que adivinhava o pescoço por cor e geometria. Aqui nada muda a foto:
   o módulo só diz quanto de cada ponto aparece abaixo do queixo. */
(function(root){
const N=256, FUNDO=0, CABELO=1, CORPO=2, ROSTO=3, ROUPA=4, OUTRO=5;
const liso=t=>{t=t<0?0:t>1?1:t;return t*t*(3-2*t)};
// quadro da foto dentro do quadrado do modelo (lado maior ocupa tudo)
function quadro(w,h){const L=Math.max(w,h);return {x:(1-w/L)/2,y:(1-h/L)/2,w:w/L,h:h/L}}
// média em caixa, em tempo constante por ponto
function media(a,w,h,r){
  const t=new Float32Array(w*h),o=new Float32Array(w*h);
  for(let y=0;y<h;y++){let s=0,n=0;const k=y*w;for(let x=-r;x<w;x++){if(x+r<w){s+=a[k+x+r];n++}if(x-r-1>=0){s-=a[k+x-r-1];n--}if(x>=0)t[k+x]=s/n}}
  for(let x=0;x<w;x++){let s=0,n=0;for(let y=-r;y<h;y++){if(y+r<h){s+=t[(y+r)*w+x];n++}if(y-r-1>=0){s-=t[(y-r-1)*w+x];n--}if(y>=0)o[y*w+x]=s/n}}
  return o;
}
// leva a leitura pequena para o tamanho da foto seguindo as bordas da própria foto (filtro guiado)
function amplia(partes,cinza,w,h){
  const q=quadro(w,h),r=Math.max(4,Math.round(Math.max(w,h)*.011)),eps=.0009,n=w*h,saida=[];
  const mI=media(cinza,w,h,r),II=new Float32Array(n);for(let i=0;i<n;i++)II[i]=cinza[i]*cinza[i];const mII=media(II,w,h,r);
  for(const c of [CABELO,CORPO,ROSTO,ROUPA,OUTRO]){
    const p=new Float32Array(n);
    for(let y=0;y<h;y++){const v=Math.max(0,Math.min(N-1.001,(q.y+(y+.5)/h*q.h)*N-.5)),j=v|0,fy=v-j;
      for(let x=0;x<w;x++){const u=Math.max(0,Math.min(N-1.001,(q.x+(x+.5)/w*q.w)*N-.5)),i=u|0,fx=u-i,o=(j*N+i)*6+c,b=N*6;
        p[y*w+x]=((partes[o]*(1-fx)+partes[o+6]*fx)*(1-fy)+(partes[o+b]*(1-fx)+partes[o+b+6]*fx)*fy)/255;}}
    const mp=media(p,w,h,r),Ip=new Float32Array(n);for(let i=0;i<n;i++)Ip[i]=cinza[i]*p[i];const mIp=media(Ip,w,h,r);
    const a=new Float32Array(n),b=new Float32Array(n);
    for(let i=0;i<n;i++){a[i]=(mIp[i]-mI[i]*mp[i])/(mII[i]-mI[i]*mI[i]+eps);b[i]=mp[i]-a[i]*mI[i]}
    const ma=media(a,w,h,r),mb=media(b,w,h,r);
    for(let i=0;i<n;i++){const v=ma[i]*cinza[i]+mb[i];a[i]=v<0?0:v>1?1:v}
    saida[c]=a;
  }
  return saida;
}
// colunas do pescoço: a linha mais estreita de pele do corpo logo abaixo do queixo, em volta do eixo do rosto
function pescoco(partes,w,h,rosto){
  const q=quadro(w,h),fh=Math.abs(rosto.chin[1]-rosto.top[1]);if(!(fh>0))return null;
  const gx=x=>(q.x+x*q.w)*N,gy=y=>(q.y+y*q.h)*N,dx=x=>(x/N-q.x)/q.w;
  const vira=(rosto.top[0]-rosto.nose[0])*w/(fh*h),centro=gx(rosto.chin[0]+vira*.9*fh*h/w);
  const pele=(x,y)=>{const o=(y*N+x)*6;return partes[o+CORPO]+partes[o+ROSTO]*.6>120};
  const procura=vale=>{let melhor=null;
    for(let y=Math.round(gy(rosto.chin[1]-.12*fh));y<=Math.round(gy(rosto.chin[1]+.10*fh))&&y<N;y++){
      let run=null;
      for(let x=0;x<=N;x++){const s=x<N&&vale(x,y);
        if(s&&!run)run={a:x,b:x};else if(s)run.b=x;else if(run){run.d=run.a>centro?run.a-centro:run.b<centro?centro-run.b:0;const lar=run.b-run.a+1;
          if(lar>fh*q.h*N*.2&&run.d<fh*q.h*N*.3&&(!melhor||lar<melhor.b-melhor.a+1))melhor={a:run.a,b:run.b,y};run=null}}
    }
    return melhor};
  let melhor=procura(pele);
  // na sombra do queixo a leitura hesita e o pescoço saía com metade da largura, com um vão escuro ao lado. Ponto com algum sinal de pele, entre pele em cima
  // e pele embaixo, conta como pele. Só entra quando faz muita diferença: medida que já estava boa não muda
  {const vao=Math.max(2,Math.round(.13*fh*q.h*N)),cheia=new Uint8Array(N*N),y0=Math.max(1,Math.round(gy(rosto.chin[1]-.3*fh))),y1=Math.min(N-1,Math.round(gy(rosto.chin[1]+.25*fh))),sinal=(x,y)=>partes[(y*N+x)*6+CORPO]+partes[(y*N+x)*6+ROSTO]>40;
    for(let x=0;x<N;x++)for(let y=y0;y<y1;y++){if(pele(x,y)||!pele(x,y-1))continue;let f=y;while(f<y1&&f-y<=vao&&!pele(x,f)&&sinal(x,f))f++;if(f-y<=vao&&pele(x,f))for(let j=y;j<f;j++)cheia[j*N+x]=1}
    const outro=procura((x,y)=>pele(x,y)||cheia[y*N+x]===1);if(outro&&(!melhor||outro.b-outro.a>1.2*(melhor.b-melhor.a)))melhor=outro}
  if(!melhor)return null;
  return {l:dx(melhor.a),r:dx(melhor.b+1),y:(melhor.y/N-q.y)/q.h};
}
// o que não nasce na cabeça (mecha do outro lado vista atrás do pescoço, ponta de ombro) viraria um borrão solto: sai
function soltas(P,ks,w,h,linha,folga,corte=.3){
  const k=4,W=Math.ceil(w/k),H=Math.ceil(h/k),v=new Uint8Array(W*H),fila=[];
  for(let y=0;y<H;y++)for(let x=0;x<W;x++){const j=Math.min(h-1,y*k)*w+Math.min(w-1,x*k);let t=0;for(const c of ks)t+=P[c][j];if(t>corte){v[y*W+x]=1;if(y*k<linha){v[y*W+x]=2;fila.push(y*W+x)}}}
  while(fila.length){const i=fila.pop(),x=i%W,y=i/W|0;for(const [p,q] of [[x-1,y],[x+1,y],[x,y-1],[x,y+1]])if(p>=0&&q>=0&&p<W&&q<H&&v[q*W+p]===1){v[q*W+p]=2;fila.push(q*W+p)}}
  const m=new Float32Array(w*h);for(let y=0;y<h;y++)for(let x=0;x<w;x++)m[y*w+x]=v[(y/k|0)*W+(x/k|0)]===1?1:0;
  const o=media(m,w,h,folga);for(let i=0;i<o.length;i++)o[i]=liso(o[i]*5);return o;
}
// Pele com pele dos dois lados é pele (Caio, 31/12/2026 18:56: uma sombra colada na mandíbula da paciente). Na sombra embaixo do queixo a leitura hesita, chama um pedaço
// de fundo, roupa ou cabelo, e a pele ficava meio transparente: aparecia o escuro do fundo numa faixa que seguia o contorno. Fecha vão de pele mais estreito que 2 raios
function ponte(P,w,h,raio){
  const k=4,W=Math.ceil(w/k),H=Math.ceil(h/k),R=Math.max(1,Math.round(raio/k));let a=new Float32Array(W*H);
  for(let y=0;y<H;y++)for(let x=0;x<W;x++){const i=Math.min(h-1,y*k+1)*w+Math.min(w-1,x*k+1);a[y*W+x]=Math.min(1,P[CORPO][i]+P[ROSTO][i])}
  const passa=(a,maior)=>{const t=new Float32Array(W*H),o=new Float32Array(W*H);
    for(let y=0;y<H;y++)for(let x=0;x<W;x++){let v=a[y*W+x];for(let j=Math.max(0,x-R);j<=Math.min(W-1,x+R);j++){const u=a[y*W+j];if(maior?u>v:u<v)v=u}t[y*W+x]=v}
    for(let x=0;x<W;x++)for(let y=0;y<H;y++){let v=t[y*W+x];for(let j=Math.max(0,y-R);j<=Math.min(H-1,y+R);j++){const u=t[j*W+x];if(maior?u>v:u<v)v=u}o[y*W+x]=v}return o};
  a=passa(passa(a,true),false);const o=new Float32Array(w*h);
  for(let y=0;y<h;y++){const v=Math.min(H-1,Math.max(0,(y-1)/k)),j=Math.min(H-2,v|0),fy=v-j;for(let x=0;x<w;x++){const u=Math.min(W-1,Math.max(0,(x-1)/k)),i=Math.min(W-2,u|0),fx=u-i,q=j*W+i;o[y*w+x]=(a[q]*(1-fx)+a[q+1]*fx)*(1-fy)+(a[q+W]*(1-fx)+a[q+W+1]*fx)*fy}}
  return o;
}
/* Onde a mandíbula acaba em cada coluna (Caio, 31/12/2026 19:28: de perfil saía uma mordida escura atrás do queixo). A pele embaixo da mandíbula, entre o queixo e o pescoço,
   fica fora da coluna do pescoço, que é medida no ponto mais estreito; a coluna cortava essa pele rente ao rosto. Devolve, por coluna, a linha da mandíbula e quanto dela é rosto */
function mandibula(P,w,h,cy,fh){
  const y0=Math.max(0,Math.floor(cy-.62*fh)),y1=Math.min(h-1,Math.ceil(cy+.12*fh)),v=new Float32Array(w),t=new Float32Array(w),r=Math.max(1,Math.round(.035*fh)),linha=new Float32Array(w),tem=new Float32Array(w);
  for(let x=0;x<w;x++)for(let y=y1;y>y0;y--)if(P[ROSTO][y*w+x]>.5){v[x]=y;t[x]=1;break}
  const alta=new Float32Array(w);for(let x=0;x<w;x++)for(let j=Math.max(0,x-r);j<=Math.min(w-1,x+r);j++)if(v[j]>alta[x])alta[x]=v[j];   // na ponta do queixo a coluna vizinha já é a do lábio: vale a mais baixa
  for(let x=0;x<w;x++){let s=0,n=0,m=0,c=0;for(let j=-r;j<=r;j++){const k=x+j;if(k<0||k>=w)continue;m++;c+=t[k];if(alta[k]){s+=alta[k];n++}}linha[x]=n?s/n:0;tem[x]=liso(m?c/m*1.6:0)}
  return {linha,tem};
}
/* Quanto cada ponto aparece, de 0 a 255. alt: onde o pescoço termina, em rostos abaixo do queixo (.23 é o fim do segundo terço).
   Rosto e cabelo ficam inteiros, roupa não aparece, o pescoço segue na largura dele e se dissolve. */
function mascara(P,w,h,rosto,colo,alt){
  const fh=Math.abs(rosto.chin[1]-rosto.top[1])*h,cy=rosto.chin[1]*h,cx=rosto.chin[0]*w,out=new Uint8ClampedArray(w*h).fill(255);if(!(fh>2))return out;
  const vale=new Float32Array(w*h).fill(1),ha=new Float32Array(w*h).fill(1);
  const vira=(rosto.top[0]-rosto.nose[0])*w/fh,sinal=vira<0?-1:1,frente=Math.max(0,.25-Math.abs(vira)*2.2)*fh;   // virado, o pescoço não passa à frente do queixo
  let l=colo?colo.l*w:cx-.25*fh,r=colo?colo.r*w:cx+.25*fh;if(sinal>0)l=Math.max(l,cx-frente);else r=Math.min(r,cx+frente);
  const perfil=.42*liso((Math.abs(vira)-.15)/.08);   // de perfil, a frente do pescoço recua ao descer
  const virado=liso((Math.abs(vira)-.03)/.05);   // de frente a coluna do pescoço já dá conta sozinha
  const som=.075*fh,y0=Math.max(0,Math.floor(cy-.75*fh)),fim=Math.max(.06,alt)*fh,pano=media(P[ROUPA],w,h,Math.max(2,Math.round(.03*fh))),folga=Math.max(3,Math.round(.03*fh)),mecha=soltas(P,[CABELO],w,h,cy-.18*fh,folga),pele=soltas(P,[CORPO,ROSTO],w,h,cy-.1*fh,Math.max(2,folga>>1));
  const inteira=ponte(P,w,h,.075*fh),tecido=media(P[ROUPA].map(v=>v>.6?v:0),w,h,Math.max(2,Math.round(.03*fh)));
  const mand=mandibula(P,w,h,cy,fh);
  const perto=media(P[CABELO].map((c,i)=>c*(1-mecha[i])),w,h,Math.max(2,Math.round(.035*fh)));
  for(let y=y0;y<h;y++)for(let x=0;x<w;x++){
    const i=y*w+x;let cab=P[CABELO][i],cor=P[CORPO][i],ros=P[ROSTO][i],rou=P[ROUPA][i],bri=P[OUTRO][i],fun=Math.max(0,1-cab-cor-ros-rou-bri);
    cab*=cab;cor*=cor;ros*=ros;rou*=rou;bri*=bri;fun*=fun;const s=cab+cor+ros+rou+bri+fun||1;   // separa melhor as partes na divisa
    const nuca=Math.max(0,sinal*(x-cx))*Math.min(1,Math.abs(vira)*5),alto=perfil/.42*(1-liso((y-cy+.12*fh)/(.2*fh))),u=Math.min(1.3,Math.abs(x-(l+r)/2)/((r-l)/2||1)),d=y-cy+.16*nuca+.30*fim*u*u*u*u*(1-alto);   // a linha sobe um pouco para a nuca no perfil e nos cantos, que terminam arredondados
    // acima do queixo não há ombro: do lado da nuca a pele vai até o cabelo, sem buraco escuro entre os dois
    const rec=perfil*Math.max(0,y-cy),solto=.35*fh*alto,coluna=liso((x-l-(sinal>0?rec:-solto)+som)/som)*liso((r-(sinal<0?rec:-solto)+som-x)/som),
      // embaixo da mandíbula: rente na ponta do queixo, mais fundo para trás, onde a pele desce até o pescoço
      atras=Math.max(0,sinal*(x-cx)),sob=y-mand.linha[x],segue=mand.tem[x]*virado*(perfil/.42+(1-perfil/.42)*liso((atras-.02*fh)/(.08*fh)))*(1-liso((sob-Math.min(.15*fh,(.015+.08*perfil)*fh+.4*atras))/(.04*fh+Math.min(.12*fh,.24*atras))))*Math.pow(1-liso((y-cy+.16*nuca-.04*fim)/(1.42*fim)),1.7),
      reta=Math.pow(1-liso((d-.04*fim)/(1.42*fim)),1.7)*coluna,desce=Math.max(reta,segue*(1-liso((pano[i]-.12)/.2))),pesc=desce*(1-pele[i])*(1-liso((pano[i]-.3)/.25));
    const fio=(1-liso((y-cy-.02*fh)/((alt+.22)*fh)))*(1-.95*liso((y-cy+.12*fh)/(.12*fh))*liso(pano[i]*2.2-.2))*(1-mecha[i]);
    const certa=Math.max(reta,segue*liso((sob+.07*fh)/(.03*fh))*(1-liso((sob-.08*fh)/(.05*fh)))*liso((P[CORPO][i]+P[ROSTO][i]-.15)/.2))*(1-liso((y-cy-.09*fh)/(.09*fh)))*liso((inteira[i]-.5)/.28)*(1-liso((tecido[i]-.3)/.25))*(1-liso((P[ROUPA][i]-.6)/.2))*(1-liso((P[CABELO][i]-.55)/.2));   // só junto do queixo; roupa e cabelo de verdade continuam valendo
    const v=Math.max(certa,(ros*(1-liso((y-cy-.08*fh)/(.08*fh)))+cor*pesc+cab*fio+bri*(y<cy-.02*fh?1:pesc)+fun*fio*liso(perto[i]*2.5-.25))/s),cedo=liso((y-cy+.62*fh)/(.14*fh));
    vale[i]=1-cedo*(1-Math.max(0,(v-.06)/.94));ha[i]=vale[i]*(cab+cor+ros+bri)/s;
  }
  const ar=soltas([ha],[0],w,h,cy-.1*fh,folga,.12);   // fiapo no ar, sem ligação com a cabeça
  for(let i=y0*w;i<out.length;i++)out[i]=255*vale[i]*(1-ar[i]);
  return out;
}
// miolo que com certeza é da pessoa: tapa furo que o recorte do fundo deixou dentro do cabelo ou do rosto
function miolo(P,w,h){
  const a=new Float32Array(w*h);for(let i=0;i<a.length;i++)a[i]=P[CABELO][i]+P[ROSTO][i]+P[CORPO][i];
  const m=media(a,w,h,Math.max(3,Math.round(Math.max(w,h)*.007))),o=new Uint8ClampedArray(w*h);for(let i=0;i<o.length;i++)o[i]=255*liso((m[i]-.86)/.1);return o;
}
const api={N,quadro,amplia,pescoco,mascara,miolo,media};
if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.PrismaPartes=api;
})(typeof self!=='undefined'?self:globalThis);
