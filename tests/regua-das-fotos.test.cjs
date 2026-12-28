// Mesma régua em todas as fotos do Anel, igual à do vídeo (Caio, 27/12/2026 23:24)
const test=require('node:test'),assert=require('node:assert/strict'),vm=require('node:vm'),html=require('fs').readFileSync(require.resolve('../index.html'),'utf8');
const corta=(a,b)=>{const i=html.indexOf(a),j=html.indexOf(b,i);assert.ok(i>=0&&j>i,a);return html.slice(i,j)};
function monta(layout,medidas,arco=()=>330){const c={W:1080,opts:{layout,headY:0,proto:''},noAnel:()=>true,ehClassica:k=>!k||k==='classico'||k==='foco',protoTitle:()=>'',protoLine:()=>'',anelTeto:arco,medeRosto:i=>i,anelImgs:{v:{ok:1}},anelDaMontagem:()=>({v:'v'})};
 vm.createContext(c);vm.runInContext(corta('const REGUA','const anelPronto')+corta('function abaixoDoArco','// O enquadramento pertence')+';this.R=REGUA;this.e=encaixeDoAnel;this.t=textosNoAnel',c);return {c,v:c.e(medidas)};}
const m=(cab,pele,topo,queixo)=>({cab,pele,topo,queixo,cima:[[cab[0],topo+80],[0,topo],[cab[1],topo+80]]});
const pares=[[m([-200,210],[-150,150],-330,240),m([-190,190],[-150,150],-300,235)],[m([-170,330],[-160,220],-310,250),m([-165,300],[-160,240],-350,255)],[m([-330,170],[-220,160],-360,250),m([-300,190],[-200,170],-310,245)]];
test('Rosto inteiro: abaixo do arco, dentro da tela e com o queixo acima da pele ampliada',()=>{
 for(const p of pares)for(const l of ['espectral','detalhe','morph','galeria']){const {c,v}=monta(l,p),q=c.R[l];assert.ok(v,l);p.forEach((k,i)=>{assert.ok(v.y[i]+v.s*k.topo>=330+25,l+' arco');assert.ok(v.y[i]+v.s*k.queixo<=q.queixo+1,l+' queixo');assert.ok(v.x[i]+v.s*k.cab[0]>=0&&v.x[i]+v.s*k.cab[1]<=1080,l+' lados');});
  if(q.caixas)assert.ok(q.queixo<q.caixas[0][1]);if(l!=='galeria')assert.equal(v.y[0],v.y[1]);}});
test('Nome, rótulos e @ cabem no recorte 3:4 em toda montagem',()=>{for(const l of ['classico','espectral','galeria','detalhe','morph','foco']){const {c}=monta(l,pares[0]),t=c.t();assert.ok(t.nameY-12>=240&&t.handY+13<=1680&&t.lineY<t.handY,l);}});
test('Ajustar: 100% e zero são o automático, e dá para mexer nas duas fotos',()=>{assert.match(html,/id="asDuas"/);assert.match(html,/id="posX"/);assert.match(html,/barraZoom\(\$\('zoom'\), t\.s \/ b\.s, opts\.layout\)/);assert.match(html,/Voltar ao automático/);});
