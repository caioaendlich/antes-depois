const assert=require('node:assert/strict'),{test}=require('node:test'),vm=require('node:vm');
const html=require('fs').readFileSync(require.resolve('../index.html'),'utf8');
const {portraitLight,lensReveal}=vm.runInNewContext(html.slice(html.indexOf('function portraitLight('),html.indexOf('function galleryPose('))+';({portraitLight,lensReveal})');
test('A luz segue o eixo dos olhos durante a passagem e a escala manual',()=>{
 const o={item:{w:100,h:200,pyr:{pts:[{x:.2,y:.3},{x:.8,y:.4}]}},faceH:300,m:{transformPoint:({x,y})=>({x:2*x,y:2*y})}};
 const a=portraitLight(o), b=portraitLight(o,{x:80,y:120,origin:250,dy:50,size:.5});
 assert.equal(a.x,100);assert.equal(a.y,140);assert.equal(b.x,260);assert.equal(b.y,705);assert.equal(b.angle,a.angle);assert.equal(b.unit,a.unit/2);
 assert.equal(portraitLight({...o,item:{}}),undefined);
});
test('Lupa perde a curva ao chegar ao recorte exato, sem alterar área ou posição',()=>{
 let rect,curves=0;const g={beginPath(){},rect(...p){rect=p},moveTo(){},lineTo(){},closePath(){},quadraticCurveTo(){curves++}};
 lensReveal(g,55,935,970,324,.5);assert.equal(curves,4);
 lensReveal(g,55,935,970,324,1);assert.deepEqual(rect,[55,935,970,324]);
});
