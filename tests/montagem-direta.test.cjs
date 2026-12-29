const test = require('node:test');
const assert = require('node:assert/strict');
const vm = require('node:vm');
const html = require('node:fs').readFileSync(require.resolve('../index.html'),'utf8');
function trecho(a,b,ctx) {
  const i=html.indexOf(a), j=html.indexOf(b,i);
  assert.ok(i>=0 && j>i);
  vm.runInNewContext(html.slice(i,j),ctx);
}

test('Zoom agrupa eventos e aplica o último valor mesmo soltando antes do próximo quadro',()=>{
  const frames=new Map(), paint=[], read=[], fields={};
  let i=0;
  const ctx={
    $:id=>fields[id]??={addEventListener(k,f){this[k]=f}},
    requestAnimationFrame:f=>{frames.set(++i,f);return i},cancelAnimationFrame:id=>frames.delete(id),
    tf:{A:{s:1}},active:'A',ajustaLados:f=>f(ctx.tf.A,{s:1,dx:0,dy:0}),rafDraw:0,fastDraw:false,clearTimeout,zoomDaBarra:el=>el.value/100,
    syncSliders:()=>read.push(ctx.tf.A.s),render:()=>paint.push([ctx.fastDraw,ctx.tf.A.s])
  };
  trecho('let wheelEnd, slidersPending', "$('match').onclick", ctx);
  const zoom=value=>fields.zoom.oninput({target:{value}});
  zoom(101);zoom(122);zoom(200);
  assert.equal(frames.size,1);assert.equal(paint.length,0);
  const render=frames.get(i);frames.clear();render();
  zoom(211);zoom(250);fields.zoom.change();fields.zoom.change();
  assert.deepEqual(paint,[[true,2],[false,2.5]]);
  assert.deepEqual(read,[2,2.5]);
  assert.equal(frames.size,0);
});

test('Mesmo recorte durante a pinça e no repouso, sem reutilizar após ajuste do pescoço ou pintura',()=>{
  const it={_cutVer:1,partes:{}},canvas={},src={},stop=new Error('refazer');
  const ctx={cutSuave:()=>src,faceOf:()=>({chin:[1],top:[2]}),opts:{neckCut:{A:0.2}},fastDraw:false,
    bustCache:new Map([['A',{canvas,src,partes:it.partes,key:'1|0.2|1|1|2'}]]),mkCanvas(){throw stop}};
  trecho('function bustSource(', 'function shapeOf(',ctx);
  for(const flag of [false,true,false]){
    ctx.fastDraw=flag;assert.equal(ctx.bustSource(it,'A'),canvas);
  }
  ctx.opts.neckCut.A=0.3;assert.throws(()=>ctx.bustSource(it,'A'),stop);
  ctx.opts.neckCut.A=0.2;it._cutVer++;assert.throws(()=>ctx.bustSource(it,'A'),stop);
});

test('Um painel por vez. Sair do pincel devolve o gesto a Mover. Na escolha à mão os painéis somem',()=>{
  const novo=o=>({dataset:{},...o}),elements={mountOutput:novo({hidden:true}),mountControls:novo({hidden:true})};
  const buttons=['framePanel','toolsPanel','lookPanel','photosPanel'].map(id=>({
    getAttribute:k=>k==='aria-controls'?id:buttons.find(b=>b.id===id).expanded,
    id,setAttribute(k,v){this.expanded=v}
  }));
  const nada=()=>{},ctx={$:id=>elements[id]??=novo({}),document:{querySelectorAll:q=>/editSections/.test(q)?buttons:[],querySelector:()=>({})},tool:'move',setTool:t=>ctx.tool=t,render(){},picking:false,opts:{layout:'espectral'},Fx:{},Mesa:{ocupada:()=>false,fotos(){}},Capa:{segura(){},solta(){}},noVideo:()=>false,medeMesa(){},fxDescarta(){},syncStyleUI(){},fxEstiloUI(){},abreRetoque:t=>{ctx.tool=t}};
  trecho('const sectionButtons =','function updateSave()',ctx);
  const active=()=>buttons.filter(b=>!elements[b.id].hidden).map(b=>b.id);
  ctx.mountState(true);assert.deepEqual(active(),[]);
  buttons[1].onclick();ctx.tool='del';ctx.mountState(true);
  assert.deepEqual(active(),['toolsPanel']);
  buttons[0].onclick();assert.equal(ctx.tool,'move');assert.deepEqual(active(),['framePanel']);
  buttons[0].onclick();assert.deepEqual(active(),[]);
  ctx.picking=true;ctx.mountState(true);
  assert.deepEqual(active(),[]);assert.equal(elements.mountOutput.hidden,true);assert.equal(elements.barra.hidden,true);
});

test('Só oferece automáticos possíveis e mantém o 1× para 2×',()=>{
  const els={};
  const ctx={$:id=>els[id]??={classList:{toggle(){}}},pickL:0,pickR:0,pickA:[{z:1}],pickD:[{z:2}],zoomOf:s=>s.z,shotPose:s=>s.pose,curComp:{},baseAngle:()=>'Frente',ANGLE_POSE:{Frente:'Frente'},ANGULO_CURTO:{Frente:'Frontal'}};
  trecho('function pkLabels()', 'function pkSave()',ctx);
  ctx.pkLabels();
  assert.equal(els.pkAuto.hidden,true);assert.equal(els.pkMixed.hidden,false);assert.equal(els.pkAuto2.hidden,true);
  ctx.pickA.push({z:2});ctx.pickD.push({z:1});ctx.pkLabels();
  for(const id of ['pkAuto','pkMixed','pkAuto2'])assert.equal(els[id].hidden,false);
  ctx.pickD.forEach(s=>{s.yaw=60;s.pose='Perfil D'});ctx.pkLabels();   // foto de outro ângulo não conta
  for(const id of ['pkAuto','pkMixed','pkAuto2'])assert.equal(els[id].hidden,true);
});
