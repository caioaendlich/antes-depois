const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const html = fs.readFileSync(require.resolve('../index.html'), 'utf8');
function painel() {
  const botoes = {feixe:{hidden:true},feixeBottom:{},feixeTop:{}};
  const aberturas = [];
  const ctx = { $: id => botoes[id] ||= {}, opts:{}, Fx:{}, recordingAnim:false,
    fxAbrir: () => aberturas.push(ctx.Fx.modo), lyMove(){}, setLayout(k){ctx.opts.layout=k} };
  const ler = (a,b) => {
    const i = html.indexOf(a);
    const j = html.indexOf(b,i);
    assert.ok(i>=0 && j>i);
    vm.runInNewContext(html.slice(i,j),ctx);
  };
  ler('function modoDoFeixe(', '// ---- mexer nos rostos');
  ler('function escolherMontagem(', "document.querySelectorAll('#bgSeg");
  return {ctx,botoes,aberturas};
}
test('Montagem estática e vídeo prismático correspondente nos dois pontos de acesso',()=>{
  const {ctx,botoes,aberturas}=painel();
  for(const [botao,modo] of Object.entries({lyC:'classica',lyA:'espectral',lyB:'transversal',lyD:'detalhe',lyM:'morph'})){
    ctx.animT=0;
    botoes[botao].onclick();
    assert.equal(ctx.animT,1);
    assert.deepEqual(aberturas,[]);
    for(const id of ['feixeBottom','feixeTop']){
      botoes[id].onclick();
      assert.deepEqual(aberturas.splice(0),[modo]);
    }
  }
});
test('Repetir Morph abre o Feixe, inclusive após consultar o Antes',()=>{
  const {ctx,botoes,aberturas}=painel();
  ctx.animT=0;
  botoes.morphPlay.onclick();
  assert.deepEqual(aberturas,['morph']);
  assert.equal(ctx.animT,0);
});
test('Bloqueia nova abertura durante a preparação e durante a gravação',()=>{
  const {ctx,botoes,aberturas}=painel();
  botoes.feixe.hidden=false; botoes.feixeBottom.onclick();
  botoes.feixe.hidden=true; botoes.feixeBottom.disabled=true; botoes.feixeTop.onclick();
  botoes.feixeBottom.disabled=false; ctx.recordingAnim=true; botoes.morphPlay.onclick();
  assert.deepEqual(aberturas,[]);
});
test('Não existe reprodução automática das antigas entradas nem exportação paralela do editor',()=>{
  assert.doesNotMatch(html,/\bplayEntry\(|\banimDur\(|id="(?:saveAnim|animTop)"|new MediaRecorder\(/);
  assert.equal((html.match(/await animQuadroAQuadro\(/g)||[]).length,1);
  assert.match(html,/await animQuadroAQuadro\(f.dura, \{ cv: f.out,/);
});
