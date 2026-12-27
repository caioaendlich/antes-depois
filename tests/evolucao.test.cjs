const test=require('node:test'),assert=require('node:assert/strict'),fs=require('fs'),path=require('path');
const X=require('../feixe.js'),html=fs.readFileSync(path.join(__dirname,'../index.html'),'utf8'),motor=fs.readFileSync(path.join(__dirname,'../feixe.js'),'utf8');
const filme=(n,dias=[],esp=false)=>{const f=Object.create(X.Filme.prototype),c={evo:{...X.CENAS.evolucao.evo},tempo:{...X.CENAS.evolucao.tempo},rol:0,pv:[.6,770,700,740]};f.meio=Array(n-2).fill({});f.par=Array(n).fill({});f.c=c;f.dias=dias;f.esp=esp;f.tempos(c);return f};
test('Cada data tem a sua mudança, uma depois da outra, com tempo parado para olhar',()=>{
  for(const n of [2,3,5,8]){const f=filme(n),M=f.c.tempo.mudas;assert.equal(M.length,n-1);for(let i=1;i<M.length;i++)assert.ok(M[i][0]-M[i-1][1]>.8);
    for(let i=0;i<n-1;i++){assert.deepEqual(f.passo(M[i][1]+.4),[i,1]);assert.equal(f.passo(M[i][0]+.001)[0],i)}assert.ok(f.c.tempo.anel[0]>M[n-2][1]+.7);assert.ok(f.c.dura>=f.c.tempo.anel[1]+.6)}
});
test('A distância entre os pontos é a do tempo que passou, e sem data eles ficam iguais',()=>{
  const f=filme(4,['2025-01-01','2025-01-31','2025-03-02','2025-05-01']),p=f.marcas(),d=p.slice(1).map((v,i)=>v-p[i]);assert.ok(Math.abs(d[0]-d[1])<1e-6&&Math.abs(d[2]/d[0]-2)<1e-6);
  const s=filme(4).marcas(),e=s.slice(1).map((v,i)=>v-s[i]);assert.ok(Math.abs(e[0]-e[1])<1e-6&&Math.abs(e[1]-e[2])<1e-6);
  const j=filme(5,['2025-01-01','2025-01-02','2025-01-03','2025-01-04','2026-01-01']).marcas();for(let i=1;i<5;i++)assert.ok(j[i]-j[i-1]>.02,'datas coladas não se sobrepõem');
});
test('A luz para em cada data e o anel fecha inteiro no fim',()=>{
  for(const esp of [false,true]){const f=filme(4,[],esp),p=f.marcas(),M=f.c.tempo.mudas;M.forEach((m,i)=>{const l=f.luzEvo(m[1]+.3);assert.ok(Math.abs(l[1]-p[i+1])<1e-6);assert.equal(l[2],1)});const z=f.luzEvo(f.c.dura);assert.ok(z[0]<-1.07&&z[1]>1.08&&z[2]===0);assert.equal(z[3],esp?-1:1)}
  const [x,y]=filme(3).noAnel(0);assert.ok(Math.abs(x-540)<1e-6&&y>200&&y<500);
});
test('Evolução está nos modos, pede as fotos do meio e guarda no caso',()=>{
  for(const t of ['data-m="evolucao"','id="lyE"','id="fxEvo"','id="fileEvo"',"case 'evolucao': return layout","meio: Fx.modo === 'evolucao' ? evoPoe : null"])assert.ok(html.includes(t),t);
  assert.match(html,/evo:\{par:null,ids:\(edit\.opts\.evo\.ids\|\|\[\]\)\.map\(m\)/);assert.match(motor,/if\(c\.evo\)this\.fila\(prepara\);else for\(const k of 'AD'\)prepara\(k\)/);
  assert.ok(html.indexOf('evoPronta = new Map')>0&&/function fxSolta\(\) \{ evoPronta\.clear\(\)/.test(html));
});
test('Luz orbitando: uma volta por data, o aro pende e volta ao eixo, e termina igual ao aro parado',()=>{
  const f=filme(4);f.c={...X.CENAS.orbita,evo:{...X.CENAS.orbita.evo},tempo:{...X.CENAS.orbita.tempo},rol:0,pv:[.6,770,700,740]};f.tempos(f.c);const M=f.c.tempo.mudas,L=M.map(m=>f.gira(m[1]+1.2).og[0]/(2*Math.PI));
  L.forEach((v,i)=>i&&assert.ok(v-L[i-1]>.9&&v-L[i-1]<1.1));let a=-1,pende=0;for(let t=0;t<=f.c.dura;t+=1/60){const g=f.gira(t);assert.ok(g.og[0]>=a-1e-9);a=g.og[0];pende=Math.max(pende,Math.abs(g.og[3]))}assert.ok(pende>.12);
  const z=f.gira(f.c.dura);assert.equal(z.og[1],0);assert.ok(Math.abs(z.og[3])<1e-9&&Math.abs(z.rol)<1e-9&&Math.abs(z.pv[2]-700)<1e-6);
  for(const n of ['morph','foco','evolucao']){const g=Object.create(X.Filme.prototype);g.c=X.CENAS[n];assert.equal(g.gira(1),null)}assert.ok(html.includes('id="evoArco"'));
});
