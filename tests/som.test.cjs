// Caio, 29/12/2026 09:40: opção de som no vídeo, curto e sutil, no compasso do que aparece na tela
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('fs'),path=require('path'),ler=n=>fs.readFileSync(path.join(__dirname,'..',n));
const S=require('../som.js'),X=require('../feixe.js'),html=ler('index.html').toString(),sw=ler('sw.js').toString();
const pedaco=(a,b)=>{const i=html.indexOf(a);assert.ok(i>0,a);return html.slice(i,html.indexOf(b,i))};
// o filme sem fotos: só tempos e geometria, que é o que o som lê
const filme=(nome,{olha,segue}={})=>{const c={...X.BASE,...JSON.parse(JSON.stringify(X.CENAS[nome])),nome},f=Object.assign(Object.create(X.Filme.prototype),{c,t0:.65,segue,focos:null,R:{A:{lm:[]}}});f.G=X.geometria(c);if(c.evo){f.meio=[{},{}];f.tempos(c)}if(olha&&X.OLHA[nome]){c.tempo.olha=X.OLHA[nome];c.dura=X.OLHA[nome][3]+1}f.dura=c.dura||(c.perto&&!c.foto?6.4:5.2);return f};
const TODOS=['espectral','detalhe','classica','morph','foco','evolucao','A-45','A-frontal','A-perfil','B-frontal'],tem=(p,n)=>p.eventos.filter(e=>e.som===n);
test('O arco se ouve com a mesma curva com que ele se acende na tela',()=>{for(let t=0;t<=1.0001;t+=.05){assert.ok(Math.abs(S.golpe(t,0,1)-X.golpe(t,0,1))<1e-9);assert.ok(Math.abs(S.bate(t,0,1)-X.bate(t,0,1))<1e-9)}});
test('A luz que passa tem som em todos os modos, no instante em que ela cruza a tela',()=>{
  for(const n of TODOS){const f=filme(n),r=f.roteiro(),p=S.partitura(r),N=f.G.N,b=X.estado(r.luz.centro+f.t0,f.c).b,meio=(1080*N[0]+1920*N[1])/2-f.G.U0;assert.ok(b>=meio&&b-meio<25,n+' '+(b-meio));assert.equal(p.eventos[0].som,'sopro',n);assert.ok(Math.abs(p.eventos[0].t-r.luz.centro-.08)<1e-9,n)}
});
test('O som anda para o mesmo lado que a luz, e fica no meio quando ela vem de cima',()=>{
  const p=(n,esp)=>{const f=filme(n);f.esp=esp;return f.roteiro().luz.pan};let q=p('espectral');assert.ok(q[0][1]<-.2&&q.at(-1)[1]>.5);q=p('espectral',true);assert.ok(q[0][1]>.2&&q.at(-1)[1]<-.5);assert.ok(p('B-frontal').every(v=>Math.abs(v[1])<1e-9));
});
test('O acorde só se completa uma vez por vídeo, e no Depois',()=>{
  for(const n of TODOS)for(const olha of [true,false]){const f=filme(n,{olha}),r=f.roteiro(),p=S.partitura(r),q=tem(p,'flor');assert.equal(q.length,1,n);assert.equal(p.eventos.filter(e=>e.t>q[0].t+.6).length,0,n+' nada compete com ele depois');
    if(r.olha)assert.ok(q[0].t>=r.olha[0]&&q[0].t<=r.olha[1],n+' entra enquanto o Antes escurece');if(r.morph)assert.ok(q[0].t>r.T.muda[0]&&q[0].t<r.T.muda[1]);if(r.evo){const m=r.T.mudas.at(-1);assert.ok(q[0].t>m[0]&&q[0].t<m[1]+.1)}}
});
test('Poucos pontos: no máximo três passagens e um acorde por gesto, tudo dentro do vídeo',()=>{
  for(const n of TODOS){const r=filme(n,{olha:true}).roteiro(),p=S.partitura(r);assert.ok(tem(p,'sopro').length<=3,n);assert.ok(p.eventos.length<=(r.evo?6:5),n);for(const e of p.eventos)assert.ok(e.t>0&&e.t<r.dura-.4,n+' '+e.som+' '+e.t);assert.ok(S.some(p,r.dura-.02)<.01,n+' acaba em silêncio');assert.ok(S.some(p,r.dura*.5)===1,n)}
});
test('Quando o Antes escurece o som recolhe, e volta com a luz',()=>{const p=S.partitura(filme('espectral',{olha:true}).roteiro());assert.equal(S.recolhe(p,3),0);assert.ok(S.recolhe(p,4.3)>.99);assert.ok(S.recolhe(p,5.8)<.01);assert.equal(S.recolhe(S.partitura(filme('morph').roteiro()),3),0)});
test('No vídeo contínuo os tempos contam do começo de cada trecho, e o acorde fica aberto até a última animação',()=>{
  for(const n of ['espectral','classica','morph']){const f=filme(n,{olha:true,segue:true}),de=f.entra(),ate=f.fimContinuo(false),r=f.roteiro(de,ate),p=S.partitura(r);assert.equal(r.ultima,false);assert.equal(r.olha,null);assert.equal(tem(p,'flor').length,0);assert.ok(tem(p,'vidro').length>0);assert.ok(p.cauda>0,'o fim encosta no começo da seguinte');assert.ok(Math.abs(r.dura-(ate-de))<1e-9);
    const inteiro=filme(n).roteiro();assert.ok(Math.abs(r.luz.centro-(inteiro.luz.centro-de))<.02,n);if(r.T.anel)assert.ok(Math.abs(r.T.anel[0]-(inteiro.T.anel[0]-de))<1e-9)}
});
test('As quatro peças estão no app, com a licença, e entram na cópia do aparelho',()=>{
  assert.ok(html.indexOf('src="som.js"')>html.indexOf('src="feixe.js"'));for(const n of ['som.js',...S.PECAS.map(k=>'som/'+k+'.flac')])assert.match(sw,new RegExp('const F=\\[[^\\]]*"'+n.replace('.','\\.')+'"'),n);let total=0;
  for(const k of S.PECAS){const b=ler('som/'+k+'.flac');total+=b.length;assert.equal(b.toString('latin1',0,4),'fLaC');const taxa=(b[18]<<12)|(b[19]<<4)|(b[20]>>4),lados=((b[20]>>1)&7)+1;assert.equal(taxa,S.SR);assert.equal(lados,2)}assert.ok(total<9e5,total);assert.match(ler('som/CREDITOS.txt').toString(),/CC0/);
});
test('Um botão só, e desligado o vídeo sai exatamente como antes',()=>{
  assert.equal((html.match(/id="fxSom"/g)||[]).length,1);const t=pedaco('function fxToca()','async function fxAbrir');assert.match(t,/comSom\(\) \? somMonta\(Fx\.f\.roteiro\(\)\)\.then\(vai\) : vai\(null\)/);
  const g=pedaco('async function animQuadroAQuadro','// abre o arquivo e ouve');assert.match(g,/\.\.\.\(som \? \{ audio: PrismaSom\.trilha\(som\) \} : \{\}\)/);assert.match(g,/som = alvo\.som && await/);assert.match(pedaco('const somMonta','async function somTroca'),/comSom\(\) \?/);
  assert.match(html,/Som\.on = localStorage\.getItem\('prisma\.som'\) === '1'/);
});
test('O que para a animação para o som também',()=>{assert.equal((html.match(/cancelAnimationFrame\(Fx\.raf\)/g)||[]).length,1);assert.match(html,/function fxPausa\(\) \{[^}]*cancelAnimationFrame\(Fx\.raf\); window\.PrismaSom\?\.para\(\); \}/)});
test('Um vídeo que devia ter som nunca sai mudo sem aviso',()=>{assert.match(pedaco('async function animQuadroAQuadro','// abre o arquivo e ouve'),/if \(som\) await somNoArquivo\(/);assert.match(pedaco('async function ctGrava','async function ctToca'),/if \(som\) await somNoArquivo\(/);assert.match(pedaco('async function somNoArquivo','// ----'),/throw new Error/)});
test('Vídeo pronto aparece com a imagem dele, e com som espera o toque',()=>{const m=pedaco('async function mostraPronto','function bindCard');assert.match(m,/e\.muted = !f\.som/);assert.match(m,/e\.loop = e\.autoplay = L\.length === 1 && !f\.som/);assert.match(m,/if \(f\.capa && \(L\.length > 1 \|\| f\.som\)\) e\.poster = f\.capa/);assert.match(pedaco('async function ctGrava','async function ctToca'),/partes\[i\]\.capa = fxMini\(\)/)});
