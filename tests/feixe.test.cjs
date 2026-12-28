const assert=require('node:assert/strict'),{test}=require('node:test'),fs=require('node:fs');
const F=require('../feixe.js'),cena=n=>({...F.BASE,...F.CENAS[n],nome:n});
const perto=(a,b,e=1e-6)=>assert.ok(Math.abs(a-b)<e,a+' ≠ '+b);
test('A lâmina de luz só avança, nunca volta, em todas as composições',()=>{
 for(const n of Object.keys(F.CENAS)){let b=-1e9;for(let t=0;t<2.6;t+=1/60){const e=F.estado(t,cena(n));assert.ok(e.b>=b-1e-9,n+' voltou em '+t.toFixed(2));b=e.b}}
});
test('A luz se apaga e a frente toma a cena inteira antes das legendas finais',()=>{
 for(const n of Object.keys(F.CENAS)){const c=cena(n),e=F.estado(2.6+c.mais,c);assert.equal(e.vivo,false,n);assert.ok(e.frente>900,n)}
});
test('A direção da luz, a da lâmina e a da passagem são perpendiculares entre si',()=>{
 for(const n of Object.keys(F.CENAS)){const {D,N,V}=F.geometria(cena(n)),d=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];for(const v of [D,N,V])perto(d(v,v),1);perto(d(D,N),0);perto(d(D,V),0);perto(d(N,V),0)}
});
test('A luz tem cor nas beiradas e nunca sai vazia no meio da passagem',()=>{
 const c=cena('A-45'),o=new Float32Array(800*F.NV*3);F.lente(F.estado(1,c),c,800,420,o);let s=[0,0,0],dif=0;for(let i=0;i<o.length;i+=3){for(let k=0;k<3;k++){assert.ok(Number.isFinite(o[i+k])&&o[i+k]>=0);s[k]+=o[i+k]}dif=Math.max(dif,Math.abs(o[i]-o[i+2]))}
 assert.ok(s.every(v=>v>0));assert.ok(dif>.05);
});
test('Data da legenda sai em português e some quando não existe',()=>{assert.equal(F.dataDe('2026-03-14'),'14 MAR 2026');assert.equal(F.dataDe(''),'');assert.equal(F.dataDe(undefined),'')});
test('O módulo entra no pacote sem internet e na página, e o botão não troca os modos que já existem',()=>{
 const html=fs.readFileSync(require.resolve('../index.html'),'utf8');assert.match(fs.readFileSync(require.resolve('../sw.js'),'utf8'),/"feixe.js"/);assert.match(html,/<script src="feixe.js">/);for(const m of ['classico','espectral','galeria','detalhe','morph'])assert.match(html,new RegExp("'"+m+"'"));
 for(const id of ['feixeTop','feixeBottom','fxFoto','fxVideo'])assert.match(html,new RegExp('id="'+id+'"'));
});
test('Lado a lado: cada rosto no centro da sua coluna, olhos na mesma linha e mesmo tamanho, com qualquer cabelo',()=>{
 const cab=(esq,dir)=>{const gw=160,gh=200,a=new Float32Array(gw*gh),f=new Float32Array(gw*gh);for(let y=0;y<gh;y++)for(let x=0;x<gw;x++){const u=x-80,l=u<0?esq:dir;if((u/l)**2+((y-90)/80)**2<1)a[y*gw+x]=1;if((u/40)**2+((y-105)/50)**2<1)f[y*gw+x]=1}
  const lm=Array.from({length:468},()=>[80,100,0]);lm[234]=[40,100,0];lm[454]=[120,100,0];return new F.Sil({gw,gh,kg:1,l:90,lm,o:[80,70],sil:{a,f,p:f,c:a}},0)};
 for(const m of ['espectral','detalhe'])for(const v of ['frente','45','perfil'])for(const [a,d] of [[cab(50,50),cab(50,50)],[cab(46,70),cab(74,48)]]){const c=F.enquadra(m,a,d,v==='frente',v);assert.equal(c.olho.A[1],c.olho.D[1]);assert.ok(c.olho.A[1]+c.esc<=c.queixo,m+v);assert.ok(c.pv.every(Number.isFinite));assert.equal(c.rol===0,v==='frente',v);if(v==='frente')assert.ok(Math.abs(c.olho.A[0]-288)<2&&Math.abs(c.olho.D[0]-792)<2,JSON.stringify(c.olho))}
 // Clássica de perto: cada rosto na sua metade, mesmo tamanho, olhos na mesma linha, sem encolher em relação à abertura
 for(const v of ['frente','45','perfil']){const c=F.enquadra('classica',cab(50,50),cab(46,54),v==='frente',v),P=c.perto;assert.equal(P.olho.A[1],P.olho.D[1]);assert.ok(P.olho.A[0]<540&&P.olho.D[0]>540);assert.ok(P.esc>=c.esc*.98,v+P.esc);assert.ok(P.faixa.A[1]<=560&&P.faixa.D[0]>=520)}
 // Morph: um rosto só, os dois no mesmo ponto e do mesmo tamanho
 for(const v of ['frente','45','perfil']){const c=F.enquadra('morph',cab(50,50),cab(46,60),v==='frente',v);assert.deepEqual(c.olho.A,c.olho.D);assert.equal(c.so,'A')}
});
test('O Feixe herda o ponto, o zoom e o giro da lupa escolhida na montagem',()=>{
 const html=fs.readFileSync(require.resolve('../index.html'),'utf8'),i=html.indexOf('const fxLupa = '),cod=html.slice(i,html.indexOf('\n',i)).replace('const fxLupa =','return');
 const f=(layout,rects)=>new Function('opts','lupaRects',cod)({layout},rects),q=[{side:'A',cx:.4,cy:.5,k:2,iw:1500,giro:.1}];
 assert.deepEqual(f('espectral',q)('A'),{x:.4,y:.5,s:750,giro:.1});assert.ok(!f('espectral',q)('D'));assert.ok(!f('classico',q)('A'));
});
test('Espectral: os rostos começam no centro, esperam a luz passar e pousam no lugar da foto sem voltar',()=>{
 const c={sobe:F.CENAS.espectral.sobe,tempo:F.CENAS.espectral.tempo,pousa:{A:[288,716],D:[791,716]},olho:{}},em=t=>{F.Filme.prototype.pousa.call({c},t);return c.olho.A[1]};
 assert.equal(em(0),870);assert.ok(870-em(.95)<1,'parados enquanto a luz passa');assert.equal(em(2.2),716);assert.equal(em(5),716);let y=1e9;for(let t=0;t<3;t+=1/60){const n=em(t);assert.ok(n<=y+1e-9);y=n}
});
test('O acontecimento de cada modo vem antes ou junto do anel, nunca disputando com ele',()=>{
 const T=n=>F.CENAS[n].tempo;for(const n of ['espectral','detalhe']){assert.equal(T(n).pulso,2);assert.ok(T(n).anel[0]<T(n).pulso)}
 {const [a,b]=T('morph').muda,at=(c,v,p)=>{for(let i=0;i<20000;i++)if(c(i/4000,...p)>=v)return i/4000};assert.ok(at(F.golpe,.02,T('morph').anel)>=at(F.seda,.98,[a,b]),'o anel do Morph espera o rosto mudar');{const v=at(F.seda,.98,[a,b])-at(F.seda,.02,[a,b]);assert.ok(v>.54&&v<.61,'entre a primeira versão (0,66) e a que assustava (0,46): '+v);let ac=0,fr=0,p=0;for(let i=1;i<=2000;i++){const w=(F.seda(i/2000,0,1)-F.seda((i-1)/2000,0,1))*2000/(b-a),q=(w-p)*2000/(b-a);ac=Math.max(ac,q);fr=Math.min(fr,q);p=w}assert.ok(-fr<9&&-fr<ac,'pousa mais devagar do que sai')}}assert.equal(T('classica').anel[0],T('classica').perto[0],'na Clássica a câmera e o anel saem juntos');assert.ok(Math.abs(T('classica').anel[1]-T('classica').perto[1])<=.2);
 for(const n of ['espectral','detalhe','classica','morph'])for(const [k,v] of Object.entries(T(n)))if(Array.isArray(v))assert.ok(v[1]>v[0]&&v[1]<=4,n+' '+k);
});
test('Um pulso só, com rastro, e a Transversal sem anel nem pulso',()=>{
 const cod=fs.readFileSync(require.resolve('../feixe.js'),'utf8');assert.match(cod,/pu:JN\?\(tv-TE\.pulso\)\/\.8:0/);assert.match(cod,/for\(int s=0;s<7;s\+\+\)/);
 for(const n of Object.keys(F.CENAS))assert.equal(!!F.CENAS[n].foto,!/^[AB]-/.test(n),n);
});

test('Detalhe: faixas quase coladas, dentro da área livre, com o Antes em cima (Caio 27/12/2026 12:15)',()=>{const [a,d]=F.CENAS.detalhe.janelas.caixas;assert.equal(a.h,d.h);assert.ok(d.y-(a.y+a.h)<=12&&d.y>a.y+a.h);assert.ok(d.y+d.h+40<F.CENAS.detalhe.seloY-24);
 const cod=fs.readFileSync(require.resolve('../feixe.js'),'utf8');assert.match(cod,/larga&&j\.k==='A'\?j\.y-22/)});
