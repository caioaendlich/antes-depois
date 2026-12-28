// Caio, 28/12/2026 03:19: nada pode aparecer na faixa que o iPhone borra e escurece no alto, em nenhuma tela nem janela
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('fs'),path=require('path');
const le=f=>fs.readFileSync(path.join(__dirname,'..',f),'utf8'),html=le('index.html'),vao=le('vao.css'),css=[...html.matchAll(/<style[^>]*>([\s\S]*?)<\/style>/g)].map(m=>m[1]).join('\n')+le('prata.css')+vao,limpo=css.replace(/\/\*[\s\S]*?\*\//g,'');
const regra=vao.slice(vao.indexOf('Regra única para o app inteiro')).replace(/^[\s\S]*?\*\//,'');
test('Toda tela que cobre o celular inteiro tem o alto resolvido',()=>{
  const cheias=[...limpo.matchAll(/([^{}]+)\{[^}]*position:fixed;inset:0[;}]/g)].map(m=>m[1].trim());assert.ok(cheias.length>=5);
  const jeito={'#out':/#out\{[^}]*padding-top:calc\(var\(--faixa\)/,'#cam':/body::before\{height:[^}]*--faixa/,'.explorer':/\.exTop\{background:var\(--topo\)/,'#feixe':/#feixe\{[^}]*background:var\(--topo\)/,'.anelTela':/\.anelTela canvas\{[^}]*mask-image:[^}]*--faixa/};
  for(const c of cheias){assert.ok(jeito[c],'tela nova sem regra para o alto: '+c);assert.match(vao,jeito[c],c)}
});
test('Toda janela abre abaixo da faixa, com fundo liso e cheio atrás',()=>{
  assert.match(regra,/dialog\[open\]\{position:fixed;inset:var\(--faixa\) 0 var\(--pe\) 0;[^}]*max-height:calc\(100dvh - var\(--faixa\) - var\(--pe\)\)!important/);assert.match(regra,/dialog::backdrop\{inset:0 0 -120px 0;[^}]*background:var\(--topo\)!important/);
  for(const m of html.matchAll(/<dialog [^>]*style="([^"]*)"/g))assert.doesNotMatch(m[1],/top:|inset:|margin/);
  const antes=limpo.slice(0,limpo.lastIndexOf('dialog[open]{'));for(const m of antes.matchAll(/([^{}]+)\{([^}]*)\}/g))if(/(^|[,\s])(dialog(\.sheet)?|\.pairReview|#\w+Dlg|#importProgress)\s*(,|$)/.test(m[1].trim()))assert.doesNotMatch(m[2],/margin-top|(^|;)top:|inset:/,m[1]);
});
test('Nenhum degradê escuro no alto',()=>{assert.match(regra,/\.camtop\{background:none\}/);assert.ok(vao.lastIndexOf('.camtop{background:none}')>vao.lastIndexOf('.camtop{padding-top'))});
test('A barra de status não é transparente, e a tarja lisa do alto tem mais de 10 px',()=>{
  assert.match(html,/apple-mobile-web-app-status-bar-style" content="black">/);assert.doesNotMatch(html,/content="black-translucent"/);assert.match(regra,/--faixa:max\(12px,/);assert.match(regra,/body::before\{height:var\(--faixa\)!important;background:var\(--topo\)!important\}/);
});
test('Restaurar backup guarda a foto original neste aparelho',()=>{const i=html.indexOf('async function restorePackage'),t=html.slice(i,html.indexOf('commitProject(rec,shots',i));assert.match(t,/delete r\.bs; shots\.push\(r\)/)});
