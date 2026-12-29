const assert=require('node:assert/strict'),{test}=require('node:test'),fs=require('node:fs');
const html=fs.readFileSync(require.resolve('../index.html'),'utf8'),PhotoDates=require('../photo-dates.js');
const pega=(a,b)=>{const i=html.indexOf(a);assert.ok(i>=0,a);return html.slice(i,html.indexOf(b,i))};
const cod=pega('const MODO_FIM = ','function comboMenu('),fonte=pega('const porFonte = ','\n');
const M=new Function('PhotoDates',"const MODE_NAMES={classico:'Clássica',espectral:'Espectral',galeria:'Galeria',detalhe:'Detalhe',morph:'Morph'},ANGLES=['Perfil esquerdo','45° esquerda','Frente','45° direita','Perfil direito'],baseAngle=n=>PhotoDates.angleBase(n);"+cod+fonte+";return {combinacoes,modoDe,fonteDoModo,nomeLivre,porFonte}")(PhotoDates);
const a=(id,name,A,D,layout)=>({id,name,selA:A,selD:D,edit:{opts:{layout}}});
const c={angles:[a(1,'Frente','a1','d1','classico'),a(2,'Frente · Espectral','a1','d1','espectral'),a(3,'45° esquerda','a2','d2','classico'),a(4,'Frente (2)','a3','d1','espectral'),a(5,'Frente · 1x → 2x','a4','d4','classico')]};
test('A pasta mostra um cartão por combinação de fotos, com os modos dela dentro',()=>{
 const g=M.combinacoes(c);assert.deepEqual(new Set(g.map(x=>x.nome)),new Set(['45° esquerda','Frente','Frente · 1x → 2x','Frente (2)']));assert.deepEqual(g.slice(0,2).map(x=>x.nome),['45° esquerda','Frente']);assert.deepEqual(g[1].itens.map(x=>x.id),[1,2]);assert.equal(g[1].base.id,1);
});
test('Gerar de novo parte da montagem ajustada daquele modo; modo novo parte da principal',()=>{
 const g=M.combinacoes(c)[1];assert.equal(M.fonteDoModo(g,'espectral').id,2);assert.equal(M.fonteDoModo(g,'morph').id,1);assert.equal(M.fonteDoModo(g,'classico').id,1);
 assert.deepEqual(M.porFonte(g,['espectral','morph','detalhe'],x=>x).map(([f,l])=>[f.id,l]),[[2,['espectral']],[1,['morph','detalhe']]]);
});
test('Outra combinação do mesmo ângulo recebe nome próprio e continua no ângulo certo',()=>{
 assert.equal(M.nomeLivre(c,'Frente'),'Frente (3)');assert.equal(M.nomeLivre(c,'45° esquerda · Detalhe'),'45° esquerda (2) · Detalhe');
 for(const n of ['Frente (2)','Frente (2) · Espectral','Frente · 1x → 2x','Frente · Morph'])assert.equal(PhotoDates.angleBase(n),'Frente',n);
});
test('Foto só é montada depois da leitura de pele e roupa nos caminhos automáticos e nas fotos do meio',()=>{for(const t of ['if (!it.cut) return false; await comPartes(it);','composeCut(it); await comPartes(it); if (!it.partes) throw'])assert.ok(html.includes(t),t);assert.match(pega('async function leFoto(','const Mesa = {'),/s\.pt = await pedePartes/);assert.match(pega('async function montaUma(','async function abreSemEspera'),/await Mesa\.carrega\(/)});
