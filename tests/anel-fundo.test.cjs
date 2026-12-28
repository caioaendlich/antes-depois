// Fundo Anel das fotos (Caio, 27/12/2026)
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('fs'),path=require('path'),R=path.join(__dirname,'..');
const html=fs.readFileSync(R+'/index.html','utf8'),sw=fs.readFileSync(R+'/sw.js','utf8');
const fn=(a,b)=>{const i=html.indexOf(a);assert.ok(i>=0,a);return html.slice(i,html.indexOf(b,i))};
test('As três imagens do anel existem e entram no pacote sem internet',()=>{for(const v of ['frente','45','perfil']){assert.ok(fs.statSync(`${R}/hw/anel-${v}.jpg`).size>30000);assert.ok(sw.includes(`hw/anel-${v}.jpg`))}assert.match(html,/data-bs="anel"/)});
const monta=(o,faces,frontal,ang='')=>{const src=fn('function anelDaMontagem()','const peDoAnel')+';return anelDaMontagem()';
 return new Function('items','sel','opts','faceTurn','poseTurn','classicFrontal','curComp','protoTitle','W','H','ANEL_Y','ANEL_PE',src)({A:[{t:faces[0]}],D:[{t:faces[1]}]},{A:0,D:0},{title:true,headY:0,...o},i=>i.t,()=>0,()=>frontal,{angle:ang},()=>o.tit||'',1080,1920,304,1893)};
test('O anel vira para o lado do rosto e fica logo abaixo do nome',()=>{
 assert.deepEqual(monta({layout:'espectral'},[0,0],true),{v:'frente',esp:false,y:304,pe:1893});
 for(const layout of ['classico','galeria','detalhe','morph','foco'])assert.equal(monta({layout},[0,0],true).y,304);assert.equal(monta({layout:'espectral',tit:'NEON'},[0,0],true).y,352);
 assert.deepEqual([monta({layout:'morph'},[-.5,-.5],false).v,monta({layout:'morph'},[-.5,-.5],false).esp],['45',false]);assert.equal(monta({layout:'morph'},[.5,.5],false).esp,true);
 assert.equal(monta({layout:'morph'},[.9,.9],false,'Perfil direito').v,'perfil')});
test('Toda montagem abre no Anel; modelo antigo é convertido uma vez e a escolha feita depois fica',()=>{
 const vm=require('node:vm'),c={};vm.createContext(c);vm.runInContext(fn('const hexRgb','const rgbCss')+fn('const lumOf','function bgRand')+fn('const modeloAntigo','\n')+';this.m=modeloAntigo',c);
 for(const bg of [undefined,{style:'gradiente',c1:'#a3a3a3'},{style:'onda',c1:'#a3a3a3'},{style:'simples',c1:'#0b0b0c'}]){assert.equal(c.m({bg}),true);assert.equal(c.m({bg,nova:1}),false)}
 for(const bg of [{style:'anel'},{style:'foto',img:'x'},{style:'simples',c1:'#f6f5f2'}])assert.equal(c.m({bg}),false);
 assert.match(html,/BG_DEF = \{ style: 'anel'/);assert.doesNotMatch(html,/prefsSet\(\{ bg/);assert.doesNotMatch(html,/pr\.bg/);assert.match(html,/DEFAULT_OPTS, eo, \{ nova: 1 \}/)});
test('Clássica no Anel usa o recorte sem roupa; nos outros fundos mantém o corpo',()=>assert.match(html,/brushing \? img : noAnel\(\) \? bustSource\(it, side\) : cutSuave\(it\)/));
