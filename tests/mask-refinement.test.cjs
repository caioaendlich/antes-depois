const {test}=require('node:test');const assert=require('node:assert/strict');
const {cleanMask,refineEdges}=require('../mask-refinement.js');
test('cleanup preserves openings, soft hairs near subject and immutable original probabilities',()=>{
 const N=128,m=new Uint8Array(N*N);for(let y=12;y<120;y++)for(let x=30;x<100;x++)m[y*N+x]=255;
 for(let y=30;y<42;y++)for(let x=60;x<72;x++)m[y*N+x]=0; // 12×12 exceeds the 0.6% enclosed-island threshold at 128×128.
 m[40*N+29]=90;m[40*N+28]=45;m[80*N+70]=0;m[2*N+2]=255;
 const copy=m.slice(),out=cleanMask(m,N);assert.deepEqual(m,copy);assert.equal(out[2*N+2],0);assert.equal(out[32*N+62],0);assert.equal(out[80*N+70],255);assert.equal(out[40*N+28],45);
});
test('edge refinement respects contrasting image boundaries, stable interior and source RGB',()=>{
 const w=7,h=7,a=new Uint8Array(w*h),rgb=new Uint8ClampedArray(w*h*4);for(let y=0;y<h;y++)for(let x=0;x<w;x++){const i=y*w+x;a[i]=x<=2?255:x===3?180:0;rgb[i*4]=x<=3?255:0;rgb[i*4+2]=x<=3?0:255;rgb[i*4+3]=255;}
 const original=rgb.slice(),mask=a.slice(),out=refineEdges(a,rgb,w,h),flat=refineEdges(a,new Uint8ClampedArray(rgb.length).fill(128),w,h);
 assert.deepEqual(a,mask);assert.deepEqual(rgb,original);assert.equal(out[3*w+1],255);assert.equal(out[3*w+5],0);assert(out[3*w+3]>flat[3*w+3]);assert(out[3*w+3]>0&&out[3*w+3]<255);
});
test('dimensions are checked before accessing pixel buffers',()=>assert.throws(()=>refineEdges(new Uint8Array(1),new Uint8Array(4),2,2),/Dimensões/));

test('small enclosed holes are filled, but the same gap open to the background stays open',()=>{
 const N=128, m=new Uint8Array(N*N);
 for(let y=12;y<120;y++)m.fill(255,y*N+30,y*N+100);
 for(let y=30;y<36;y++)m.fill(0,y*N+60,y*N+66);
 const filled=cleanMask(m,N);
 assert.equal(filled[32*N+62],255);
 assert.equal(m[32*N+62],0);
 for(let y=12;y<30;y++)m[y*N+62]=0;
 assert.equal(cleanMask(m,N)[32*N+62],0);
});
test('at 128 square the enclosed-area cutoff is 98 pixels, independent of shape',()=>{
 const N=128,m=new Uint8Array(N*N).fill(255);
 for(let y=25;y<32;y++)m.fill(0,y*N+40,y*N+54);
 assert.equal(cleanMask(m,N)[25*N+40],255);
 m[32*N+40]=0;
 assert.equal(cleanMask(m,N)[25*N+40],0);
});
