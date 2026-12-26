const test=require('node:test'),assert=require('node:assert/strict'),vm=require('node:vm');
const {cleanMask}=require('../mask-refinement.js');
const html=require('node:fs').readFileSync(require.resolve('../index.html'),'utf8');
const corta=(a,b)=>{const i=html.indexOf(a),j=html.indexOf(b,i);assert.ok(i>=0&&j>i,a);return html.slice(i,j);};

test('Volta do cabelo sobre a parede fica aberta; furo dentro do rosto continua fechado',()=>{
  const N=128,m=new Uint8Array(N*N);for(let y=12;y<120;y++)m.fill(255,y*N+30,y*N+100);
  for(let y=20;y<26;y++)m.fill(0,y*N+60,y*N+66);     // volta no cabelo
  for(let y=70;y<76;y++)m.fill(0,y*N+60,y*N+66);     // falha na pele
  const fio=new Uint8Array(N*N),vao=new Uint8Array(N*N);fio.fill(255,0,50*N);for(let y=20;y<26;y++)vao.fill(255,y*N+60,y*N+66);
  const out=cleanMask(m,N,{fio,vao});
  assert.equal(out[22*N+62],0);assert.equal(out[72*N+62],255);
  assert.equal(cleanMask(m,N)[22*N+62],255);
});

const mede=(pele,topo=-300,queixo=260)=>({pele,topo,queixo,cab:pele});
function monta(vira=[0,0],frontal=true){
  const c={W:1080,H:1920,COL:{A:274.32,D:805.68},EYE_Y:825.6,opts:{fade:.8},protoTitle:()=>c.tit,tit:false,poseTurn:()=>0,classicFrontal:()=>frontal,faceTurn:i=>i.v,tf:{A:{s:1,dx:0,dy:0,r:0},D:{s:1,dx:0,dy:0,r:0}},sel:{A:0,D:0},syncSliders(){},med:{A:mede([-170,170]),D:mede([-190,180])}};
  const it=(id,v)=>({id,v,cut:1,partes:1,pyr:1,_cutVer:1});c.items={A:[it('a',vira[0])],D:[it('d',vira[1])]};
  vm.createContext(c);vm.runInContext(corta('const ENCAIXE','function medeRosto')+corta('function encaixeClassico','// posição inicial: com os pontos')+';function medeRosto(i,s){return med[s]};this.roda=encaixaSeCru;this.em=emendaEm',c);return c;
}
const borda=(c,s,i)=>c.COL[s]+c.tf[s].dx+c.med[s].pele[i]*c.tf[s].s;

test('De frente: mesma escala, olhos na mesma linha, pele dentro do quadro e fora da emenda',()=>{
  const c=monta();c.roda();const {A,D}=c.tf;
  assert.equal(A.s,D.s);assert.equal(A.dy,D.dy);assert.ok(A.s>1);
  assert.ok(borda(c,'A',0)>=19&&borda(c,'A',1)<=540&&borda(c,'D',0)>=540&&borda(c,'D',1)<=1063);
  assert.equal(c.em(A,'A').x,540);assert.equal(c.em(D,'D').x,540);
});
test('Virados para o mesmo lado: rostos vizinhos, sem sobrepor pele, e o de trás se dissolve antes',()=>{
  for(const v of [[.6,.5],[-.6,-.5],[.6,0]]){const c=monta(v,false);c.roda();
    const vao=borda(c,'D',0)-borda(c,'A',1);assert.ok(vao>=29&&vao<=31);assert.ok(borda(c,'A',0)>=29&&borda(c,'D',1)<=1051);
    assert.equal([c.tf.A.b.corte,c.tf.D.b.corte].filter(Boolean).length,1);assert.ok((c.tf.A.b.corte||c.tf.D.b.corte).fe>=40);}
});
test('Ajuste na mão nunca é desfeito; posição automática antiga é refeita',()=>{
  const c=monta();c.tf.A={s:1.2,dx:14,dy:3,r:0};c.roda();assert.deepEqual({...c.tf.A},{s:1.2,dx:14,dy:3,r:0});assert.ok(c.tf.D.b);
  const v=monta();v.tf.A={s:.9,dx:5,dy:6,r:0,b:{s:.9,dx:5,dy:6}};v.roda();assert.equal(v.tf.A.b.v,2);assert.notEqual(v.tf.A.s,.9);
  const m=monta();m.roda();m.tf.A.dx+=9;const x=m.tf.A.dx;m.tit=true;m.roda();assert.equal(m.tf.A.dx,x);
});
test('Ao arrastar, a emenda acompanha a foto e não corta a pele',()=>{
  const c=monta();c.roda();c.tf.A.dx+=80;assert.ok(borda(c,'A',1)<=c.em(c.tf.A,'A').x);
  c.tf.A.dx-=200;assert.equal(c.em(c.tf.A,'A').x,540);c.tf.A.s*=1.4;c.tf.A.dx+=120;assert.ok(borda(c,'A',1)<=c.em(c.tf.A,'A').x+.5);
});
