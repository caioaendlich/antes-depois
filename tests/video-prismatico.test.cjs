const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const html = fs.readFileSync(require.resolve('../index.html'), 'utf8');
function pagina() {
  const botoes = {feixe:{hidden:true},verVideo:{},verFoto:{}};
  const aberturas = [];
  const ctx = { $: id => botoes[id] ||= {setAttribute(){}}, opts:{}, Fx:{}, recordingAnim:false, tool:'move', painel:null, document:{querySelectorAll:()=>[]},
    Capa:{segura(){},solta(){}}, Mesa:{modo:k=>{ctx.opts.layout=k}}, fxFechar(){}, setTool(){}, mountPanel(){},
    fxAbrir: () => aberturas.push(ctx.Fx.modo), lyMove(){} };
  const ler = (a,b) => { const i = html.indexOf(a), j = html.indexOf(b,i); assert.ok(i>=0 && j>i,a); vm.runInNewContext(html.slice(i,j),ctx); };
  ler('function modoDoFeixe(', '// ---- mexer nos rostos');
  ler('function escolherMontagem(', "document.querySelectorAll('#mountControls [data-ly]')");
  return {ctx,botoes,aberturas};
}
test('Cada modo da foto abre no vídeo correspondente, e trocar de modo não abre vídeo sozinho',()=>{
  const {ctx,botoes,aberturas}=pagina();
  for(const [layout,modo] of Object.entries({classico:'classica',espectral:'espectral',galeria:'transversal',detalhe:'detalhe',morph:'morph',foco:'foco'})){
    ctx.animT=0; ctx.escolherMontagem(layout); assert.equal(ctx.animT,1); assert.deepEqual(aberturas,[]);
    botoes.verVideo.onclick(); assert.deepEqual(aberturas.splice(0),[modo]);
    assert.ok(html.includes(`data-ly="${layout}"`),layout);
  }
});
test('Um toque no filme toca de novo',()=>assert.match(html,/\$\('fxTela'\)\.onclick = \(\) => \{ if \(!Fx\.moveu && !Fx\.aj\) fxToca\(\);/));
test('Bloqueia nova abertura com o vídeo já aberto, antes de as fotos estarem prontas e durante a gravação',()=>{
  const {ctx,botoes,aberturas}=pagina();
  botoes.feixe.hidden=false; botoes.verVideo.onclick();
  botoes.feixe.hidden=true; botoes.verVideo.disabled=true; botoes.verVideo.onclick();
  botoes.verVideo.disabled=false; ctx.recordingAnim=true; botoes.verVideo.onclick();
  assert.deepEqual(aberturas,[]);
});
test('Não existe reprodução automática das antigas entradas nem exportação paralela do editor',()=>{
  assert.doesNotMatch(html,/\bplayEntry\(|\banimDur\(|id="(?:saveAnim|animTop)"|new MediaRecorder\(/);
  assert.equal((html.match(/await animQuadroAQuadro\(/g)||[]).length,1);
  assert.match(html,/await animQuadroAQuadro\(f.dura, \{ cv: f.out,/);
});
