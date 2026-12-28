const test=require('node:test'),assert=require('node:assert/strict'),fs=require('fs'),path=require('path');
const html=fs.readFileSync(path.join(__dirname,'../tp/index.html'),'utf8'),js=html.match(/<script>([\s\S]*)<\/script>/)[1],puro=js.slice(js.indexOf('/*blocos*/'),js.indexOf('/*fim*/')),{separa,nomeTecla,direcao}=new Function(puro+';return {separa,nomeTecla,direcao}')();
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
test('O controle avança e volta, com os nomes antigos do Safari e com botão ensinado',()=>{
  for(const [e,d] of [[{key:'ArrowRight'},1],[{key:'UIKeyInputRightArrow'},1],[{key:'UIKeyInputLeftArrow'},-1],[{key:'PageDown'},1],[{key:'PageUp'},-1],[{key:'Unidentified',keyCode:39},1],[{keyCode:33},-1],[{key:' '},1],[{key:'b'},0],[{},0]])assert.equal(direcao(nomeTecla(e),'',''),d,JSON.stringify(e));
  assert.equal(direcao('b','b',''),1);assert.equal(direcao('ArrowRight','ArrowLeft','ArrowRight'),-1);
});
test('Abrir o teleprompter não mexe na cópia do Prisma guardada no aparelho',()=>{assert.match(fs.readFileSync(path.join(__dirname,'../sw.js'),'utf8'),/\(termos\|tp\)/);assert.ok(!/Maria|Simone|Rita|paciente/.test(html))});
test('Contínuo: a velocidade sai das palavras por minuto e o toque sabe onde está',()=>{
  const {palavras,passoVel,pxPorSegundo,tempo,zona}=new Function(puro+';return {palavras,passoVel,pxPorSegundo,tempo,zona}')();
  assert.equal(palavras(' um dois\n\ntrês '),3);assert.equal(pxPorSegundo(6000,130,130),100);assert.equal(pxPorSegundo(6000,130,260),200);assert.equal(pxPorSegundo(100,0,130),0);
  assert.equal(passoVel(130,5),135);assert.equal(passoVel(50,-5),50);assert.equal(passoVel(260,5),260);assert.equal(tempo(80),'1 min 20 s');assert.equal(tempo(45),'45 s');assert.equal(tempo(120),'2 min');
  assert.deepEqual([[500,50],[100,400],[900,400],[500,400]].map(p=>zona(p[0],p[1],1024,768)),['barra','menos','mais','pausa']);
  assert.match(html,/data-v="cont">Contínuo/);assert.match(html,/data-v="bloco">Por blocos/);
});
