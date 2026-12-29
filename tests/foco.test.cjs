const test=require('node:test'),assert=require('node:assert/strict'),fs=require('fs'),path=require('path');
const X=require('../feixe.js'),F=X.Foco,html=fs.readFileSync(path.join(__dirname,'../index.html'),'utf8'),motor=fs.readFileSync(path.join(__dirname,'../feixe.js'),'utf8');
// rosto de mentira: 468 pontos espalhados, com olhos e queixo no lugar
const rosto=(dx=0,k=1,g=0)=>{const L=[];for(let i=0;i<468;i++){const a=i*2.39996,r=1.1*Math.sqrt(i/468);L.push([Math.cos(a)*r,Math.sin(a)*r+.35,0])}L[33]=[-.45,0,0];L[263]=[.45,0,0];L[152]=[0,1,0];const c=Math.cos(g),s=Math.sin(g);return L.map(([x,y])=>[500+dx+k*300*(c*x-s*y),600+k*300*(s*x+c*y),0])};
test('Dentro da luz a foto fica inteira e a queda só começa na borda',()=>{
  const l={x:0,y:0,rx:100,ry:80,ang:0};for(const d of [0,.3,.7,.99,1])assert.equal(F.queda(F.onde(l,[100*d,0])),0);
  assert.equal(F.queda(1.25),.5);assert.equal(F.queda(1.5),1);assert.equal(F.queda(3),1);assert.equal(F.NIVEL,.5);assert.equal(F.HALO,.5);
  for(let i=1;i<=50;i++)assert.ok(F.queda(1+i/100)>=F.queda(1+(i-1)/100));
});
test('De frente é círculo; virado, elipse leve na inclinação do anel',()=>{
  const f=F.forma('frente',100);assert.equal(f.rx,f.ry);assert.equal(Math.abs(f.ang),0);
  for(const [v,g] of [['45',15],['perfil',24]]){const e=F.forma(v,100);assert.ok(Math.abs(e.rx/e.ry-1.2)<1e-9);assert.ok(Math.abs(e.rx*e.ry-1e4)<1e-6);assert.ok(Math.abs(e.ang*180/Math.PI+g)<1e-9)}
  assert.match(motor,/ang:-\(VIRA\[vista\]\|\|0\)\*RAD/);
});
test('A luz cai no mesmo ponto da pele nas duas fotos',()=>{
  const A=rosto(),D=rosto(180,1.3,.2),p=[.3,.4],q=F.leva(A,D,p);assert.ok(Math.hypot(q[0]-p[0],q[1]-p[1])<1e-6);
  const b=F.base(D),v=F.rosto(b,F.foto(b,p));assert.ok(Math.hypot(v[0]-p[0],v[1]-p[1])<1e-9);
});
test('O tamanho tem limite e o lugar fica perto do rosto',()=>{
  assert.equal(F.prende({x:0,y:0,r:9}).r,F.MAX);assert.equal(F.prende({x:0,y:0,r:0}).r,F.MIN);assert.equal(F.prende({x:9,y:-9,r:.3}).x,1.5);assert.deepEqual(F.prende({x:0,y:0,r:.3,dois:true}),{x:0,y:0,r:.3});
});
test('O dedo anda na tela e a luz anda junto, também na luz espelhada',()=>{
  const i=html.indexOf('function focoAnda('),fn=new Function(html.slice(i,html.indexOf('\n',i))+';return focoAnda')(),o={f:{x:.3,y:.2},l:200,giro:.3};
  const a=fn(o,20,10,1),c=Math.cos(.3),s=Math.sin(.3),X=200*(a.x-.3),Y=200*(a.y-.2);assert.ok(Math.abs(c*X-s*Y-20)<1e-9&&Math.abs(s*X+c*Y-10)<1e-9);
  assert.ok(Math.abs(fn(o,20,0,-1).x-.3+(fn(o,20,0,1).x-.3))<1e-12);
});
test('Foco está na foto, no vídeo e nas combinações, e não mexe na cor da pele',()=>{
  for(const t of ['id="lyF"','data-m="foco"',"MODOS_FOTO = ['espectral', 'detalhe', 'morph', 'galeria', 'foco', 'classico']","MODOS_VIDEO = ['espectral', 'detalhe', 'morph', 'transversal', 'foco', 'classica', 'evolucao']","foco: 'Foco'","foco: opts.foco"])assert.ok(html.includes(t),t);
  const i=html.indexOf('function focoNaFoto('),corpo=html.slice(i,html.indexOf('// a luz que está debaixo do dedo'));assert.match(corpo,/source-atop/);assert.doesNotMatch(corpo,/filter|lighter|screen|overlay/);
});
test('Luz pequena ganha halo mínimo, luz normal segue com metade do raio',()=>{
  assert.equal(F.halo(.3),.5);assert.equal(F.halo(.6),.5);assert.ok(Math.abs(F.halo(.1)*.1-.15)<1e-9);assert.equal(F.queda(1,F.halo(.1)),0);assert.equal(F.queda(1+F.halo(.1),F.halo(.1)),1);
});
test('O vídeo revela, aproxima focando, muda e afasta revelando',()=>{
  const c=X.CENAS.foco,T=c.tempo;assert.ok(T.fecha[0]>=1&&T.fecha[1]<=T.muda[0]);assert.ok(T.abre[0]>T.muda[1]&&T.anel[0]>=T.abre[0]);{const i=[...Array(500)].map((_,i)=>4+i/100).find(q=>X.golpe(q,...T.anel)>.08);assert.ok(Math.pow(1.85,1-X.golpe(i,...T.abre))<1.05,'o anel só acende com a câmera quase no lugar')}assert.ok(Math.max(...Object.values(T).flat())<=c.dura-.6);
  const f=Object.create(X.Filme.prototype);Object.assign(f,{c,foco:{x:0,y:0,r:.3},luzes:()=>[{x:700,y:1000}]});
  const no=t=>f.cena(t);for(const t of [0,1,4.6,6.1]){assert.equal(no(t).foco,0);assert.equal(no(t).z,1);assert.equal(no(t).dx+0,0)}
  for(const t of [T.fecha[1],T.muda[1],T.abre[0]]){assert.equal(no(t).foco,1);assert.ok(Math.abs(no(t).z-1.45)<1e-9)}
  f.trava={x:500,y:900,r:.2,k:0};assert.equal(no(2).x,500);f.trava.k=1;assert.equal(no(2).x,700);
  assert.ok(F.perto(.1)>F.perto(.3)&&F.perto(.3)>F.perto(.9));
});
test('A cena é redesenhada até o último movimento acabar',()=>{   // 27/12/2026: o anel do Foco parava em 4 s
  assert.match(motor,/Math\.min\(tv,c\.acaba\|\|\(c\.acaba=Math\.max\(4,/);assert.ok(Math.max(...Object.values(X.CENAS.foco.tempo).flat())>4);
});
test('A luz fecha e abre no mesmo passo da câmera',()=>{
  const escuro=(f,r,cx,cy)=>{const l=F.luz(1-f,r),g=F.forma('45',r*l.raio);let s=0,n=0;for(let x=-.6;x<=1;x+=.04)for(let y=-.75;y<=1.05;y+=.04){if(((x-.2)/.8)**2+((y-.15)/.9)**2>1)continue;n++;s+=(1-l.nivel)*F.queda(F.onde({x:cx,y:cy,...g},[x,y]),l.halo)}return s/n};
  for(const [q,cx,cy,max] of [[.295,.37,.24,.07],[.45,.3,.3,.12],[.12,0,.9,.12]])for(let f=0;f<=1.001;f+=.1){const d=escuro(f,q,cx,cy)/escuro(1,q,cx,cy);assert.ok(Math.abs(d-f)<=max,`raio ${q}, câmera ${f.toFixed(1)}, luz ${d.toFixed(2)}`)}
  assert.deepEqual(F.luz(0,.3),{raio:1,halo:.5,nivel:.5});assert.equal(F.luz(1,.3).nivel,1);
});
test('Zoom com arranque e freada fortes, e parada total de perto',()=>{   // Caio, 27/12/2026 17:09
  const c=X.CENAS.foco,T=c.tempo,f=Object.create(X.Filme.prototype);Object.assign(f,{c,foco:{x:0,y:0,r:.3},luzes:()=>[{x:700,y:1000}]});
  {let m=0,em=0;for(let i=1;i<=500;i++){const d=X.bate(i/500,0,1)-X.bate((i-1)/500,0,1);if(d>m){m=d;em=i/500}}assert.ok(em>.74&&em<.85,'pico perto do fim '+em);const D=T.fecha[1]-T.fecha[0],at=v=>{for(let i=0;i<=5000;i++)if(X.bate(i/5000,0,1)>=v)return i/5000};assert.ok(Math.abs((at(.98)-at(.02))*D-.51)<.01,'mesmo tempo de zoom')}
  for(const [p,q] of [T.abre]){let m=0;for(let i=1;i<=500;i++)m=Math.max(m,X.golpe(i/500,0,1)-X.golpe((i-1)/500,0,1));assert.ok(m*500>3.2,'amplitude '+m*500);assert.ok(m*500/(q-p)>2.21*1.35,'mais rápido que no 144')}
  const a=f.cena(T.fecha[1]);for(let t=T.fecha[1];t<=T.abre[0];t+=.02){const b=f.cena(t);assert.equal(b.z,a.z);assert.equal(b.dx,a.dx);assert.equal(b.dy,a.dy)}
});
test('A imagem parada no Depois, com foco, dura 30% mais que no 144',()=>{
  const T=X.CENAS.foco.tempo;let m=0,s=0;for(let i=0;i<1800;i++){const t=i/240;if(!m&&X.bate(t,...T.muda)>=.98)m=t;if(!s&&X.golpe(t,...T.abre)>=.02)s=t}const k=(s-m)/.704;assert.ok(k>=1.28&&k<=1.36,(s-m)+' s, '+k);
});
test('Ao vivo a mudança usa a tabela e dá o mesmo desenho da conta exata',()=>{
  const A=rosto(),D=rosto(12,1.02,.05),f=Object.create(X.Filme.prototype);Object.assign(f,{c:{olho:{A:[540,880],D:[540,880]},esc:440},R:{A:{l:300,o:[500,600],lm:A},D:{l:306,o:[512,600],lm:D}},nivel:{A:0,D:0},aj:{A:{s:1,r:0},D:{s:1,r:0}},gl:{g:{},textura(){}}});
  for(const u of [.2,.7]){const e=f.campo(u,false).slice(),q=f.campo(u,true);assert.ok(e.some(v=>Math.abs(v)>1));e.forEach((v,i)=>assert.ok(Math.abs(v-q[i])<.01))}
});
test('A mudança ao vivo sai de instantes prontos e fica a menos de meio pixel da conta exata',()=>{
  const A=rosto(),D=rosto(12,1.02,.05),f=Object.create(X.Filme.prototype);Object.assign(f,{c:{olho:{A:[540,880],D:[540,880]},esc:440},R:{A:{l:300,o:[500,600],lm:A},D:{l:306,o:[512,600],lm:D}},nivel:{A:0,D:0},aj:{A:{s:1,r:0},D:{s:1,r:0}},sobeCampo(){}});f.passos();
  for(const u of [.03,.22,.5,.78,.97]){const e=f.campo(u).slice(),m=f.mistura(u);e.forEach((v,i)=>assert.ok(Math.abs(v-m[i])<.5,u+' '+(v-m[i])))}
  assert.match(motor,/if\(c\.morph&&!c\.evo\)this\.passos\(\)/);assert.match(motor,/leve\?this\.mistura\(u\):this\.campo\(u\)/);
});
test('A mudança do rosto usa a curva do zoom e dura 20% mais que no 149',()=>{   // Caio, 27/12/2026 17:49
  const T=X.CENAS.foco.tempo,at=v=>{for(let i=0;i<20000;i++)if(X.bate(i/4000,...T.muda)>=v)return i/4000};assert.ok(Math.abs((at(.98)-at(.02))/.3065-1.2)<.02,String(at(.98)-at(.02)));assert.ok(T.muda[0]>T.fecha[1]);
  const fx=Object.create(X.Filme.prototype).parada.call({c:{tempo:T}});assert.ok(fx>T.fecha[1]&&fx<T.muda[0]);
});
test('Os outros modos usam a mesma aceleração, e a Transversal fica como era',()=>{   // Caio, 27/12/2026 17:53
  for(const s of ['bate(tv,...TE.perto)','(this.c.foco?bate:seda)(tv,...T.muda)','bate(tv,...c.tempo.sobe)','quin(t,PX.t0,PX.t0+PX.dura)'])assert.ok(motor.includes(s),s);
  const fim=(c,p)=>{for(let i=0;i<20000;i++)if(c(i/4000,...p)>=.98)return i/4000},C=X.CENAS;for(const m of ['espectral','detalhe'])assert.ok(Math.abs(fim(X.bate,C[m].tempo.sobe)-C[m].tempo.pulso)<.08,'os rostos chegam e o pulso sai');
  assert.deepEqual(C.classica.tempo.anel,C.classica.tempo.perto);
});
test('De frente, a janela de pele fica entre o nariz e o contorno do rosto, com a mesma medida nas duas fotos',()=>{
  const i=html.indexOf('function bochechaDeFrente('),j=html.indexOf('// Caio 25/12/2026 01:13',i),spot=new Function(html.slice(i,j)+';return lupaSpot')();
  const it=(raio,dx=0,torto=0)=>({w:1000,h:1400,pyr:{pts:[{x:.4+dx,y:.4},{x:.6+dx,y:.4},{x:.5+dx,y:.5},{x:.5+dx,y:.6}],oval:[...Array(21)].map((_,k)=>{const a=Math.PI*(k/20)*(1-torto);return {x:.5+dx+raio*Math.cos(a),y:.36+.36*Math.sin(a)}})}});
  for(const asp of [1.18,3.2])for(const raio of [.2,.24,.3])for(const ei of [0,1])for(const torto of [0,.12]){const z=spot(it(raio,0,torto),asp,ei,true),dir=ei?1:-1,dentro=z.x-dir*z.w/2,fora=z.x+dir*z.w/2;
    assert.ok(z.frac>0);assert.ok((dentro-500)*dir>40,'longe do meio do nariz');for(const y of [z.y-z.w/asp/2,z.y+z.w/asp/2]){const s=(y/1400-.36)/.36,lim=500+dir*1000*raio*Math.sqrt(1-Math.min(1,s*s));assert.ok((lim-fora)*dir>0||torto,'dentro do contorno')}}
  const a=spot(it(.2),1.18,1,true),b=spot(it(.3),1.18,1,true,a.frac);assert.ok(Math.abs(a.w-b.w)<1);
});
// Caio, 28/12/2026 01:01
const filme=(foco,vista='frente')=>{const f=Object.create(X.Filme.prototype),c={...X.CENAS.foco,tempo:JSON.parse(JSON.stringify(X.CENAS.foco.tempo)),olho:{A:[540,880],D:[540,880]}};Object.assign(f,{c,vista,foco,R:{A:{lm:rosto(),l:300},D:{lm:rosto(12),l:300}},K:{A:{s:1.4,g:0},D:{s:1.4,g:0}}});f.temposFoco(c);return f};
const tres=modo=>({modo,i:0,lista:[{x:.3,y:.3,r:.3},{x:-.2,y:.6,r:.24},{x:.4,y:.7,r:.2}]});
test('De frente aparece uma luz só, na foto e no vídeo',()=>{
  assert.match(motor,/lz2:\[0,0,0,0\],lzp:/);assert.doesNotMatch(html,/focoDois|Dois lados/);assert.doesNotMatch(motor,/dois!==false|\[1,-1\]\.map|\[1,-1\]:/);
});
test('Um foco só guarda os tempos aprovados',()=>{const f=filme({x:.3,y:.3,r:.3});assert.deepEqual(f.c.tempo,X.CENAS.foco.tempo);assert.equal(f.c.dura,6.1);assert.equal(f.lente(3).luz,1)});
test('Vários focos: muda parado em cada um, volta ao Antes no caminho e termina no Depois',()=>{
  const f=filme(tres('cada')),T=f.c.tempo;assert.equal(T.anda.length,2);assert.equal(T.paradas.length,3);
  T.paradas.forEach((t,i)=>{assert.ok(f.mudou(t)<.01,'chega no Antes');const q=f.lente(t);assert.equal(q.i,i);assert.equal(q.k,0);assert.equal(q.luz,1);assert.ok(f.mudou(t+1.2)>.99,'mudou parado');assert.equal(f.focoEm(t),i)});
  for(const [a,b] of T.anda){assert.ok(f.lente((a+b)/2).luz<.6,'escurece no caminho');assert.ok(f.mudou(b)<.001,'chega já no Antes')}
  assert.equal(f.mudou(f.c.dura),1);assert.ok(T.abre[0]>=Math.max(...T.trocas.map(q=>q.t[1])));assert.ok(Math.max(...Object.values(T).flat().filter(Number.isFinite))<=f.c.dura-.6);
});
test('Vários focos, mudando no fim: passa por todos no Antes e muda com o rosto aberto',()=>{
  const f=filme(tres('fim')),T=f.c.tempo;for(let t=0;t<=T.abre[0];t+=.05)assert.equal(f.mudou(t),0);assert.equal(T.trocas.length,1);assert.ok(X.golpe(T.trocas[0].t[0],...T.abre)>.95);assert.equal(f.mudou(f.c.dura),1);
});
test('Foco novo não nasce em cima dos outros',()=>{const lm=rosto();let L=[{x:.3,y:.3,r:.3}];for(let i=0;i<2;i++)L.push(F.outro(lm,L));for(let i=0;i<L.length;i++)for(let j=0;j<i;j++)assert.ok(Math.hypot(L[i].x-L[j].x,L[i].y-L[j].y)>.1)});
