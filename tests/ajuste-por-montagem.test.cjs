const test=require('node:test'),assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs');
const html=fs.readFileSync(require.resolve('../index.html'),'utf8'),vao=fs.readFileSync(require.resolve('../vao.css'),'utf8');
const corta=(a,b)=>{const i=html.indexOf(a),j=html.indexOf(b,i);assert.ok(i>=0&&j>i,a);return html.slice(i,j);};
function monta(layout,A,D,narizX=.3){
  const it={pyr:{pts:[{x:.4},{x:.5},{x:narizX},{x:.4}]},w:1000,h:1000};
  const c={W:1080,opts:{layout},sel:{A:0,D:0},items:{A:[it],D:[it]},tf:{A,D},ehClassica:k=>!k||k==='classico'||k==='foco',T0:()=>({s:1,dx:0,dy:0,r:0}),place:()=>({ax:450,k0:1}),displayTf:t=>t.b?{s:t.s/t.b.s,dx:t.dx-t.b.dx,dy:t.dy-t.b.dy,r:t.r}:t,syncSliders(){}};
  vm.createContext(c);vm.runInContext(corta('const donaDe','function encaixaSeCru')+';this.roda=ajusteDaMontagem',c);c.vai=k=>{c.opts.layout=k;c.roda();};return c;
}
const z=(o={})=>({s:1,dx:0,dy:0,r:0,...o});
test('Posição, zoom e corte da Clássica não passam para as outras montagens, e voltam iguais',()=>{
  const c=monta('classico',z({s:1.4,dx:-60,dy:80,r:3,cut:120}),z({s:1.4,dx:50}));c.roda();
  for(const k of ['espectral','galeria','detalhe','morph']){c.vai(k);const {s,dx,dy,r,cut}=c.tf.A;assert.deepEqual([s,dx,dy,r,cut],[1,0,0,3,undefined],k);}
  c.vai('foco');assert.equal(c.tf.A.cut,120);c.vai('classico');assert.deepEqual([c.tf.A.s,c.tf.A.dx,c.tf.A.dy,c.tf.A.cut],[1.4,-60,80,120]);
});
test('O ajuste feito em cada montagem fica nela',()=>{
  const c=monta('galeria',z(),z());c.roda();c.tf.D.dy=-90;c.vai('espectral');assert.equal(c.tf.D.dy,0);c.vai('galeria');assert.equal(c.tf.D.dy,-90);
});
test('Montagem antiga: ajuste legítimo continua; o que veio da Clássica e tira o nariz da tela volta para ela',()=>{
  let c=monta('galeria',z({dx:20,dy:-30}),z());c.roda();assert.equal(c.tf.A.dx,20);
  c=monta('galeria',z({dx:-260}),z());c.roda();assert.equal(c.tf.A.dx,0);assert.equal(c.tf.A.por.classico.dx,-260);
  c=monta('morph',z({cut:90}),z({s:1.5}));c.roda();assert.equal(c.tf.D.s,1);assert.equal(c.tf.D.por.classico.s,1.5);
});
test('O vídeo abre em qualquer composição na primeira vez, com a barra no início',()=>{
  assert.match(html,/parar: false, dias: \[\], aj: null \}/);assert.doesNotMatch(html,/: Fx\.dias\)\.some/);
  assert.match(html,/hidden = false; fxProgresso\(0, 1\);\s+let fotos = null; try \{\s+fxBotoes\(\)/);
});
test('Aviso de erro some sozinho; foto presa abaixo dos ângulos; fundo sem faixa preta',()=>{
  assert.match(html,/some = setTimeout\(function \(\) \{ if \(aviso\)/);assert.match(html,/'--comparison-top', `\$\{headerHeight\}px`/);
  assert.match(vao,/body:not\(\.x\)\{background:#151619 linear-gradient/);assert.match(vao,/\[aria-label=Montagem\] button\{font-size:clamp\(10px,3\.1vw,13\.5px\)/);
});
test('Botões do topo começam abaixo da sombra que o iPhone põe sob a barra de status, com cor lisa atrás do relógio',()=>{
  assert.match(vao,/--sombra:min\(34px,/);for(const q of ['#feixe','.exTop','.camtop'])assert.ok(new RegExp(q.replace('.','\\.')+'\\{[^}]*padding-top:[^}]*var\\(--sombra\\)').test(vao),q);
  assert.match(vao,/body\[data-screen=edit\] #top\{background:#1a1b1f\}/);
});
