const test = require('node:test');
const assert = require('node:assert/strict');
const vm = require('node:vm');
const fs = require('node:fs');
const ler = nome => fs.readFileSync(require.resolve('../'+nome),'utf8');
const html=ler('index.html'), css=ler('prata.css');

test('Tema instalado no app, inclusive no cache local',()=>{
  assert.match(html,/<link rel="stylesheet" href="prata\.css">/);
  assert.match(ler('sw.js'),/const F=\[[^\]]*"prata\.css"/);
  const manifest=JSON.parse(ler('manifest.webmanifest'));
  assert.ok(css.includes('--bg:'+manifest.theme_color));
  assert.equal(manifest.background_color,manifest.theme_color);
  assert.doesNotMatch(css+html,/#d8c3a0|#ded4bd/i);
  assert.match(css,/\.btn\.primary,#app \.btn\.primary,#feixe \.btn\.primary\{/);   // uma face clara por ação principal
});

test('Tempo da prévia e da exportação acompanha o mesmo controle',()=>{
  const style={}, faixa={max:1000,style:{setProperty(k,v){style[k]=v}}};
  const ctx={$:id=>{assert.equal(id,'fxTempo');return faixa}};
  vm.runInNewContext(html.slice(html.indexOf('function fxProgresso('),html.indexOf('function fxMostra(')),ctx);
  for(const p of [0,0.085,0.5,1]){
    ctx.fxProgresso(p*5.2,5.2);
    assert.equal(faixa.value,p*1000);
    assert.equal(style['--tempo'],p*100+'%');
  }
  assert.equal(html.match(/fxProgresso\((?:t|Fx.t), f.dura\)/g).length,1);
  assert.match(html,/f\.quadro\(t\); Fx\.t = t; esp\?\.valor\(t \/ f\.dura\);/);   // ao gravar, a porcentagem é a do quadro que está sendo gravado
});

test('Sem rede, o app usa a cópia local e volta a consultar versões quando a conexão retorna',async()=>{
  let chamadas=0, atualizacoes=0;
  const listeners={}, listen=(nome,f)=>{listeners[nome]=f};
  const navigator={onLine:false,serviceWorker:{addEventListener:listen,register:async()=>{
    chamadas++;return {active:{},addEventListener(){},async update(){atualizacoes++;throw new TypeError('indisponível')}};
  }}};
  const ctx={navigator,window:{addEventListener:listen},document:{hidden:false,addEventListener:listen}};
  const start=html.indexOf("if ('serviceWorker' in navigator) {");
  vm.runInNewContext(html.slice(start,html.indexOf('</script>',start)),ctx);
  assert.equal(chamadas,0);
  navigator.onLine=true;
  await listeners.online();assert.equal(chamadas,1);assert.equal(atualizacoes,1);
  ctx.document.hidden=true;await listeners.visibilitychange();assert.equal(atualizacoes,1);
  ctx.document.hidden=false;await listeners.visibilitychange();await listeners.online();assert.equal(chamadas,1);assert.equal(atualizacoes,3);
});
