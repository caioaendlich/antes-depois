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
test('Lado a lado: margens iguais, sem sobra de um lado só, e nenhuma cabeça cobre o rosto da outra',()=>{
 const cab=(cx,larg)=>{const gw=120,gh=200,a=new Float32Array(gw*gh),f=new Float32Array(gw*gh);for(let y=0;y<gh;y++)for(let x=0;x<gw;x++){if(((x-cx)/larg)**2+((y-90)/80)**2<1)a[y*gw+x]=1;if(((x-60)/28)**2+((y-100)/50)**2<1)f[y*gw+x]=1}return new F.Sil({gw,gh,kg:1,o:[60,70],sil:{a,f,c:a}},0)};
 const A=cab(60,34),D=cab(48,46),c=F.enquadra('espectral',A,D);
 const la=c.olho.A[0]-34*c.esc/90,rd=c.olho.D[0]+(48+46-60)*c.esc/90;assert.ok(Math.abs(la-(1080-rd))<24,la+' e '+(1080-rd));assert.ok(c.olho.D[0]-c.olho.A[0]>200);
});
test('O Feixe herda o ponto, o zoom e o giro da lupa escolhida na montagem',()=>{
 const html=fs.readFileSync(require.resolve('../index.html'),'utf8'),i=html.indexOf('const fxLupa = '),cod=html.slice(i,html.indexOf('\n',i)).replace('const fxLupa =','return');
 const f=(layout,rects)=>new Function('opts','lupaRects',cod)({layout},rects),q=[{side:'A',cx:.4,cy:.5,k:2,iw:1500,giro:.1}];
 assert.deepEqual(f('espectral',q)('A'),{x:.4,y:.5,s:750,giro:.1});assert.ok(!f('espectral',q)('D'));assert.ok(!f('classico',q)('A'));
});
