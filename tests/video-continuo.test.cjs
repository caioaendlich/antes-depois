// Caio, 28/12/2026 01:31: vídeo contínuo, automático só do ângulo escolhido, barras com alcance por montagem, desfazer em palavra
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('fs'),path=require('path');
const html=fs.readFileSync(path.join(__dirname,'../index.html'),'utf8'),motor=fs.readFileSync(path.join(__dirname,'../feixe.js'),'utf8'),X=require('../feixe.js');
const pedaco=(a,b)=>{const i=html.indexOf(a);assert.ok(i>0,a);return html.slice(i,html.indexOf(b,i))};
test('Nenhuma seta curva de desfazer, refazer ou repetir no app',()=>assert.doesNotMatch(html,/[↶↷↩↪↺↻⟲⟳]/));
const cena=(nome)=>{const c={...X.BASE,...JSON.parse(JSON.stringify(X.CENAS[nome]))},f=Object.create(X.Filme.prototype);return Object.assign(f,{c,t0:.65,dura:c.dura||(c.perto&&!c.foto?6.4:5.2),G:X.geometria(c)})};
test('A costura começa com a tela inteira na animação anterior e termina com ela toda na nova',()=>{
  for(const n of ['A-frontal','A-perfil','espectral','detalhe','classica','morph','foco']){const f=cena(n),N=f.G.N,u=[[0,0],[1080,0],[0,1920],[1080,1920]].map(p=>p[0]*N[0]+p[1]*N[1]-f.G.U0),[a,b]=motor.match(/COST=\[(\d+),(\d+)\]/).slice(1).map(Number),e=t=>X.estado(t+f.t0,f.c).b-f.recuo(t),de=f.entra(),s=f.saiu();
    assert.ok(de>=-f.t0&&de<0,n);assert.ok(e(de)+b<=Math.min(...u)+20,n+' começa no quadro anterior: '+(e(de)+b-Math.min(...u)));assert.ok(e(s)+a>=Math.max(...u),n+' termina toda na nova');assert.ok(s-de>.8&&s-de<2.2,n+' dura '+(s-de));assert.ok(s<f.fimContinuo(false)-2,n+' sobra tempo para a animação')}
});
test('Cada animação termina depois do último movimento, e a última vai até o fim dela',()=>{for(const n of ['espectral','detalhe','classica','morph','foco']){const f=cena(n),m=Math.max(...Object.values(f.c.tempo).flat());assert.ok(f.fimContinuo(false)>=m+.85,n);assert.equal(f.fimContinuo(true),f.dura)}});
test('Fracionado sai do mesmo vídeo, com quadro-chave no começo de cada parte',()=>{const t=pedaco('async function ctGrava','async function ctToca');assert.equal((t.match(/new VideoEncoder/g)||[]).length,1);assert.match(t,/keyFrame: k % 210 === 0/);assert.match(t,/c\.timestamp < inicio\[i\]/)});
const barra=new Function(pedaco('const ALCANCE = {','for (const t of [\'change\'')+';return {barraZoom,zoomDaBarra,barraLugar,alcanceDe}')();
test('Barra de zoom: meio é 100%, cada montagem tem alcance próprio, e um ponto mexe pouco no Morph',()=>{
  const el=()=>({nextElementSibling:{}});for(const [m,r] of [['morph',1.25],['espectral',1.35],['classico',1.4]]){const e=el();barra.barraZoom(e,1,m);assert.equal(+e.value,0);e.value=200;assert.ok(Math.abs(barra.zoomDaBarra(e)-r)<1e-9);e.value=-200;assert.ok(Math.abs(barra.zoomDaBarra(e)-1/r)<1e-9)}
  const e=el();barra.barraZoom(e,1,'morph');e.value=2;assert.ok(barra.zoomDaBarra(e)-1<.0025);
  const g=el();barra.barraZoom(g,2,'morph');assert.ok(g.value<200&&g.value>150,'a pinça passou do alcance e a barra esticou');const k=barra.zoomDaBarra(g);barra.barraZoom(g,k,'morph');assert.ok(Math.abs(barra.zoomDaBarra(g)-k)<.02,'não foge enquanto o dedo arrasta');
});
test('Automático monta só o ângulo aberto; a Montagem completa monta todos',()=>{assert.match(pedaco('async function autoDoAngulo','$(\'pkAuto\').onclick'),/planoDe\(c, \[base\]\)/);assert.match(pedaco('async function completa','async function montaUma'),/escolhidos \|\| planoDe\(c\)/)});
