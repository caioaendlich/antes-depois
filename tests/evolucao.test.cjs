const test=require('node:test'),assert=require('node:assert/strict'),fs=require('fs'),path=require('path');
const X=require('../feixe.js'),html=fs.readFileSync(path.join(__dirname,'../index.html'),'utf8'),motor=fs.readFileSync(path.join(__dirname,'../feixe.js'),'utf8');
const filme=(n,dias=[],esp=false)=>{const f=Object.create(X.Filme.prototype),c={evo:{...X.CENAS.evolucao.evo},tempo:{...X.CENAS.evolucao.tempo},rol:0,pv:[.6,770,700,740]};f.meio=Array(n-2).fill({});f.par=Array(n).fill({});f.c=c;f.dias=dias;f.esp=esp;f.tempos(c);return f};
test('Cada data tem a sua mudança, com tempo parado para olhar, e o arco fecha junto com a chegada no Depois',()=>{
  for(const n of [2,3,5,8]){const f=filme(n),M=f.c.tempo.mudas,T=f.c.tempo;assert.equal(M.length,n-1);for(let i=1;i<M.length;i++)assert.ok(M[i][0]-M[i-1][1]>.8);
    for(let i=0;i<n-1;i++){assert.deepEqual(f.passo(M[i][1]+.4),[i,1]);assert.equal(f.passo(M[i][0]+.001)[0],i)}
    const [a,b]=M[n-2];assert.ok(T.anel[0]>a&&T.anel[0]<b,'o arco começa a fechar durante a última mudança');assert.ok(n<3||T.anel[0]>M[n-3][1]);assert.ok(f.c.dura>=T.anel[1]+1.4)}
});
test('Há uma estrela para cada foto antes do Depois, com a mesma distância entre elas e centralizadas, seja qual for a data',()=>{
  for(const esp of [false,true])for(const cena of ['evolucao','orbita'])for(const n of [2,3,4,5,8]){const f=filme(n,['2025-01-01','2025-01-05','2025-06-01','2026-01-01','2026-01-02','2026-05-01','2026-08-01','2026-09-01'].slice(0,n),esp);f.c.evo={...X.CENAS[cena].evo};f.mk=null;
    const x=f.marcas().map(a=>(f.c.evo.orbita?f.noAro(a):f.noAnel(esp?-a:a))[0]).map(v=>esp?1080-v:v);assert.equal(x.length,n-1);x.forEach((v,i)=>assert.ok(Math.abs(v+x[x.length-1-i]-1080)<.5,'centralizadas'));for(let i=2;i<x.length;i++)assert.ok(Math.abs((x[i]-x[i-1])-(x[1]-x[0]))<.5,'mesma distância')}
});
test('Arco se fechando: a luz para em cada estrela e a ponta dela dá a volta até encontrar o começo',()=>{
  for(const esp of [false,true]){const f=filme(4,[],esp),p=f.marcas(),M=f.c.tempo.mudas;for(let i=0;i<2;i++){const l=f.luzEvo(M[i][1]+.3);assert.ok(Math.abs(l[1]-p[i+1])<1e-6);assert.equal(l[2],1)}
    const z=f.luzEvo(f.c.dura);assert.ok(z[1]-z[0]>2.12,'sem emenda aberta');assert.equal(z[2],0);assert.equal(z[3],esp?-1:1)}
  assert.match(motor,/max\(trecho\(a\),max\(trecho\(a-2\.\),trecho\(a\+2\.\)\)\)/);
});
test('Evolução está nos modos, pede as fotos do meio e guarda no caso',()=>{
  for(const t of ['data-m="evolucao"','id="lyE"','id="fxEvo"','escolheFotos(evoImporta)',"case 'evolucao': return layout","meio: Fx.modo === 'evolucao' ? evoPoe : null"])assert.ok(html.includes(t),t);
  assert.match(html,/evo:\{par:null,ids:\(edit\.opts\.evo\.ids\|\|\[\]\)\.map\(m\)/);assert.match(motor,/if\(c\.evo\)this\.fila\(prepara\);else for\(const k of 'AD'\)prepara\(k\)/);
  assert.ok(html.indexOf('evoPronta = new Map')>0&&/function fxSolta\(guarda\) \{[\s\S]{0,420}?\n  evoPronta\.clear\(\)/.test(html)&&/function fxDescarta\(\) \{[^\n]*evoPronta\.clear\(\)/.test(html));
});
test('Aro completo: a luz anda de estrela em estrela com o topo do disco junto, e só no Depois dá a volta e volta ao centro',()=>{
  for(const esp of [false,true])for(const rol of [0,.14,-.14]){const f=filme(4,[],esp);f.c={...X.CENAS.orbita,evo:{...X.CENAS.orbita.evo},tempo:{...X.CENAS.orbita.tempo},rol,pv:[.6,770,700,740]};f.tempos(f.c);const M=f.c.tempo.mudas,p=f.marcas();
    assert.equal(p.length,3);for(let i=0;i<2;i++){const g=f.gira(M[i][1]+.62);assert.ok(Math.abs(g.og[0]-p[i+1])<1e-3);assert.ok(p[i+1]-p[i]<1,'anda pouco')}
    let a=-9,w=null;for(let t=0;t<=f.c.dura;t+=1/60){const g=f.gira(t);assert.ok(g.og[0]>=a-1e-9);a=g.og[0];if(w!==null)assert.ok(Math.abs(g.og[3]-w)<.03,'inclina sem pulo '+t);w=g.og[3]}
    if(!rol){const e=esp?-1:1;assert.ok(f.gira(1.8).og[3]*e>.05&&f.gira(M[1][1]+.62).og[3]*e<-.05,'o topo acompanha a luz')}
    const z=f.gira(f.c.dura);assert.ok(Math.abs(z.og[0]-2*Math.PI)<1e-6);assert.equal(z.og[1],0);assert.ok(Math.abs(z.og[3])<1e-9&&Math.abs(z.pv[2]-700)<1e-6)}
  for(const n of ['morph','foco','evolucao']){const g=Object.create(X.Filme.prototype);g.c=X.CENAS[n];assert.equal(g.gira(1),null)}
  assert.ok(html.indexOf('data-a="fecha"')<html.indexOf('data-a="orbita"')&&html.includes("opts.evoArco === 'orbita' ? 'orbita' : 'fecha'"));
});
