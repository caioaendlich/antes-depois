const test = require('node:test');
const assert = require('node:assert/strict');
const vm = require('node:vm');
const html = require('node:fs').readFileSync(require.resolve('../index.html'),'utf8');
function section(start,end) {
  const a = html.indexOf('function '+start+'(');
  const b = html.indexOf('function '+end+'(',a);
  assert.ok(a>=0 && b>a);
  return html.slice(a,b);
}

test('Clássica respeita o ângulo declarado e só estima frente em pares sem giro',()=>{
  const ctx = {curComp:null, baseAngle:require('../photo-dates.js').angleBase, faceTurn:it=>it.turn};
  const frontal = vm.runInNewContext(section('poseTurn','autoFront')+
    section('classicFrontal','classicEntry')+';classicFrontal',ctx);
  const face = (pose,turn=0)=>({shot:{pose},turn});
  for (const pose of ['45° E','45° D','Perfil E','Perfil D'])
    assert.equal(frontal([face('Frente'),face(pose)]),false);
  assert.ok(frontal([face('Frente',.4),face('Frente',-.3)]));
  assert.ok(frontal([face('—',.12),face(undefined,-.1)]));
  assert.equal(frontal([face(undefined,.2),face(undefined)]),false);
  ctx.curComp={angle:'Perfil direito'};
  assert.equal(frontal([face('—'),face('—')]),false);
  ctx.curComp={angle:'Perfil direito · 1x → 2x'};
  assert.equal(frontal([face('—'),face('—')]),false);
});

test('Luz frontal abre no eixo central e desaparece ao revelar a foto',()=>{
  const light = vm.runInNewContext(section('frontalLight','passagem')+';frontalLight',{W:1080,H:1920});
  const noop=()=>{};
  const stops=[];
  const q={save:noop,restore:noop,translate:noop,rotate:noop,scale:noop,fillRect:noop,
    createRadialGradient(x,y,r,X,Y,R){
      assert.equal(x,0); assert.equal(X,0); assert.equal(y,Y); assert.ok(R>r);
      return {addColorStop(u,color){stops.push(Number(color.split(',').pop().slice(0,-1)))}};
    }};
  const face={x:300,y:900,unit:135,angle:.1};
  light(q,face,.5,0);
  assert.ok(stops[0]<stops.at(-1));
  assert.ok(stops.every(a=>a>=0 && a<=1));
  stops.length=0;
  light(q,face,1,1);
  assert.ok(stops.length && stops.every(a=>a===0));
});
