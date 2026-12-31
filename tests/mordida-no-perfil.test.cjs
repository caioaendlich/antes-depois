// Mordida escura atrás do queixo no perfil (Caio, 31/12/2026 19:28): a leitura para o rosto na linha da mandíbula e chama de pele do corpo o que fica embaixo dela;
// a coluna do pescoço, medida no ponto mais estreito, cortava essa pele rente ao rosto
const test=require('node:test'),assert=require('node:assert/strict'),P=require(process.env.PARTES||'../partes.js'),N=P.N,w=430,h=430,T=Math.tan(24*Math.PI/180);
const ponto=(x,lado)=>lado==='D'?x:1-x;   // D: olha para a direita. E: a mesma cena espelhada
const mandibula=x=>.6-T*Math.max(0,.57-x);
function cena(lado,troca=0,parte=0){const p=new Uint8Array(N*N*6);for(let y=0;y<N;y++)for(let x=0;x<N;x++){const u=ponto((x+.5)/N,lado),v=(y+.5)/N,o=(y*N+x)*6;
  const face=u>.3&&u<.585&&v>.2&&v<mandibula(u),papo=u>.3&&u<.585&&v>=mandibula(u)&&v<.605,pesc=u>.3&&u<.46&&v>=.6&&v<.8,k=face?3:papo||pesc?2:v>=.8&&u>.1&&u<.6?4:u>.16&&u<=.3&&v>.15&&v<.7?1:0;p[o+k]=235;
  if(k===2&&troca&&v<mandibula(u)+.03){p[o+2]=235*(1-troca);p[o+parte]+=235*troca}}return p}
const cinza=new Float32Array(w*h).fill(.5),rosto=lado=>({top:[ponto(.49,lado),.2],nose:[ponto(.585,lado),.42],chin:[ponto(.57,lado),.6]});
function le(lado,p,ate=.592){const r=rosto(lado),m=P.mascara(P.amplia(p,cinza,w,h),w,h,r,P.pescoco(p,w,h,r),.23),em=(u,v)=>m[Math.round(v*h)*w+Math.round(ponto(u,lado)*w)];
  let papo=255,nuca=255;for(let u=.47;u<=.55;u+=.01)for(let v=mandibula(u)+.004;v<ate;v+=.004)papo=Math.min(papo,em(u,v));for(let u=.312;u<=.36;u+=.006)for(let v=.5;v<=.56;v+=.01)nuca=Math.min(nuca,em(u,v));return{papo,nuca,em}}
for(const lado of ['D','E']){
  test(`Perfil ${lado}: a pele entre o queixo e o pescoço aparece inteira, sem mordida`,()=>{const r=le(lado,cena(lado));assert.ok(r.papo>=235,String(r.papo))});
  test(`Perfil ${lado}: a pele encosta no cabelo da nuca, sem buraco escuro acima do queixo`,()=>{const r=le(lado,cena(lado));assert.ok(r.nuca>=235,String(r.nuca))});
  for(const [nome,k] of [['fundo',0],['roupa',4]])test(`Perfil ${lado}: sombra lida como ${nome} em 42% não reabre a mordida (só o último fio do contorno fica mais macio)`,()=>{const r=le(lado,cena(lado,.42,k),.584);assert.ok(r.papo>=200,String(r.papo))});
  test(`Perfil ${lado}: parede na frente do pescoço, fim do pescoço e blusa continuam fora`,()=>{const r=le(lado,cena(lado));assert.ok(r.em(.54,.66)<10,'parede '+r.em(.54,.66));assert.ok(r.em(.4,.79)<10,'fim do pescoço '+r.em(.4,.79));assert.ok(r.em(.4,.88)<10,'blusa '+r.em(.4,.88))});
}
test('Pescoço se dissolve: some aos poucos, sem degrau',()=>{const r=le('D',cena('D'));let a=255;for(let v=.6;v<.8;v+=.004){const b=r.em(.42,v);assert.ok(a-b<45,`${v.toFixed(3)}: ${a} para ${b}`);a=b}});
