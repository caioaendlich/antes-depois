const test=require('node:test'),assert=require('node:assert/strict'),fs=require('fs'),path=require('path');
const html=fs.readFileSync(path.join(__dirname,'../tp/index.html'),'utf8'),js=html.match(/<script>([\s\S]*)<\/script>/)[1],puro=js.slice(js.indexOf('/*blocos*/'),js.indexOf('/*fim*/')),{separa,nomeTecla,acao}=new Function(puro+';return {separa,nomeTecla,acao}')();
const limpa=s=>s.replace(/\s+/g,' ').trim();
test('Só JavaScript e CSS que o Safari do iOS 12 lê',()=>{
  for(const r of [/=>/,/\?\./,/\?\?/,/`/,/\b(let|const|class|async|await)\s/,/\.\.\./,/replaceAll|matchAll|\.at\(/])assert.ok(!r.test(js.replace(/\/\/[^\n]*/g,'')),String(r));
  const css=html.match(/<style>([\s\S]*)<\/style>/)[1];for(const r of [/[^-]gap:/,/inset:/,/clamp\(/,/[^-]min\(/,/:is\(/,/padding-inline|margin-inline/])assert.ok(!r.test(css),String(r));
});
test('Nenhuma palavra se perde ao separar em blocos, em qualquer tamanho',()=>{
  const T=['Duas peles completamente diferentes.\nA tabela manda usar o mesmo número nas duas.\nA máquina não sabe a diferença entre elas.\nCada controle do laser conversa com uma camada da pele.\nEu estudo o que acontece entre um disparo e outro.\nÉ ali, na pele que fica entre as colunas,\nque o resultado é decidido.\nComenta TABELA.','Oi, tudo bem? São 1.5 ml… "Será?" Não. '+'palavra '.repeat(80)+'\n\nOutra ideia, sem ponto','a\n\n\n \nb'];
  for(const t of T)for(const m of [60,110,180]){const b=separa(t,m);assert.equal(limpa(b.join(' ')),limpa(t));b.forEach(x=>assert.ok(x.length<=m*1.7&&x.trim()===x&&x,x.length+' '+x))}
  assert.deepEqual(separa('',110),[]);assert.deepEqual(separa('Uma ideia.\n\nOutra.',180),['Uma ideia.','Outra.']);assert.ok(separa(T[0],60).some(x=>x==='É ali, na pele que fica entre as colunas,\nque o resultado é decidido.'));
});
test('O controle funciona sem ensinar nada, com os nomes antigos do Safari e com passador de slide',()=>{
  for(const [e,c,b] of [[{key:'ArrowRight'},'inicia','inicia'],[{key:'UIKeyInputRightArrow'},'inicia','inicia'],[{key:'UIKeyInputLeftArrow'},'volta','volta'],[{key:'PageDown'},'inicia','inicia'],[{key:'PageUp'},'volta','volta'],[{key:'Unidentified',keyCode:39},'inicia','inicia'],[{keyCode:33},'volta','volta'],[{key:' '},'inicia','inicia'],[{key:'UIKeyInputUpArrow'},'rapido','volta'],[{key:'ArrowDown'},'devagar','inicia'],[{key:'UIKeyInputF5'},'inicia',''],[{keyCode:116},'inicia',''],[{key:'.'},'inicia',''],[{key:'x'},'',''],[{},'','']]){assert.equal(acao(nomeTecla(e),{},true),c,JSON.stringify(e));assert.equal(acao(nomeTecla(e),{},false),b,JSON.stringify(e))}
});
test('O botão ensinado vale mais do que o padrão, inclusive um que o navegador não sabe o nome',()=>{
  assert.equal(acao('ArrowRight',{volta:'ArrowRight'},true),'volta');assert.equal(acao(nomeTecla({keyCode:179}),{rapido:'código 179'},true),'rapido');assert.equal(acao('Escape',{inicia:'Escape'},true),'inicia');
});
test('Abrir o teleprompter não mexe na cópia do Prisma guardada no aparelho',()=>{assert.match(fs.readFileSync(path.join(__dirname,'../sw.js'),'utf8'),/\(termos\|tp\)/);assert.ok(!/Maria|Simone|Rita|paciente/.test(html))});
test('Contínuo: a velocidade sai das palavras por minuto e o toque sabe onde está',()=>{
  const {palavras,passoVel,pxPorSegundo,tempo,zona}=new Function(puro+';return {palavras,passoVel,pxPorSegundo,tempo,zona}')();
  assert.equal(palavras(' um dois\n\ntrês '),3);assert.equal(pxPorSegundo(6000,130,130),100);assert.equal(pxPorSegundo(6000,130,260),200);assert.equal(pxPorSegundo(100,0,130),0);
  assert.equal(passoVel(130,5),135);assert.equal(passoVel(50,-5),50);assert.equal(passoVel(260,5),260);assert.equal(tempo(80),'1 min 20 s');assert.equal(tempo(45),'45 s');assert.equal(tempo(120),'2 min');
  assert.deepEqual([[500,50],[100,400],[900,400],[500,400]].map(p=>zona(p[0],p[1],1024,768)),['barra','menos','mais','pausa']);
  assert.match(html,/data-v="cont">Contínuo/);assert.match(html,/data-v="bloco">Por blocos/);
});
test('Contínuo: o texto nasce no centro, com a opção à esquerda e três larguras de coluna',()=>{assert.match(html,/lado: 'centro', col: 86/);assert.match(js,/textAlign = S\.lado === 'esq' \? 'left' : 'center'/);for(const v of ['centro','esq','86','68','50'])assert.ok(html.includes('data-v="'+v+'"'),v)});
