// Deslocamento inverso entre pontos correspondentes. Os dois extremos usam
// os recortes originais do editor, sem reamostrar pixels por esta malha.
const PrismaMorph = (() => {
  function phase(t) {
    const u = Math.max(0, Math.min(1, (t - .70) / .24));
    return u*u*(3-2*u);
  }
  function anchors(a,b,u) {
    if (a.length < 4 || a.length !== b.length) return [];
    const pairs=[];
    for(let i=0; i<a.length; i++) {
      const x=a[i].x, y=a[i].y, dx=b[i].x-x, dy=b[i].y-y;
      // Com ângulos incompatíveis, usar fusão simples em vez de esticar o rosto.
      if(!Number.isFinite(x+y+dx+dy) || Math.hypot(dx,dy)>135) return [];
      pairs.push({x:x+u*dx,y:y+u*dy,dx,dy});
    }
    return pairs;
  }
  function delta(points,x,y) {
    let dx=0,dy=0,sum=0,near=Infinity;
    for (const p of points) {
      const d=(p.x-x)**2+(p.y-y)**2;
      near=Math.min(near,d);
      const w=1/(900+d)**1.45;
      sum+=w;dx+=w*p.dx;dy+=w*p.dy;
    }
    const k=sum ? Math.max(0,1-near/360000)**2/sum : 0;
    return [dx*k,dy*k];
  }
  function sample(src,w,h,x,y,dst,off,k) {
    x=Math.min(w-1.001, Math.max(0,x));y=Math.min(h-1.001, Math.max(0,y));
    const i=x|0,j=y|0,fx=x-i,fy=y-j,p=(j*w+i)*4,q=p+w*4;
    for(let c=0;c<3;c++) {
      const v=(src[p+c]*(1-fx)+src[p+4+c]*fx)*(1-fy)+(src[q+c]*(1-fx)+src[q+4+c]*fx)*fy;
      dst[off+c]+=v*k;
    }
  }
  // Imagens opacas sobre o mesmo fundo. Amostragem bilinear evita costuras.
  function mix(a,b,out,w,h,points,u,scale) {
    const cell=16, cols=Math.ceil(w/cell)+1, rows=Math.ceil(h/cell)+1;
    const grid=Array.from({length:rows},(_,j)=>Array.from({length:cols},(_,i)=>
      delta(points,i*cell/scale,j*cell/scale)));
    for(let y=0;y<h;y++) {
      const j=y>>4,v=(y&15)/cell;
      for(let i=0;i<cols-1;i++) {
        const l=grid[j][i],r=grid[j][i+1],s=grid[j+1][i],t=grid[j+1][i+1];
        const ax=l[0]*(1-v)+s[0]*v,ay=l[1]*(1-v)+s[1]*v;
        const bx=(r[0]*(1-v)+t[0]*v-ax)/cell,by=(r[1]*(1-v)+t[1]*v-ay)/cell;
        for(let n=0,x=i*cell;n<cell&&x<w;n++,x++) {
          const p=(y*w+x)*4,dx=(ax+n*bx)*scale,dy=(ay+n*by)*scale;
          out[p]=out[p+1]=out[p+2]=0;
          sample(a,w,h,x-u*dx,y-u*dy,out,p,1-u);
          sample(b,w,h,x+(1-u)*dx,y+(1-u)*dy,out,p,u);
          out[p+3]=255;
        }
      }
    }
  }
  return {phase,anchors,delta,mix};
})();
if(typeof module!=='undefined') module.exports=PrismaMorph;
