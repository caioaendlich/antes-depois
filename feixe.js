/* Feixe: abertura e comparação do antes e depois pela luz (aprovado por Caio em 25/12/2026, 04:39 e 05:31).
   Uma lâmina de luz com borda de prisma desce e cruza os dois rostos; quando ela passa, fica a foto original.
   Tudo roda no próprio aparelho. O relevo vem da malha do rosto, sem outro modelo. Aqui nada muda o rosto: só luz, posição e nível. */
(function(root){
'use strict';
const W=1080,H=1920,NV=160,CLR=(v,a,b)=>v<a?a:v>b?b:v;
const S=u=>{u=u<0?0:u>1?1:u;return u*u*(3-2*u)},su=(t,a,b)=>S((t-a)/(b-a)),RAD=Math.PI/180;
const ORE_D=[323,361,401],ORE_E=[93,132,177];
const BASE={lamina:[-190,700],passa:[1,0],faixa:[-900,1500,1050],mais:.35,largo:1,pen:2.6,atras:null,ganha:95,macio:175,ate:null};
const PERTO={esc:620,faixa:{A:[893,965],D:[925,1045]},t0:3.9,dura:1.2};
const JAN={t0:1.75,dura:.75,pele:[280,352,425]};
// Olhar no Depois (Caio, 29/12/2026 03:45: mostrar como o depois está bonito). Tudo já parou: o Antes recua até a metade da luz, o Depois fica um segundo sozinho, intacto, e os dois voltam iguais à foto.
// Só nas composições lado a lado: no Morph, no Foco e na Evolução o filme já termina no Depois, e a Transversal fica com o movimento dela
const OLHA={espectral:[3.42,3.84,4.86,5.38],detalhe:[3.42,3.84,4.86,5.38]};   // na Clássica não: Caio não gosta de um lado apagar enquanto o outro fica (31/12/2026 19:01)
const CENAS={
  'A-45':{olho:{A:[326,486],D:[468,1276]},esc:394,lado:42,alto:.42,rot:[[858,656],[76,1426]],ida:[-600,1130],fundo:114,perto:{...PERTO,olho:{A:[462,262],D:[458,1222]}}},
  'A-frontal':{olho:{A:[420,512],D:[656,1262]},esc:380,lado:30,alto:.45,rot:[[852,694],[64,1372]],ida:[-600,1130],fundo:204,perto:{...PERTO,olho:{A:[540,262],D:[540,1222]}}},
  'A-perfil':{olho:{A:[262,520],D:[560,1296]},esc:400,lado:44,alto:.4,rot:[[800,560],[70,1420]],ida:[-560,1150],fundo:null,nuca:250,perto:{...PERTO,olho:{A:[388,258],D:[372,1218]}}},
  'B-frontal':{olho:{A:[420,512],D:[656,1262]},esc:380,lado:22,alto:.5,rot:[[852,694],[64,1372]],ida:[-560,1470],fundo:204,lamina:[1000,-200],passa:[0,1],faixa:[-900,1900,1050],largo:2.6,pen:4.5,atras:105,ganha:60,macio:230,perto:{...PERTO,olho:{A:[540,262],D:[540,1222]}}},
  // Identidade de Caio (27/12/2026): fundo preto azulado, a luz passa pelos rostos no escuro, o acontecimento de cada modo vem sozinho e o anel fecha em volta. O último quadro é a foto. Tempos em segundos do vídeo
  ...(()=>{const base={foto:1,cx:[288,792],lado:42,alto:.42,rot:null,ida:[-520,1060],fundo:114,anel:{topo:304,raio:770,vira:1.28,folga:24},nomeY:269,seloY:1610};return {
  // os rostos sobem um pouco, o anel fecha e um pulso só traz os detalhes
  'espectral':{...base,olho:{A:[288,706],D:[792,706]},esc:342,teto:364,queixo:1052,sobe:154,janelas:{...JAN,esc:900,caixas:[{k:'A',x:66,y:1106,w:470,h:398},{k:'D',x:544,y:1106,w:470,h:398}]},
    tempo:{sobe:[0.687,2.100],anel:[0.862,3.149],disco:[0.936,2.508],pulso:2,nome:[2.25,2.80],rot:[2.64,3.04]}},
  // igual ao Espectral, com a pele em duas faixas largas
  'detalhe':{...base,olho:{A:[288,640],D:[792,640]},esc:330,teto:364,queixo:936,sobe:195,seloY:1666,janelas:{...JAN,esc:1000,caixas:[{k:'A',x:66,y:980,w:948,h:297},{k:'D',x:66,y:1285,w:948,h:297}]},
    tempo:{sobe:[0.687,2.100],anel:[0.862,3.149],disco:[0.936,2.508],pulso:2,nome:[2.25,2.80],rot:[2.64,3.04]}},
  // a câmera chega perto enquanto o anel acende e fecha em volta, num movimento só (Caio, 27/12/2026 11:46)
  'classica':{...base,olho:{A:[288,860],D:[792,860]},esc:326,teto:300,seloY:1652,perto:{esc:600,lado:true},mais:-.1,tempo:{perto:[0.784,2.480],anel:[0.784,2.480],disco:[0.784,2.480],nome:[2.20,2.75],rot:[2.45,2.85],arroba:[2.55,2.95]}},
  // Foco (Caio, 27/12/2026 15:59 e 17:09): revela, aproxima focando, para, muda, fica parado no Depois, afasta revelando. O anel acende quando a cabeça já passou por ele, senão o recorte do cabelo aparece contra o branco. Luz e câmera são um gesto só: vão juntas até a área e voltam juntas, com o anel
  'foco':{...base,so:'A',mais:-.3,olho:{A:[540,880],D:[540,880]},esc:440,seloY:1652,rotY:1590,morph:{},foco:1,dura:6.1,tempo:{antes:[.65,1],fecha:[1.064,1.855],muda:[2.195,2.765],vai:[2.42,2.66],depois:[2.62,2.90],abre:[3.441,4.541],anel:[3.921,5.161],disco:[3.661,4.561],nome:[4.661,5.161],arroba:[4.761,5.211]}},
  // Evolução (Caio, 27/12/2026 18:37): um rosto só passa pelas datas. A cada data o ponto de luz anda no anel e para; no fim o anel fecha. Os tempos saem de quantas fotos há
  'evolucao':{...base,so:'A',mais:-.3,olho:{A:[540,880],D:[540,880]},esc:440,seloY:1652,rotY:1590,morph:{},evo:{primeira:1.95,passo:1.55,onde:290},tempo:{antes:[.65,1]}},
  // o rosto muda sozinho na tela, e só depois o anel fecha
  'morph':{...base,so:'A',mais:-.3,olho:{A:[540,880],D:[540,880]},esc:440,seloY:1652,rotY:1590,morph:{},dura:5.35,tempo:{muda:[1.78,2.55],vai:[1.95,2.20],anel:[2.136,3.994],disco:[2.203,3.418],antes:[.65,1],depois:[2.22,2.52],nome:[2.83,3.38],arroba:[3.08,3.48]}}}})(),
};
const TRI=(()=>{const s='3j0y3v0b00116g6f3c2011133k3d1b6g3d3k2w1x1v4v4r443a1e2t2113140947301c373n5e5o5v221455281653142k566e6d3a5m5w5y2b0i0h241p424g0t0u1k4d4t2y5o5e3r5y5c5n4l2q0l1z1w1f1904400o0n25422j5p1e575l5k0i2j2y522i2j512d2c0h5q5n10444r3w2k14135d596s4f4e0s6v6u4h6k035g1i1w2w5d4o08396c0v595d1j2q2p2r3i1b2s4m27624b4a0q5t1d3n3r3s461b3i61671g1h191f3q5v4q3w1v1x30172y2j6e3b3c6a3m6v1r1h1g6m0k6q1a1y4c261q2o1a1h1r3z0y6b3f3933183h0j6k3q1f605q5p4a490m13114n5k5l5s103y2s1l5w5m0k1o2r0s4e4d0z6a354g4f0r5o5m5u35691a175m5o1q24253t3f381512205n3l3y1s2q6o1d2u1s1521225w605r1622544p4q5v4q454w2x1u1x3e064o3f43572o252i1t1j2z2h2i502t2s3c1r2x2w2l3t6b0f2e2d3l2u1d0e2f2e1j08092s1b3d410n0m2g2h4z063e5g2g2n2o3u4s3s5z1m4s371c631628295f031f17421p4r4v5j292a121h1a69404j321g1t1u6d6c390y3j6i2z301x3130471c1s6j1q265b3l5t3i330z3z393f1e661t1g0j3h3x651j1t035f5h0p070x646l181y1z3v3e5d6t6v3m0x1z0l4i4q4p46584u5g60562k022p4n3x3h6p4k4n1120120c122a0d1r1w1z6a0z332t1e5p5q2k4l5t5i614l4n2p6437623p346r6n6m6p5y3r4p5a4t3p4r5s0w3h186l2e2f4y2d2e4z2c2d502b2c515l2b523t2l3o241q531p24541l1p555w1l565y5r570y3z4c276n6l3f3t4x1801045l5e0w1s2u3l5x5z3u1n4m636q2r2p022m3x231n6j0o326c0p3m6a0n0o6d0m0n6e0q0m6f340q6g595a6r651k5a0s1k650r0s660t0r670u0t686v0u696m270k4m1n231o236o434x5z0k274m57435x346h6s6h3k6t3k365836614u3n3764615i6k5i3n3q4x3o1m3z0z3g324j076c320p9wata80b8e7fck9q9p8e8f7h9x9j7pckcl9x9998894v48ah9n9o968f8g7i099c9d7q7ra0bm7abz8gbcbd8mbjbb7ibdbeci9o9nbqbyc28p8q0h8i8jafaras787ybib29bbabma4a7bkbr9y936z7w8a7t0504adae718j8w8xbtbvbfbp8p0i8xb9ba8wb8b98r0g0hbubt7eahb4a98yav7hblcxcwaq7576cy78ascob3bn7w9899bl7x089m9g79bhc97x93cs949vab95awc7c6am9h74bxboa0a4ayaj7p9jc5cbcc7v7nc8a3bz7aa9899e9d7laf8xcicj9pce9icz859a7ucqctcu7o9tan8k90917o8c85ac9lcf9s9l9g7m010jco6w7tc4bvbtal74707havax5k5jbw7e96957z7lbq6ycu94767yao7d9t9iar7775bsbzby9i9t7o7l9bbs84918ja6cf9l7j8f8ebr7eab86cncs7r7q867j7k8gc0c2bv7kbbbcaybybzaza9b49a998b9rbl4o9s7sbf918v8w87889c8vb7b8969o9p858a998zcmcf0f0g8r9ybx7r0e0f8s7x9c09959p9qaeak708ub6b7065hbn8u8v91a7a4a5c3a7b19kc6c77k7j8n5f057t7l7z83b0bw5j8n7j7g7vcccdad729f7u9a88ch9n9m7ccfcm9c888b9e0a477qc7cn84bbbj9yab9v9g9lac9m9n7scacb7u0j2maac9ca876wbn5h7b739zc87n7m8cana89rbgcx7bczcy8da8atazaiajbg9rbnc4bu8y024kaxaacuct4k007f8e0b0c7g0c0d858c8dce799g967ebtbubravbx9vc5av9392c8cpc69hama2crcpctc2byaybicva2b0a97a9uctcp8sb7b68rb8b78qb9b88pbab9bpbmbaa6b5a18ibcbb83bdbc7zbebdc0c4bec2bkbf7ca8an8lc6cp9sagb57m7n04bpbw7a86939yc1bka781cnc7cuaa920292aa8hcscn72chcg7379ce71cich70cjci74ckcj9hclckbhcwcvc9bhbi76cac975cbca77cccb78cdcccz9icdcrcq6y81aw828294csagc1c36y82awbfbkc19hcvcwclcwcx9xcxbg9jbgb3a0a3c8c5b3cobocoa3b5c380acan9t9f736xcg79733p6r5a3p4b340x6u6v0x3m0pb2ao7ya2b2bia2cv9h7b9zcz7b6x73cycz78231o4m6m6n274i3j3v200b113d6g3c212013363k1b6h6g3k2v2w1v484v443b3a2t2221142z09301d1c3n0w5e5v5422555b28535514563b6e3a5u5m5y2c2b0h2524424h4g0u5a1k4t522y5e3u3r5c3l5n2q1i0l1w051f0441400n2i252j5r5p572b5l0i512j52502i510g2d0h5p5q104w443w4l2k136t5d6s0r4f0s0u6v4h4u6k5g2v1i2w1j5d0833390v65591j6o2q2r3y3i2s634m62344b0q5i5t3n4p3r46361b6168671h64193q0w5v3w311v3042172j6f6e3c356a6v2x1r1g6p6m6q3g1a4c2n262o1y1a1r383z6b383f3301180j036k1f5r605p0q4a0m4l134n5j5k5s2t102s171l5m6q0k2r1k0s4d3g0z350t4g0r5v5o5u3g351a2y175o2o1q256b3t38211520105n3y6j1s6o1c1d1s1615225y5w5r5316545u4p5v3w4q4w2w2x1x5d3e4o1e3f572h2o2i1u1t2z4z2h503b2t3c1w1r2w6i2l6b0g0f2d5t3l1d0f0e2e2z1j093c2s3d49410m4y2g4z5h065g2h2g2o3r3u3s3u5z4s623763151629055f1f1l171p5s4r5j152912681h690o40322x1g1u3a6d396b0y6i1u2z1x0a3147631c6j531q5b3y3l3i38333z3a391e67661g2m0j3x66651t5g035h1964184c1y3v583e6t3v1z4i454q463e585g5q602k4k024n6q3x6p004k110b200c0c120d1y1r1z0v6a33102t5p5n5q4l3i5t612q4l2p6l64626l6n6p5u5y4p3w4r0w6p3h6l4z2e4y502d4z512c50522b515e5l524x3t3o542453551p54561l55605w565c5y573v0y4c62276l433f4x1918045s5l0w2q1s3l5c5x3u6j1n633x6q2p2p023x6o236j6d0o6c0v0p6a6e0n6d6f0m6e6g0q6f6h346g6s596r59655a660s65670r66680t67690u68356v692r1o6o5x435z1o0k4m5c575x6r346s6s6h6t6t3k5858364u3q3n644u616k6k5i3q5z4x1m4c3z3g0p32070v6c0p7c9wa8000b7fcjck9p7f8e7h9q9x7p9qck9x8b9989b04vah7s9n967h8f7i47099d9k7qa0bsbmbz7i8gbd7k8mbb8y7ibechci9nc0bqc20i8p0h838iaf77ar78bs9bbmc2a4bkavbr938d6z8a7n7t0472ad71af8j8x7sbtbf5kbp0i9b8xba8x8wb98q8r0hbrbu7eb0aha97i8y7hbhblcwapaq766wcobn8a7w994obl08cg9m79blbh7x9293947p9v958lawc6alam747rbxa0a5a4aj9v7pc57ucb7v7t7na3azbza98b899d9b7l8x9oci9p9zcecz7v857u6ycqcu8c7oan848k917v7o857caccf9m9s9g9u7m0ja3co7tbuc4btakal707f7haxbp5kbwab7e95c07zbq826y94ap76aoce7d9iaqar75bqbsbycd9i7obq7lbs8i848j9sa69l7g7j8e9ybrab9386cs977r868f7j8gc4c0bv8g7kbcazaybzaiazb4889a8b069r4oag9sbf8j918w7x879c8w8vb895969p9a8599a68zcf8s0f8r979y7r8t0e8s087x097p959q71ae708v8ub79r06bn908u91b1a7a580c3b17q9kc78m7k8n6w5f7taf7l834vb05j8o8n7g7o7vcdauad9f877u88cgch9m9w7ccm9d9c8b9d9e47867qcn8k84bjbx9y9v7d9gac9s9m7s87ca7u9u0jaa7xc9875f6w5hcpc87m8d8ca8bl9rcx6z8datayazajb3bgbnbec48y9202ax9uaactax4k7f7g8e0c8o7g0d8a858d7dce9g7s96bt8ybuavbobxc5axav929kc8c6cqcrcta4c2aybwb07a7m9ucp8t8sb68s8rb78r8qb88q8pb98pbpba8za6a1848ibb8i83bc837zbd7zc0bebvc2bfac7cancr8lcpa69sb5017m04bmbp7a97869yc3c1a7aw81c794cu922m02aa818hcn9f72cg9z73ce7271ch7170ci7074cj749hckbibhcv7yc9bi7y76c97675ca7577cb7778cc78czcd8lcr6y8h81828h82csb5agc38l6yawagbfc1cl9hcw9xclcx9j9xbgc59jb39ka0c8boc5coa0boa3a1b5807dac9tau9f6x9fcg73',o=new Uint16Array(s.length/2);for(let i=0;i<o.length;i++)o[i]=parseInt(s.substr(i*2,2),36);return o})();
const meio=(a,b)=>[(a[0]+b[0])/2,(a[1]+b[1])/2],dist=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);

/* ---------- contas em mapas ---------- */
function media(a,w,h,r){   // média em caixa, tempo constante por ponto
  r=Math.max(0,r|0);if(!r)return a.slice();const t=new Float32Array(w*h),o=new Float32Array(w*h);
  for(let y=0;y<h;y++){let s=0,n=0;const k=y*w;for(let x=-r;x<w;x++){if(x+r<w){s+=a[k+x+r];n++}if(x-r-1>=0){s-=a[k+x-r-1];n--}if(x>=0)t[k+x]=s/n}}
  const s=new Float64Array(w);let n=0;for(let y=-r;y<h;y++){const e=y+r,d=y-r-1;if(e<h){const k=e*w;for(let x=0;x<w;x++)s[x]+=t[k+x];n++}if(d>=0){const k=d*w;for(let x=0;x<w;x++)s[x]-=t[k+x];n--}if(y>=0){const k=y*w;for(let x=0;x<w;x++)o[k+x]=s[x]/n}}
  return o;
}
function gauss(a,w,h,sg){let r=(Math.sqrt(4*sg*sg+1)-1)/2;const r0=Math.floor(r),k=[r0,Math.round(r),Math.ceil(r)];let o=a;for(const q of k)if(q>0)o=media(o,w,h,q);return o===a?a.slice():o}
function amostra(a,w,h,x,y){x=x<0?0:x>w-1.001?w-1.001:x;y=y<0?0:y>h-1.001?h-1.001:y;const i=x|0,j=y|0,u=x-i,v=y-j,k=j*w+i;return (a[k]*(1-u)+a[k+1]*u)*(1-v)+(a[k+w]*(1-u)+a[k+w+1]*u)*v}
function muda(a,w,h,W2,H2){const o=new Float32Array(W2*H2);for(let y=0;y<H2;y++){const v=(y+.5)*h/H2-.5;for(let x=0;x<W2;x++)o[y*W2+x]=amostra(a,w,h,(x+.5)*w/W2-.5,v)}return o}
function reduz(a,w,h,W2,H2){return muda(gauss(a,w,h,Math.max(.01,w/W2*.42)),w,h,W2,H2)}
function distancia(m,w,h){   // distância até o ponto apagado mais próximo (chanfro 5-7)
  const d=new Float32Array(w*h),G=1e6;for(let i=0;i<d.length;i++)d[i]=m[i]?G:0;
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){const i=y*w+x;if(!d[i])continue;let v=d[i];if(x>0)v=Math.min(v,d[i-1]+1);if(y>0){v=Math.min(v,d[i-w]+1);if(x>0)v=Math.min(v,d[i-w-1]+1.4);if(x<w-1)v=Math.min(v,d[i-w+1]+1.4)}d[i]=v}
  for(let y=h-1;y>=0;y--)for(let x=w-1;x>=0;x--){const i=y*w+x;if(!d[i])continue;let v=d[i];if(x<w-1)v=Math.min(v,d[i+1]+1);if(y<h-1){v=Math.min(v,d[i+w]+1);if(x<w-1)v=Math.min(v,d[i+w+1]+1.4);if(x>0)v=Math.min(v,d[i+w-1]+1.4)}d[i]=v}
  return d;
}
function poligono(P,w,h){const o=new Float32Array(w*h);let y0=h,y1=0;for(const p of P){y0=Math.min(y0,p[1]);y1=Math.max(y1,p[1])}
  for(let y=Math.max(0,Math.ceil(y0));y<=Math.min(h-1,y1);y++){const X=[];for(let i=0;i<P.length;i++){const a=P[i],b=P[(i+1)%P.length];if((a[1]>y)!==(b[1]>y))X.push(a[0]+(y-a[1])*(b[0]-a[0])/(b[1]-a[1]))}X.sort((a,b)=>a-b);for(let i=0;i+1<X.length;i+=2)for(let x=Math.max(0,Math.ceil(X[i]));x<=Math.min(w-1,X[i+1]);x++)o[y*w+x]=1}return o}
function casco(P){P=P.map(p=>[p[0],p[1]]).sort((a,b)=>a[0]-b[0]||a[1]-b[1]);const c=(o,a,b)=>(a[0]-o[0])*(b[1]-o[1])-(a[1]-o[1])*(b[0]-o[0]),m=q=>{const r=[];for(const p of q){while(r.length>1&&c(r[r.length-2],r[r.length-1],p)<=0)r.pop();r.push(p)}r.pop();return r};return m(P).concat(m(P.slice().reverse()))}
function resolve3(A,b){A=A.map((l,i)=>[...l,b[i]]);for(let i=0;i<3;i++){let p=i;for(let j=i+1;j<3;j++)if(Math.abs(A[j][i])>Math.abs(A[p][i]))p=j;[A[i],A[p]]=[A[p],A[i]];for(let j=0;j<3;j++)if(j!==i){const f=A[j][i]/A[i][i];for(let k=i;k<4;k++)A[j][k]-=f*A[i][k]}}return [0,1,2].map(i=>A[i][3]/A[i][i])}

/* ---------- relevo da cabeça só com a malha do rosto ----------
   P: 468 pontos [x,y,z] em pontos da grade. l: olho ao queixo. */
function relevo(P,w,h){
  const o=meio(P[33],P[263]),l=dist(P[152],o),x_=P.map(p=>(p[0]-o[0])/l),y_=P.map(p=>(p[1]-o[1])/l),z_=P.map(p=>p[2]*.55),A=[[.5,0,0],[0,.02,0],[0,0,0]],b=[0,0,0];
  // curva da cabeça só no sentido horizontal: testa, cabelo e orelha seguem essa curva, por isso a lâmina sobe reta
  for(let i=0;i<P.length;i++)if(y_[i]>-.45&&y_[i]<.55&&(Math.abs(x_[i]-x_[1])>.2||y_[i]<-.1)){const v=[x_[i]*x_[i],x_[i],1];for(let j=0;j<3;j++){for(let k=0;k<3;k++)A[j][k]+=v[j]*v[k];b[j]+=v[j]*z_[i]}}
  const c=resolve3(A,b),xa=Math.min(...x_),xb=Math.max(...x_),curva=x=>{const t=CLR(x,xa,xb);return c[0]*t*t+c[1]*t+c[2]+(2*c[0]*t+c[1])*.35*(x-t)};
  for(let i=0;i<P.length;i++){const k=S((-y_[i]-.1)/.5);z_[i]=z_[i]*(1-k)+curva(x_[i])*k}
  const z=new Float32Array(w*h).fill(1e9),m=new Float32Array(w*h),pr=new Float32Array(w*h).fill(1e9);
  for(let t=0;t<TRI.length;t+=3){const a=TRI[t],b=TRI[t+1],c=TRI[t+2],[ax,ay]=P[a],[bx,by]=P[b],[cx,cy]=P[c],d=(by-cy)*(ax-cx)+(cx-bx)*(ay-cy);if(Math.abs(d)<1e-6)continue;const mz=(P[a][2]+P[b][2]+P[c][2])/3;
    for(let y=Math.max(0,Math.floor(Math.min(ay,by,cy)));y<=Math.min(h-1,Math.ceil(Math.max(ay,by,cy)));y++)for(let x=Math.max(0,Math.floor(Math.min(ax,bx,cx)));x<=Math.min(w-1,Math.ceil(Math.max(ax,bx,cx)));x++){const u=((by-cy)*(x-cx)+(cx-bx)*(y-cy))/d,v=((cy-ay)*(x-cx)+(ax-cx)*(y-cy))/d,i=y*w+x;if(u>=-.01&&v>=-.01&&u+v<=1.01&&mz<pr[i]){pr[i]=mz;z[i]=u*z_[a]+v*z_[b]+(1-u-v)*z_[c];m[i]=1}}}
  const fz=new Float32Array(w*h),dz=new Float32Array(w*h),fora=new Uint8Array(w*h);for(let y=0;y<h;y++){const q=.16*l*S(((y-o[1])/l-.8)/.35);for(let x=0;x<w;x++){const i=y*w+x;fz[i]=curva((x-o[0])/l)+q;dz[i]=m[i]?z[i]-fz[i]:0;fora[i]=m[i]?0:1}}
  // fora da malha a diferença é levada da borda e some com a distância
  let n=dz,k=m;const pil=[];for(const s of [.03,.08,.2])pil.push([gauss(dz,w,h,s*l),gauss(m,w,h,s*l)]);const di=distancia(fora,w,h),r=new Float32Array(w*h);
  for(let i=0;i<r.length;i++){let v=dz[i];if(!m[i]){v=0;for(const [a,b] of pil)if(b[i]>.02){v=a[i]/b[i];break}v*=Math.exp(-di[i]/l/.12)}r[i]=fz[i]+v}
  const f=gauss(media(m,w,h,2).map(v=>v>.99?1:0),w,h,4),a1=gauss(r,w,h,.012*l+1),a2=gauss(r,w,h,.06*l);for(let i=0;i<r.length;i++)r[i]=a1[i]*f[i]+a2[i]*(1-f[i]);return r;
}

/* ---------- luz ---------- */
const n3=v=>{const l=Math.hypot(...v);return v.map(x=>x/l)},direcao=c=>{const al=c.lado*RAD;return n3([Math.sin(al),c.alto,Math.abs(Math.cos(al))])};
function geometria(c){const cr=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
  const D=direcao(c),off=[...c.lamina,0];let N=n3(cr(off,D));if(N[0]*c.passa[0]+N[1]*c.passa[1]<0)N=N.map(v=>-v);let V=cr(D,N);if(V[0]*off[0]+V[1]*off[1]<0)V=V.map(v=>-v);
  const A=c.olho.A,B=c.olho.D;return {D,N,V,U0:A[0]*N[0]+A[1]*N[1],V0:((A[0]+B[0])*V[0]+(A[1]+B[1])*V[1])/2}}
const NL=13,LAM=(()=>{const g=(x,c,s)=>Math.exp(-(((x-c)/s)**2)/2),L=[];for(let i=0;i<NL;i++)L.push(410+260*i/(NL-1));let R=L.map(x=>[g(x,618,38)+.10*g(x,425,15),g(x,543,34),g(x,458,24)]);const s=[0,1,2].map(k=>R.reduce((a,v)=>a+v[k],0));R=R.map(v=>{v=v.map((x,k)=>x/s[k]);const m=(v[0]+v[1]+v[2])/3;return v.map(x=>.8*x+.2*m)});return L.map((x,i)=>{let o=(1/x/x-1/558/558)*1e6;return {rgb:R[i],o:o<0?o*.75:o*1.15}})})();
function estado(t,c){const x=CLR((t+.04)/2,0,1.25),b=c.ida[0]+(c.ida[1]-c.ida[0])*(.55*x+.45*x*x),w=(15+34*S(x*1.3))*c.largo,f=1-S((t-1.62-c.mais)/.45);
  return {b,w,frente:b-((c.atras??215)-c.ganha*x)-(c.atras!=null?0:60*(c.largo-1))+1500*S((t-1.4-c.mais)/.75),contra:1-.55*su(t,.7,2.1+c.mais),vivo:f>.002,
    fx:[[b,w,46,24,15,.4+.9*t,15,f,.34],[b-88-26*t,5+3*t,90,12,26,2.1+1.1*t,11,.30*f,.3],[b+128+34*t,3.5,-60,9,20,4+.9*t,9,.20*f,.4]]}}
/* raios de um feixe atravessam um vidro ondulado e se juntam ou se abrem: o desenho de luz sai daqui (cáustica com dispersão) */
function lente(st,c,NU,raios,o){
  o.fill(0);const [UA,UB]=c.faixa,esc=(NU-1)/(UB-UA),T=lente.t?.length===raios?lente.t:(lente.t=Float32Array.from({length:raios},(_,i)=>1-Math.pow(Math.abs(2*(i+.5)/raios-1),6)));
  for(const [ce,w,cur,dob,ond,fa,dis,en,torc] of st.fx){if(en<.002)continue;const nr=w<14?Math.max(60,raios>>3):raios,pas=raios/nr;
    for(let j=0;j<NV;j++){const v=2*j/(NV-1)-1,cc=ce+cur*(v*v-.25)+ond*Math.sin(2.3*v+fa)+.45*ond*Math.sin(5.1*v-1.7*fa),ww=w*(1+torc*Math.sin(1.9*v+.6*fa+.8)),k=dob*(1+.5*Math.sin(3.1*v+fa*.7)),q=en*esc*2*ww/nr,l0=j*NU;
      for(const L of LAM){const R=L.rgb[0]*q,G=L.rgb[1]*q,B=L.rgb[2]*q,d=dis*L.o;
        for(let i=0;i<nr;i++){const x=2*(i+.5)/nr-1,g=(cc+ww*x+k*(x*x-.33)+d*(1+.8*x)-UA)*esc,a=Math.floor(g);if(a<0||a>=NU-1)continue;const r=g-a,t=T[(i*pas)|0],m=t*(1-r),n=t*r,z=3*(l0+a);o[z]+=R*m;o[z+1]+=G*m;o[z+2]+=B*m;o[z+3]+=R*n;o[z+4]+=G*n;o[z+5]+=B*n}}}}
  return o;
}
// a luz de um instante: a lâmina fina e, a partir dela, três desenhos largos da mesma luz, um sobre o outro: parede, pele e ar
function luzDe(t,c,NU,leve,P,T){
  const e=estado(t,c);lente(e,c,NU,leve?420:900,P);const k=(NU-1)/(c.faixa[1]-c.faixa[0]),F=borra1(P,NU,NV,Math.hypot(c.pen/1.2,2.3)*k*1.05,T),q=4,w=NU/q,h=NV/q,ch=[0,1,2].map(()=>new Float32Array(w*h));
  for(let y=0;y<NV;y++)for(let x=0;x<NU;x++){const i=3*(y*NU+x);if(P[i+1]){const j=(y>>2)*w+(x>>2);ch[0][j]+=P[i]/16;ch[1][j]+=P[i+1]/16;ch[2][j]+=P[i+2]/16}}
  const o=new Float32Array(w*h*9);[14/1.2,55/1.2,85/1.2].forEach((sx,n)=>ch.forEach((a,cc)=>{const b=gauss1(a,w,h,sx*k/q);for(let i=0;i<b.length;i++)o[3*(n*w*h+i)+cc]=b[i]}));return {F,o}}
function borra1(a,nu,nv,sg,tmp){   // só na horizontal, três canais
  const r=Math.max(1,Math.ceil(sg*2.6)),K=[];let s=0;for(let i=-r;i<=r;i++){const v=Math.exp(-i*i/2/sg/sg);K.push(v);s+=v}for(let i=0;i<K.length;i++)K[i]/=s;
  for(let y=0;y<nv;y++){let x0=nu,x1=-1;const l=y*nu*3;for(let x=0;x<nu;x++)if(a[l+3*x+1]){if(x<x0)x0=x;x1=x}if(x1<0){tmp.fill(0,l,l+3*nu);continue}tmp.fill(0,l,l+3*nu);
    for(let x=Math.max(0,x0-r);x<=Math.min(nu-1,x1+r);x++){let R=0,G=0,B=0;for(let i=-r;i<=r;i++){const q=x+i;if(q<x0||q>x1)continue;const z=l+3*q,k=K[i+r];R+=a[z]*k;G+=a[z+1]*k;B+=a[z+2]*k}const z=l+3*x;tmp[z]=R;tmp[z+1]=G;tmp[z+2]=B}}
  return tmp;
}

/* ---------- preparo de cada foto ----------
   e: {src, cut, lm, partes, face, colo, alt, plus, minus}. espelho: o motor pensa sempre com o rosto virado para a esquerda. */
const tela=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c};
const solta=c=>{if(c){c.width=c.height=0}};
function pontos(im,w,h,esp){const c=tela(w,h),g=c.getContext('2d',{willReadFrequently:true});g.imageSmoothingQuality='high';if(esp){g.translate(w,0);g.scale(-1,1)}g.drawImage(im,0,0,w,h);let d;try{d=g.getImageData(0,0,w,h,{colorSpace:'srgb'}).data}catch(_){d=g.getImageData(0,0,w,h).data}solta(c);return d}
const respira=()=>new Promise(r=>setTimeout(r,0));
function giroDe(lm){return Math.atan2(lm[454][2]-lm[234][2],lm[454][0]-lm[234][0])/RAD}   // rotação da cabeça: zero de frente
const vistaDe=giro=>Math.abs(giro)<15?'frente':Math.abs(giro)<50?'45':'perfil';
// nível pela cruz do rosto (glabela ao queixo): de frente os dois vão à vertical; virado, o Depois acompanha o Antes
const niveis=(a,d,vista)=>{const m=vista==='frente'?0:CLR(a,-4,4);return {A:a-m,D:d-m}};
// o mesmo nível para a foto do Morph (Caio, 31/12/2026 12:57). De cada foto: lmf (468 pontos em fila, x, y e z de 0 a 1), w e h. Em graus, no sentido da tela
function nivelDoPar(A,D){const p=(q,i)=>[q.lmf[3*i],q.lmf[3*i+1],q.lmf[3*i+2]],giro=q=>{const a=p(q,234),b=p(q,454);return Math.atan2(b[2]-a[2],b[0]-a[0])/RAD},eixo=q=>{const a=p(q,168),b=p(q,152);return Math.atan2((b[0]-a[0])*q.w,(b[1]-a[1])*q.h)/RAD};return niveis(eixo(A),eixo(D),vistaDe((giro(A)+giro(D))/2))}
function vizinho(cr,ok,w,h,H0){   // cor média do que vale em volta: perto quando há, mais longe quando não há
  const m=new Float32Array(w*h);let n=0,md=[0,0,0];for(let i=0;i<m.length;i++)if(ok(i)){m[i]=1;n++;for(let c=0;c<3;c++)md[c]+=cr[c][i]}
  const s1=7*H0/1867,q1=gauss(m,w,h,s1),q2=gauss(m,w,h,s1*5);return cr.map((c,k)=>{const v=c.map((x,i)=>x*m[i]),a=gauss(v,w,h,s1),b=gauss(v,w,h,s1*5),f=md[k]/Math.max(n,1);return a.map((x,i)=>{const t=Math.min(1,q1[i]*25),l=q2[i]>2e-3?b[i]/q2[i]:f;return q1[i]>1e-4?x/q1[i]*t+l*(1-t):l})})}
// o que só a linha principal consegue fazer: tirar os pontos das telas da foto
function leitura(e,esp){
  const FW=e.src.width,FH=e.src.height,kf=Math.min(1,2000/FH,2000/FW),w=Math.round(FW*kf),h=Math.round(FH*kf),km=Math.min(1,860/Math.max(w,h)),mw=Math.round(w*km),mh=Math.round(h*km);
  return {w,h,km,mw,mh,lm:e.lm,face:e.face,partes:e.partes,alt:e.alt,vazado:e.vazado?{fio:e.vazado.fio}:null,sm:pontos(e.src,mw,mh,esp),ca:pontos(e.cut,mw,mh,esp),mais:e.plus?pontos(e.plus,mw,mh,esp):null,menos:e.minus?pontos(e.minus,mw,mh,esp):null,I:pontos(e.src,w,h,esp),C:pontos(e.cut,w,h,esp)}}
const cabeca=(e,esp)=>cabecaDe(leitura(e,esp),esp);
async function cabecaDe(e,esp){
  const X=PrismaPartes,{w,h,km,mw,mh}=e,r={w,h};
  const lm=e.lm.slice(0,468).map(q=>[(esp?1-q[0]:q[0])*w,q[1]*h,q[2]*w]),o=meio(lm[33],lm[263]),l=dist(lm[152],o);Object.assign(r,{lm,o,l,q1:lm[152][1],eixo:Math.atan2(lm[152][0]-lm[168][0],lm[152][1]-lm[168][1])/RAD});
  // leitura das partes, no tamanho das máscaras
  const face=esp?{nose:[1-e.face.nose[0],e.face.nose[1]],chin:[1-e.face.chin[0],e.face.chin[1]],top:[1-e.face.top[0],e.face.top[1]]}:e.face;let pt=e.partes;
  if(esp){pt=new Uint8Array(e.partes.length);const N=X.N;for(let y=0;y<N;y++)for(let x=0;x<N;x++)for(let k=0;k<6;k++)pt[(y*N+x)*6+k]=e.partes[(y*N+N-1-x)*6+k]}
  const sm=e.sm,cz=new Float32Array(mw*mh);for(let i=0;i<cz.length;i++)cz[i]=(sm[4*i]*.3+sm[4*i+1]*.59+sm[4*i+2]*.11)/255;
  const amp=X.amplia(pt,cz,mw,mh),colo=X.pescoco(pt,w,h,face),alt=e.alt??.23;let vis=Float32Array.from(X.mascara(amp,mw,mh,face,colo,alt),v=>v/255);const [,cab,corpo,rosto,roupa,outro]=amp;await respira();
  // pescoço: uma coluna só, na largura dele, que se dissolve por igual até o fim do segundo terço.
  // Onde a roupa entra nessa coluna (decote, gola), ela continua ali na sombra. Assim o desenho do pescoço não depende do corte da blusa.
  const lq=l*km,qy=r.q1*km,pano=new Float32Array(mw*mh);{const q=new Uint8Array(pt);for(let k=0;k<q.length;k+=6){q[k+2]=Math.min(255,q[k+2]+q[k+4]);q[k+4]=0}const a2=X.amplia(q,cz,mw,mh),cq=X.pescoco(q,w,h,face),fw=face.chin&&Math.abs(face.chin[1]-face.top[1])*h/w,bom=colo&&colo.r-colo.l>.34*fw,mg=X.mascara(a2,mw,mh,face,bom?colo:cq||colo,alt);
    r.gola=!bom;for(let i=0;i<mg.length;i++){const v=Math.max(vis[i],mg[i]/255);pano[i]=CLR((v-vis[i])/Math.max(v,.02)*1.4,0,1)*CLR(roupa[i]*1.8,0,1)*(bom?1:.86);vis[i]=v}
    const larga=media(pano,mw,mh,Math.max(1,Math.round(.028*lq))),suave=gauss(pano.map((v,i)=>Math.max(v,Math.min(bom?1:.86,larga[i]*2.6))),mw,mh,.012*lq);for(let i=0;i<pano.length;i++)pano[i]=suave[i]}   // passa um pouco da divisa, para a beira clara da gola não virar um risco
  // cabelo que a própria foto cortou (à esquerda ou em cima) se dissolve, em vez de acabar em linha reta
  {const ca=e.ca,fx0=Math.min(...lm.map(p=>p[0]))*km,fy0=Math.min(...lm.map(p=>p[1]))*km,beira=(n,alc,at,mul)=>{const t=new Float32Array(n);let s=0;for(let i=0;i<n;i++)if(at(i)>.35){t[i]=1;s++}if(s<n*.02||alc<4)return;const f=gauss(t,n,1,.12*lq).map(v=>Math.min(1,v*1.8));mul(f,alc)};
    beira(mh,Math.min(.34*lq,.7*fx0),y=>ca[4*(y*mw+1)+3]/255*vis[y*mw+1],(f,q)=>{for(let y=0;y<mh;y++)if(f[y]>.01)for(let x=0;x<q*1.3&&x<mw;x++)vis[y*mw+x]*=1-f[y]*(1-S((x+q*.12*Math.sin(y/lq*5))/q))});
    beira(mw,Math.min(.2*lq,.7*fy0),x=>ca[4*(mw+x)+3]/255*vis[mw+x],(f,q)=>{for(let y=0;y<q*1.3&&y<mh;y++)for(let x=0;x<mw;x++)vis[y*mw+x]*=1-f[x]*(1-S((y+q*.12*Math.sin(x/lq*5))/q))})}
  if(e.mais){const d=e.mais;for(let i=0;i<vis.length;i++){vis[i]=Math.max(vis[i],d[4*i+3]/255)}}
  await respira();
  // recorte: a parede que aparece entre os cachos volta a ser fundo
  const {I,C}=e,mi=vazado(X.miolo(amp,mw,mh),e.vazado,mw,mh,esp),apag=e.menos,h2=h>>1,w2=w>>1,n2=w2*h2;
  const lI=new Float32Array(n2),cr=[0,1,2].map(()=>new Float32Array(n2)),a2=new Float32Array(n2);for(let y=0;y<h2;y++)for(let x=0;x<w2;x++){const i=y*w2+x,j=4*((y*2)*w+x*2),k=4*((y*2+1)*w+x*2+1);for(let c=0;c<3;c++)cr[c][i]=(I[j+c]+I[k+c])/510;lI[i]=.299*cr[0][i]+.587*cr[1][i]+.114*cr[2][i];a2[i]=(C[j+3]+C[k+3])/510}
  const M2=a=>muda(a,mw,mh,w2,h2),cab2=M2(cab),pele2=M2(corpo.map((v,i)=>Math.min(1,v+rosto[i]))),naoc=M2(roupa.map((v,i)=>Math.min(1,v+outro[i])));let W2=null,viz=null,P=null,vao=null;
  const mc=media(cab2.map(v=>v>.3?1:0),w2,h2,Math.round(15*h/1867)),e4=v=>Math.max(1,Math.round(v*h/1867));{
    const g=8,gw=Math.max(8,Math.round(w/g)),gh=Math.max(8,Math.round(h/g)),lg=media(a2,w2,h2,e4(11)),longe=new Float32Array(n2);for(let i=0;i<n2;i++)longe[i]=lg[i]<.004&&cab2[i]+pele2[i]+naoc[i]<.2?1:0;
    const ml=reduz(longe,w2,h2,gw,gh),cl=cr.map(c=>reduz(c.map((v,i)=>v*longe[i]),w2,h2,gw,gh)),soma=new Float32Array(gw*gh),cs=cl.map(()=>new Float32Array(gw*gh));
    for(const [s,p] of [[6,1],[16,1],[45,1e-3]]){const m=gauss(ml,gw,gh,s);for(let i=0;i<soma.length;i++)soma[i]+=m[i]*p;cl.forEach((c,k)=>{const q=gauss(c,gw,gh,s);for(let i=0;i<q.length;i++)cs[k][i]+=q[i]*p})}
    if(ml.reduce((a,v)=>a+v,0)>gw*gh*.01){P=cs.map(c=>muda(c.map((v,i)=>v/Math.max(soma[i],1e-7)),gw,gh,w2,h2));
      const lP=new Float32Array(n2);for(let i=0;i<n2;i++)lP[i]=.299*P[0][i]+.587*P[1][i]+.114*P[2][i];const fundoCab=media(a2,w2,h2,e4(15)),sol=new Float32Array(n2);let sc=0,nc=0;for(let i=0;i<n2;i++)if(cab2[i]>.6&&fundoCab[i]>.985){sol[i]=1;sc+=lI[i];nc++}
      if(nc>200){const med=sc/nc,sg=30*h/1867,a=gauss(sol,w2,h2,sg),b=gauss(lI.map((v,i)=>v*sol[i]),w2,h2,sg);vao=new Float32Array(n2);const fr=media(a2,w2,h2,e4(45)),fr2=media(a2,w2,h2,e4(90)),perto=new Float32Array(n2),mg=media(mc.map(v=>v>.05?1:0),w2,h2,e4(26)),zona=new Float32Array(n2),furo=new Float32Array(n2);
        for(let i=0;i<n2;i++){vao[i]=lP[i]-(a[i]>.004?b[i]/a[i]:med);const alto=1-S(((i/w2|0)*2-lm[10][1])/(.15*l)),z=Math.max(S((mc[i]-.02)/.1),alto*S(mg[i]*8))*(1-S((pele2[i]-.25)/.25))*(1-S((naoc[i]-.25)/.25)*(1-alto));zona[i]=z*(1-S((fr[i]-.95)/.04));perto[i]=z*(1-S((fr2[i]-.965)/.03));
          const dc=Math.max(Math.abs(cr[0][i]-lI[i]-P[0][i]+lP[i]),Math.abs(cr[1][i]-lI[i]-P[1][i]+lP[i]),Math.abs(cr[2][i]-lI[i]-P[2][i]+lP[i]));furo[i]=perto[i]>.5&&vao[i]>.46&&lI[i]>lP[i]-.3*vao[i]&&dc<.1?1:0}
        const f1=media(furo,w2,h2,1).map(v=>v>.95?1:0),f2=media(f1,w2,h2,e4(8)),beira=media(a2,w2,h2,e4(7));W2=new Float32Array(n2);for(let i=0;i<n2;i++)W2[i]=S((vao[i]-.44)/.12)*Math.max(perto[i]*S(f2[i]*14),zona[i]*(1-S((beira[i]-.86)/.12)));W2=media(W2,w2,h2,1);r.furos=f1.reduce((s,v)=>s+v,0)|0;
        viz=vizinho(cr,i=>a2[i]>.95&&cab2[i]>.4&&W2[i]<.3,w2,h2,h);P.push(lP)}}}
  // onde já é fundo, a cor é a da pessoa ao lado: a parede não vaza na redução da textura
  const fora=vizinho(cr,i=>a2[i]>.97&&!(W2&&W2[i]>.3),w2,h2,h);await respira();
  const cor=new Uint8Array(w*h*4);for(let y=0;y<h;y++){const y2=Math.min(h2-1,y>>1),my=Math.min(mh-1.001,Math.max(0,(y+.5)*mh/h-.5)),ma=my|0,fy=my-ma;for(let x=0;x<w;x++){const i=y*w+x,j=4*i,k=y2*w2+Math.min(w2-1,x>>1),mx=Math.min(mw-1.001,Math.max(0,(x+.5)*mw/w-.5)),na=mx|0,fx=mx-na,mk=ma*mw+na,bi=(m)=>(m[mk]*(1-fx)+m[mk+1]*fx)*(1-fy)+(m[mk+mw]*(1-fx)+m[mk+mw+1]*fx)*fy;
    let a=C[j+3]/255;const dentro=bi(mi)/255;if(dentro>a&&!apag)a=dentro;let R=I[j],G=I[j+1],B=I[j+2];if(a<.97&&a>.02&&C[j+3]>5){R=C[j];G=C[j+1];B=C[j+2]}   // na borda, a cor limpa do recorte do app
    if(W2&&W2[k]>.004){const q=W2[k],li=(.299*I[j]+.587*I[j+1]+.114*I[j+2])/255,lz=CLR((P[3][k]-li)/Math.max(vao[k],.05)*1.25-.04,0,1);a=a*(1-q)+Math.min(a,lz)*q;if(a<.985&&a>.02){   // o fio perde a luz da parede que passa por ele
        const v=1/Math.max(a,.12),u=q*S((.985-a)/.12),F=(X,I_,c)=>X*(1-u)+CLR((I_-(1-a)*P[c][k]*255)*v,0,I_)*u;R=F(R,I[j],0);G=F(G,I[j+1],1);B=F(B,I[j+2],2)}
      const t=q*(1-S((a-.15)/.4));if(viz[1][k]>0&&t>0){R=R*(1-t)+viz[0][k]*255*t;G=G*(1-t)+viz[1][k]*255*t;B=B*(1-t)+viz[2][k]*255*t}}
    if(a<.12){const t=1-S((a-.04)/.08);R=R*(1-t)+fora[0][k]*255*t;G=G*(1-t)+fora[1][k]*255*t;B=B*(1-t)+fora[2][k]*255*t}
    cor[j]=R;cor[j+1]=G;cor[j+2]=B;cor[j+3]=CLR((a-.06)/.92,0,1)*255}}
  await respira();
  // pedaço solto, sem ligação com o rosto, sai
  {const g=Math.max(2,Math.round(w/200)),gw=Math.ceil(w/g),gh=Math.ceil(h/g),v=new Uint8Array(gw*gh);for(let y=0;y<gh;y++)for(let x=0;x<gw;x++){const i=Math.min(h-1,y*g)*w+Math.min(w-1,x*g),m=Math.min(mh-1,(y*g*mh/h)|0)*mw+Math.min(mw-1,(x*g*mw/w)|0);v[y*gw+x]=cor[4*i+3]*vis[m]>50?1:0}const s=[Math.round(lm[1][1]/g)*gw+Math.round(lm[1][0]/g)];if(v[s[0]]){v[s[0]]=2;while(s.length){const i=s.pop(),x=i%gw,y=i/gw|0;for(const [p,q] of [[x-1,y],[x+1,y],[x,y-1],[x,y+1],[x-1,y-1],[x+1,y+1],[x+1,y-1],[x-1,y+1]])if(p>=0&&q>=0&&p<gw&&q<gh&&v[q*gw+p]===1){v[q*gw+p]=2;s.push(q*gw+p)}}
    const so=new Float32Array(gw*gh);let tem=0;for(let i=0;i<v.length;i++)if(v[i]===1){so[i]=1;tem++}if(tem){const b=media(so,gw,gh,1);for(let y=0;y<h;y++)for(let x=0;x<w;x++){const q=amostra(b,gw,gh,x/g,y/g);if(q>0)cor[4*(y*w+x)+3]*=1-S(q*4)}}}}
  // olhos e cabelo, para o brilho não nascer onde não deve
  const olho=new Float32Array(mw*mh);for(const L of [[33,160,158,133,153,144],[263,387,385,362,380,373]]){const p=poligono(L.map(i=>[lm[i][0]*km,lm[i][1]*km]),mw,mh);for(let i=0;i<p.length;i++)if(p[i])olho[i]=1}const ol=gauss(media(olho,mw,mh,1).map(v=>v>0?1:0),mw,mh,1.2),cb=gauss(cab,mw,mh,3),mask=new Uint8Array(mw*mh*4);for(let i=0;i<vis.length;i++){mask[4*i]=vis[i]*255+.5;mask[4*i+1]=pano[i]*255;mask[4*i+2]=ol[i]*255;mask[4*i+3]=cb[i]*255}
  // relevo na grade (olho ao queixo = 90) e inclinação da pele (olho ao queixo = 300)
  const kg=90/l,gw=Math.round(w*kg),gh=Math.round(h*kg),z=relevo(lm.map(p=>p.map(v=>v*kg)),gw,gh),ag=new Float32Array(gw*gh),cg=new Float32Array(gw*gh);await respira();
  {const n=new Float32Array(gw*gh);for(let y=0;y<h;y+=2){const gy=Math.min(gh-1,(y*kg)|0);for(let x=0;x<w;x+=2){const g=gy*gw+Math.min(gw-1,(x*kg)|0),i=4*(y*w+x),m=Math.min(mh-1,(y*mh/h)|0)*mw+Math.min(mw-1,(x*mw/w)|0),a=cor[i+3]/255*vis[m];ag[g]+=a;cg[g]+=a*(cor[i]+cor[i+1]+cor[i+2])/765;n[g]++}}for(let i=0;i<ag.length;i++)if(n[i]){ag[i]/=n[i];cg[i]/=n[i]}}
  r.sil={a:ag,c:cg,f:media(poligono(casco(lm.map(p=>[p[0]*kg,p[1]*kg])),gw,gh),gw,gh,5).map(v=>v>.02?1:0)};Object.assign(r,{gw,gh,kg,z,cor,mask,mw,mh});
  // rosto e orelha: a leitura das partes chama a orelha de pele do corpo. Só acima da boca e perto do rosto
  {const p=Float32Array.from(r.sil.f),N=X.N,qd=X.quadro(w,h),yb=lm[17][1]*kg,yt=lm[10][1]*kg;for(let y=Math.max(0,yt|0);y<Math.min(gh,yb);y++){let l=1e9,d=-1;for(let x=0;x<gw;x++)if(r.sil.f[y*gw+x]){l=Math.min(l,x);d=x}if(d<0)continue;
    for(let x=Math.max(0,l-75);x<Math.min(gw,d+76);x++){const u=Math.min(N-1,((qd.x+(x+.5)/gw*qd.w)*N)|0),v=Math.min(N-1,((qd.y+(y+.5)/gh*qd.h)*N)|0);if(pt[(v*N+u)*6+2]>128&&ag[y*gw+x]>.5)p[y*gw+x]=1}}r.sil.p=media(p,gw,gh,3).map(v=>v>.02?1:0)}
  let be=0,nb=0;for(let y=0;y<gh*.72;y++){be+=Math.max(ag[y*gw+gw-1],ag[y*gw+gw-2]);nb++}r.cortado=be/nb>.06;return r;
}
// alça de cabelo com parede dentro não é miolo da pessoa
function vazado(m,z,w,h,esp){if(!z)return m;const N=Math.round(Math.sqrt(z.fio.length));for(let i=0;i<m.length;i++){let x=((i%w+.5)*N/w)|0;if(esp)x=N-1-x;const j=Math.min(N-1,((i/w|0)+.5)*N/h|0)*N+x;m[i]*=1-Math.min(1,z.fio[j]/50)}return m}
function normais(r,D){   // depende da direção da luz só na sombra própria
  const k=Math.min(1,300/r.l),w=Math.round(r.w*k),h=Math.round(r.h*k),q=k/r.kg,{gw,gh}=r,al=new Float32Array(w*h),lu=new Float32Array(w*h),e=350/300;
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){const X=(x+.5)/k,Y=(y+.5)/k,i=4*(Math.min(r.h-1,Y|0)*r.w+Math.min(r.w-1,X|0)),j=4*(Math.min(r.h-1,(Y+.7/k)|0)*r.w+Math.min(r.w-1,(X+.7/k)|0)),g=a=>Math.pow(a/255,2.2),t=y*w+x;lu[t]=(.299*(g(r.cor[i])+g(r.cor[j]))+.587*(g(r.cor[i+1])+g(r.cor[j+1]))+.114*(g(r.cor[i+2])+g(r.cor[j+2])))/2;al[t]=r.cor[i+3]/255}
  const bl=gauss(lu,w,h,3.5/e),po=new Float32Array(w*h);for(let y=0;y<h;y++)for(let x=0;x<w;x++){const i=y*w+x,m=4*(Math.min(r.mh-1,(y*r.mh/h)|0)*r.mw+Math.min(r.mw-1,(x*r.mw/w)|0));po[i]=-9/e*CLR(lu[i]-bl[i],-.05,.05)*(al[i]>.6?1:0)*(1-.8*r.mask[m+3]/255)}
  const so=new Float32Array(gw*gh).fill(1),u=90/350;let T=0;for(let i=1;i<60;i++){T+=2+.18*i;const dx=D[0]*T*u,dy=D[1]*T*u,dz=D[2]*T*u;for(let y=0;y<gh;y++)for(let x=0;x<gw;x++){const p=y*gw+x;if(so[p]<=0||r.sil.a[p]<.02)continue;const X=x-dx,Y=y-dy;if(X<0||Y<0||X>gw-1||Y>gh-1||amostra(r.sil.a,gw,gh,X,Y)<.3)continue;const v=1-CLR((r.z[p]-dz-amostra(r.z,gw,gh,X,Y)-4*u)/((5+.11*T)*u),0,1);if(v<so[p])so[p]=v}}
  const s2=gauss(so,gw,gh,.8),bd=distancia(r.sil.a.map(v=>v>.5?1:0),gw,gh),gx=new Float32Array(gw*gh),gy=new Float32Array(gw*gh);for(let y=1;y<gh-1;y++)for(let x=1;x<gw-1;x++){const i=y*gw+x;gx[i]=(r.z[i+1]-r.z[i-1])/2;gy[i]=(r.z[i+gw]-r.z[i-gw])/2}
  const o=new Float32Array(w*h*4);for(let y=0;y<h;y++)for(let x=0;x<w;x++){const i=y*w+x,X=(x+.5)/q-.5,Y=(y+.5)/q-.5;let zx=amostra(gx,gw,gh,X,Y),zy=amostra(gy,gw,gh,X,Y);if(x>0&&y>0&&x<w-1&&y<h-1){zx+=((po[i+1]-po[i-1])*2+po[i+1-w]-po[i-1-w]+po[i+1+w]-po[i-1+w])/8;zy+=((po[i+w]-po[i-w])*2+po[i+w-1]-po[i-w-1]+po[i+w+1]-po[i-w+1])/8}const L=Math.sqrt(zx*zx+zy*zy+1);o[4*i]=zx/L;o[4*i+1]=zy/L;o[4*i+2]=amostra(s2,gw,gh,X,Y);o[4*i+3]=1-S(amostra(bd,gw,gh,X,Y)/r.kg*(350/r.l)/26)}
  return {w,h,d:o};
}

/* ---------- linhas de trabalho (29/12/2026) ----------
   Ler as duas fotos e calcular a luz de cada quadro são contas puras. Aqui elas rodam fora da linha principal, as duas ao mesmo tempo, e a tela não para.
   Onde não der, ou se uma falhar, a mesma conta roda no lugar de sempre, com o mesmo resultado. Sem serviço por 20 s, as linhas fecham e a memória volta */
const Obra={L:null,id:0,t:0,
  abre(){if(this.L!==null)return this.L||null;try{if(typeof Worker!=='function'||typeof document==='undefined')return this.L=false,null;
    this.L=[0,1].map(()=>{const q={w:new Worker('leitor.js'),n:0,E:new Map()};q.w.onmessage=({data:d})=>{const f=q.E.get(d.id);if(!f)return;q.E.delete(d.id);d.erro?f.no(new Error(d.erro)):f.ok(d.r)};q.w.onerror=e=>{e.preventDefault?.();this.cai()};return q})}catch(_){this.L=false}return this.L||null},
  cai(){const L=this.L;this.L=false;for(const q of L||[]){q.w.terminate();for(const f of q.E.values())f.no(new Error('linha de trabalho parou'))}},
  fecha(){for(const q of this.L||[])q.w.terminate();this.L=null},
  faz(tipo,dados,leva=[],prazo=3e4){const L=this.abre();if(!L)return Promise.reject(new Error('sem linha de trabalho'));clearTimeout(this.t);const q=L[0].n<=L[1].n?L[0]:L[1],id=++this.id;q.n++;
    return new Promise((ok,no)=>{q.E.set(id,{ok,no});q.w.postMessage({id,tipo,dados},leva);setTimeout(()=>{if(q.E.delete(id))no(new Error('demorou demais'))},prazo)}).finally(()=>{q.n--;if(this.L&&this.L.every(q=>!q.n)){clearTimeout(this.t);this.t=setTimeout(()=>this.fecha(),2e4)}})}};
// tudo o que é memória dentro de um resultado, para passar de uma linha à outra sem copiar
const memoria=(v,b=new Set())=>{if(ArrayBuffer.isView(v))b.add(v.buffer);else if(v&&typeof v==='object')for(const q of Object.values(v))memoria(q,b);return b};
const contas={cabeca:async({p,esp,D})=>{const r=await cabecaDe(p,esp);if(D)r.nm=Object.assign(normais(r,D),{dir:D.join()});return r},luz:({t,c,NU})=>luzDe(t,c,NU,false,contas.P?.length===NU*NV*3?contas.P:(contas.P=new Float32Array(NU*NV*3)),new Float32Array(NU*NV*3))};
async function leCabeca(e,esp){
  if(Obra.abre())try{const p=leitura(e,esp),{partes,vazado,lm,face,...q}=p;return await Obra.faz('cabeca',{p,esp,D:direcao(CENAS.espectral)},[...memoria(q)])}catch(x){console.warn('leitura',x)}
  return cabeca(e,esp)}

/* ---------- enquadramento pela silhueta ---------- */
const Q=4,FO=60,LW=W/Q+2*FO,LH=H/Q+2*FO;
class Sil{
  constructor(r,niv){this.r=r;this.g=niv*RAD}
  poe(mapa,o,E){const r=this.r,{gw,gh,kg}=r,e=E/90/Q,c=Math.cos(this.g)/e,s=Math.sin(this.g)/e,a=mapa,out=new Float32Array(LW*LH),ox=r.o[0]*kg,oy=r.o[1]*kg,X0=o[0]/Q+FO,Y0=o[1]/Q+FO;
    for(let y=0;y<LH;y++)for(let x=0;x<LW;x++){const dx=x-X0,dy=y-Y0,u=ox+c*dx+s*dy,v=oy-s*dx+c*dy;if(u<0||v<0||u>gw-1||v>gh-1)continue;out[y*LW+x]=amostra(a,gw,gh,u,v)}return out}
  a(o,E){return this.poe(this.r.sil.a,o,E)} f(o,E){return this.poe(this.r.sil.f,o,E)} p(o,E){return this.poe(this.r.sil.p,o,E)} c(o,E){return this.poe(this.r.sil.c,o,E)}
}
function lados(a,yc=9999){let l=1e9,r=-1e9,t=1e9,b=-1e9;for(let y=0;y<LH;y++)for(let x=0;x<LW;x++)if(a[y*LW+x]>.4){const X=(x-FO)*Q,Y=(y-FO)*Q;if(Y<=yc){l=Math.min(l,X);r=Math.max(r,X)}t=Math.min(t,Y);b=Math.max(b,Y)}return [l,r,t,b]}
function livre(m,x,y,w=176,h=100,f=10){for(let j=((y-f)/Q|0)+FO;j<((y+h+f)/Q|0)+FO;j++)for(let i=((x-f)/Q|0)+FO;i<((x+w+f)/Q|0)+FO;i++)if(m[j*LW+i]>=.12)return false;return true}
const faixa=(a,b,p)=>{const o=[];for(let i=a;i<b;i+=p)o.push(i);return o};
function rotulo(m,xs,y0,ys,w=176,h=100){let k=null,v=1e9;for(const x of xs)for(const y of ys){const q=Math.abs(y-y0)+.6*Math.abs(x-xs[0]);if(q<v&&livre(m,x,y,w,h)){v=q;k=[x,y]}}return k}
const cruza=(a,b)=>{for(let i=0;i<a.length;i++)if(a[i]*b[i]>=.35)return true;return false};
function desce(a,k){const o=new Float32Array(a.length);if(k>=0)o.set(a.subarray(0,a.length-k*LW),k*LW);else o.set(a.subarray(-k*LW));return o}
function empilha(A,D,ol,emax){
  for(let E=emax|0;E>296;E-=6){let a=A.a([ol.A[0],600],E),[l,r,t]=lados(a,600+E);const xa=ol.A[0]+CLR(16-l,0,80)-CLR(r-1070,0,60),ya=600-t+56;a=A.a([xa,ya],E);const f=A.f([xa,ya],E);
    let d=D.a([ol.D[0],900],E),[L,R]=lados(d,900+E);const xd=ol.D[0]-CLR(R-1066,0,90)+CLR(14-L,0,60);d=D.a([xd,900],E);const b=lados(d)[3];let yd=Math.round(ya+E),dd=null;for(;yd<ya+E*2.4;yd+=8){dd=desce(d,Math.round((yd-900)/Q));if(!cruza(dd,f))break}
    if(b+yd-900<=1880)return {E,oa:[Math.round(xa),Math.round(ya)],od:[Math.round(xd),yd],a,d:dd}}
  return null}
// centro da cabeça em relação ao meio dos olhos, em olho-queixo: de frente é o eixo do rosto; virado, o meio entre o perfil e a nuca
function centroDe(X,frente){const r=X.r,c=Math.cos(X.g),s=Math.sin(X.g),px=i=>(c*(r.lm[i][0]-r.o[0])-s*(r.lm[i][1]-r.o[1]))/r.l;if(frente)return (px(234)+px(454))/2;
  const E=300,a=X.a([540,600],E),f=X.f([540,600],E);let l=1e9,d=-1e9;for(let y=560;y<700;y+=Q)for(let x=0;x<LW;x++){const i=((y/Q|0)+FO)*LW+x,p=(x-FO)*Q;if(f[i]>.5)l=Math.min(l,p);if(a[i]>.5)d=Math.max(d,p)}return ((l+Math.min(d,l+1.95*E))/2-540)/E}
/* lado a lado: cada rosto fica no centro da sua coluna (a mesma da janela embaixo), olhos na mesma linha, mesmo tamanho.
   Só diminui quando o cabelo de um cobriria o rosto do outro ou o rosto sairia do quadro. */
function ladeado(A,D,cx,ye,emax,emin,teto,chao,frente,qx=1e9){
  const of=frente?[centroDe(A,1),centroDe(D,1)]:(v=>[v,v])((centroDe(A)+centroDe(D))/2);let R=null;
  for(let E=emax|0;E>=emin;E-=4){const xa=cx[0]-of[0]*E,xd=cx[1]-of[1]*E;let y=ye,a=A.a([xa,y],E),d=D.a([xd,y],E),la=lados(a),ld=lados(d);const dy=Math.max(0,teto-Math.min(la[2],ld[2]));if(dy){y+=dy;a=A.a([xa,y],E);d=D.a([xd,y],E)}
    const fa=A.f([xa,y],E),fd=D.f([xd,y],E);R={E,oa:[Math.round(xa),Math.round(y)],od:[Math.round(xd),Math.round(y)],a,d};
    if(y+E<=qx&&Math.max(la[3],ld[3])+dy<=chao&&lados(fa)[0]>=6&&lados(fd)[1]<=W-6&&!cruza(d,fa)&&!cruza(a,fd))break}
  return R}
// o anel do Espectral: órbita vista em perspectiva, fina longe e larga perto. Vira com o rosto e fica acima do cabelo, medida coluna por coluna
const VIRA={frente:0,'45':15,perfil:24};
function ajustaAnel(c,a,d,vista){c.rol=-(VIRA[vista]||0)*Math.PI/180;const top=[];for(let i=0;i<W;i+=Q){let y=H;const x=(i/Q|0)+FO;for(let j=FO;j<LH-FO;j++){const k=j*LW+x;if(a[k]>.3||d[k]>.3){y=(j-FO)*Q;break}}top.push(y)}
  const PV=.60,RD=c.anel.raio*(vista==='frente'?1:c.anel.vira),T=c.anel.topo,HD=(1893-T)/(1/(1-PV)+1/(1+PV)),Y=T+HD/(1+PV),q=new Float64Array(W/Q).fill(H),ca=Math.cos(c.rol),sa=Math.sin(c.rol),m=RD/Math.sqrt(1-PV*PV),ek=794.5/Math.hypot(m*sa,794.5*ca);
  for(let t=-2.4;t<=2.4;t+=.002){const b=-Math.cos(t),w=1/(1-PV*b),x=540+RD*w*Math.sin(t),y=Y+HD*b*w,k=Math.round((540+ek*(ca*(x-540)-sa*(y-1098.5)))/Q);if(k>=0&&k<q.length)q[k]=Math.min(q[k],1098.5+ek*(sa*(x-540)+ca*(y-1098.5)))}
  c.pv=[PV,RD,HD,Y];let g=1e9;for(let i=0;i<top.length;i++)g=Math.min(g,top[i]-q[i]);return g}
/* Clássica virada: os dois rostos ocupam a largura toda. A folga é medida linha por linha, porque o nariz de um avança onde a orelha do outro já acabou.
   O da frente passa por cima do cabelo do outro, nunca da pele (Caio, 27/12/2026: menos espaço vazio de lado) */
function viradas(c,A,D,vista){
  const P=c.perto,y0=860,VAO=4,LADO=5;
  for(let E=P.escLado||420;E>=300;E-=4){const pa=A.p([540,y0],E),pd=D.p([540,y0],E),fa=lados(pa,y0+.92*E),fd=lados(pd,y0+.92*E);let xa=540+LADO-fa[0],xd=540+W-LADO-fd[1],g=1e9;
    for(let j=FO;j<(y0+.92*E)/Q+FO;j++){let d=-1,l=1e9;for(let i=0;i<LW;i++){if(pa[j*LW+i]>.4)d=i;if(pd[j*LW+i]>.4&&i<l)l=i}if(d>=0&&l<1e9)g=Math.min(g,(l-d)*Q+xd-xa)}
    if(g<VAO&&E>300)continue;const s=Math.min(60,Math.max(0,(g-VAO)/3));xa=Math.round(xa+s);xd=Math.round(xd-s);
    const ar=fa[1]+xa-540,dl=fd[0]+xd-540,corta=(m,x,esq)=>{for(let y=0;y<LH;y++)for(let i=0;i<LW;i++)if(((i-FO)*Q<x)!==esq)m[y*LW+i]=0;return m};
    const a=corta(A.a([xa,y0],E),ar+40,true),d=corta(D.a([xd,y0],E),dl-44,false),ga=ajustaAnel(c,a,d,vista),y=Math.round(y0+c.anel.folga-ga);if(y+E>1450&&E>300)continue;
    const pe=Math.max(lados(a)[3],lados(d)[3])+y-y0,sobra=CLR((1550-pe)*.5,0,110);P.esc=E;P.olho={A:[xa,Math.round(y+sobra)],D:[xd,Math.round(y+sobra)]};P.faixa={A:[ar+2,ar+44],D:[dl-42,dl-4]};
    const rr=Math.min(1592,pe+sobra+52);c.rot=[[Math.max(150,Math.round(xa+(fa[0]+fa[1])/2-540)),rr],[Math.min(930,Math.round(xd+(fd[0]+fd[1])/2-540)),rr]];return true}
  return false}
/* Clássica de perto: cada rosto inteiro na sua metade, no maior tamanho que cabe dentro do anel. O cabelo é cortado entre os dois, a pele nunca.
   De frente a emenda é seca. Virados, um degradê separa a nuca de um do perfil do outro (decisões de Caio, 18/12/2026) */
function metades(c,A,D,frente,vista){
  if(!frente&&viradas(c,A,D,vista))return;
  const P=c.perto,bo=frente?8:26,meio=(m,lado)=>{for(let y=0;y<LH;y++)for(let x=0;x<LW;x++)if(((x-FO)*Q<540)!==lado)m[y*LW+x]=0;return m};
  for(let E=P.esc;E>=300;E-=8){const y0=860,fa=lados(A.p([540,y0],E),y0+.92*E),fd=lados(D.p([540,y0],E),y0+.92*E);if(Math.max(fa[1]-fa[0],fd[1]-fd[0])>540-2*bo&&E>308)continue;
    const xa=Math.round(270+540-(fa[0]+fa[1])/2),xd=Math.round(810+540-(fd[0]+fd[1])/2),a=meio(A.a([xa,y0],E),true),d=meio(D.a([xd,y0],E),false),g=ajustaAnel(c,a,d,vista),y=Math.round(y0+c.anel.folga-g);if(y+E>1450&&E>308)continue;
    const pe=Math.max(lados(a)[3],lados(d)[3])+y-y0,sobra=CLR((1550-pe)*.5,0,110);P.esc=E;P.olho={A:[xa,Math.round(y+sobra)],D:[xd,Math.round(y+sobra)]};P.faixa=frente?{A:[534,544],D:[536,546]}:{A:[508,550],D:[526,562]};const r=Math.min(1592,pe+sobra+52);c.rot=[[270,r],[810,r]];return}}
CENAS.orbita={...CENAS.evolucao,evo:{...CENAS.evolucao.evo,orbita:true,tomba:.09,pende:.20,onde:290},tempo:{...CENAS.evolucao.tempo}};
function enquadra(nome,A,D,frente=true,vista='frente',meio=null){
  const c={...BASE,...JSON.parse(JSON.stringify(CENAS[nome]))},P=c.perto;c.nome=nome;
  if(/^[AB]-/.test(nome)){const r=empilha(A,D,c.olho,c.esc+(nome[0]==='A'?6:0));if(r){const m=r.a.map((v,i)=>Math.max(v,r.d[i]));c.esc=r.E;c.olho={A:r.oa,D:r.od};c.rot=[rotulo(m,[858,880,834,810,60],r.oa[1]+.45*r.E,faixa(260,1500,20))||c.rot[0],rotulo(m,[76,60,40,24,860],r.od[1]+.45*r.E,faixa(300,1560,20))||c.rot[1]]}
    let best=null;for(const e2 of [P.esc,P.esc-24,P.esc-48,P.esc-72]){const R=[];let pen=0;for(const [k,X,y0,ys,baixo] of [['A',A,800,faixa(260,830,10),0],['D',D,1066,faixa(1010,1560,10),1]]){const q=X.a(P.olho[k],e2),z=(FO+960/Q)*LW;if(baixo)q.fill(0,0,z);else q.fill(0,z);let t=rotulo(q,[34,872],y0,ys);
        if(!t){const m=X.c(P.olho[k],e2);let v=1e9;for(const x of [34,872])for(const y of ys){let s=0,s2=0,n=0,mx=0;for(let j=((y-6)/Q|0)+FO;j<((y+100)/Q|0)+FO;j++)for(let i=(x/Q|0)+FO;i<((x+176)/Q|0)+FO;i++){const p=m[j*LW+i];s+=p;s2+=p*p;n++;mx=Math.max(mx,p)}const u=s/n+2.5*Math.sqrt(Math.max(0,s2/n-s*s/n/n))+mx*.5;if(u<v){v=u;t=[x,y]}}pen+=.15+v}R.push(t)}
      const v=pen+(P.esc-e2)/400;if(!best||v<best.v)best={v,e2,R}}P.esc=best.e2;P.rot=best.R}
  else if(nome==='morph'||nome==='foco'){const of=(centroDe(A,frente)+centroDe(D,frente))/2;let E=540,x=540,y=880;for(;E>280;E-=6){x=Math.round(540-of*E);y=880;const a=A.a([x,y],E),d=D.a([x,y],E),L=[lados(A.p([x,y],E),y+E),lados(D.p([x,y],E),y+E)],g=ajustaAnel(c,a,d,vista);y=Math.round(Math.max(840,y+c.anel.folga+16-g));if(Math.min(L[0][0],L[1][0])>=20&&Math.max(L[0][1],L[1][1])<=W-20&&y+E<=1412)break}c.esc=E;c.olho={A:[x,y],D:[x,y]}}
  else if(c.evo){const T=[A,...(meio||[]),D],of=T.reduce((s,q)=>s+centroDe(q,frente),0)/T.length;let E=540,x=540,y=880;for(;E>280;E-=6){x=Math.round(540-of*E);y=880;const m=T.map(q=>q.a([x,y],E)),j=m[0].map((v,i)=>m.reduce((a,q)=>Math.max(a,q[i]),v)),L=T.map(q=>lados(q.p([x,y],E),y+E)),g=ajustaAnel(c,j,j,vista);y=Math.round(Math.max(840,y+c.anel.folga+26-g));if(Math.min(...L.map(l=>l[0]))>=20&&Math.max(...L.map(l=>l[1]))<=W-20&&y+E<=1412)break}c.esc=E;c.olho={A:[x,y],D:[x,y]}}
  else if(nome==='classica'){const x=ladeado(A,D,c.cx,c.olho.A[1],c.esc,180,c.teto,1600,frente);c.esc=x.E;c.olho={A:x.oa,D:x.od};metades(c,A,D,frente,vista);if(c.esc>P.esc/1.16){const z=ladeado(A,D,c.cx,c.olho.A[1],P.esc/1.16,180,c.teto,1600,frente);c.esc=z.E;c.olho={A:z.oa,D:z.od}}}
  else{let t=c.teto,x;for(let n=0;n<16;n++){x=ladeado(A,D,c.cx,c.olho.A[1],c.esc,180,t,1500,frente,c.queixo);const g=ajustaAnel(c,x.a,x.d,vista);if(g>=c.anel.folga)break;t+=Math.max(4,Math.ceil(c.anel.folga-g))}c.esc=x.E;c.olho={A:x.oa,D:x.od}}
  return c}

/* ---------- desenho na placa de vídeo ---------- */
const VS=`#version 300 es
in vec2 p;out vec2 q;void main(){q=p*.5+.5;gl_Position=vec4(p,0.,1.);}`;
const COMUM=`#version 300 es
precision highp float;precision highp sampler2D;in vec2 q;out vec4 o;
uniform sampler2D cA,cD,mA,mD,nA,nD,zA,zD,tP,tB,rA,rD,sp,dv;
uniform vec4 lz1,lz2,lzp,cam;uniform vec2 cad;uniform float nua;uniform vec3 Nn,Vv,Dd,Hh;uniform vec4 ux;uniform vec4 es,es2;uniform mat3 iA,iD;uniform vec4 pA,pD,fA,fD;uniform vec4 poA,poD,p2A,p2D;uniform vec4 hA,hD;uniform float fim,orb,qz,morf;uniform vec4 seA,seD;uniform int soA;
const float W=1080.,H=1920.;const vec3 COR=vec3(.975,1.,1.04);
float S(float u){u=clamp(u,0.,1.);return u*u*(3.-2.*u);}vec3 S(vec3 u){u=clamp(u,0.,1.);return u*u*(3.-2.*u);}
vec2 co(vec2 uv){return vec2((uv.x-ux.x-ux.z)/(ux.w-ux.z),(uv.y-ux.y+1050.)/2100.);}
vec3 pega(vec2 uv){return texture(tP,clamp(co(uv),.001,.999)).rgb;}
vec3 borr(vec2 uv,float k){vec2 c=clamp(co(uv),vec2(.002,.02),vec2(.998,.98));return texture(tB,vec2(c.x,(c.y+k)/3.)).rgb;}
float clar(vec2 uv,float cr){float vn=(uv.y-ux.y)/1050.;return S((es.y+46.*(vn*vn-.25)+24.*sin(2.3*vn+.6)-(uv.x-ux.x)+cr)/es.z+.5);}
uniform vec4 g1,g2,g3,t1,t2;uniform vec3 ga;uniform vec2 cai;
float mancha(vec2 p){vec2 a=(p-g1.xy)/g1.zw,c=(p-g2.xy)/g2.zw,d=(p-g3.xy)/g3.zw,e=(p-t1.xy)/t1.zw,f=(p-t2.xy)/t2.zw;
 float b=ga.x*exp(-dot(a,a))+ga.y*exp(-dot(c,c))+ga.z*exp(-dot(d,d));b*=(1.-.85*exp(-dot(e,e)))*(1.-.85*exp(-dot(f,f)));return cai.y>0.?b*(1.-S((p.y-cai.x)/cai.y)):b;}
vec3 fundo(vec2 p,float z,float c){p=(p-vec2(W,H)*.5)/z+vec2(W,H)*.5;float b=mancha(p);return (.0022+.215*c*b/(1.+.4*b))*COR;}
struct R{vec3 f;float a,vis,ca,ol;vec3 n;float so,be,z;};
R le(sampler2D c,sampler2D m,sampler2D n,sampler2D zt,mat3 im,vec4 h,vec2 g){
 vec2 t=(im*vec3(g,1.)).xy;vec4 k=texture(c,t),w=texture(m,t),v=texture(n,t);float d=step(0.,t.x)*step(t.x,1.)*step(0.,t.y)*step(t.y,1.);
 float vs=w.r;if(h.z>0.){float esq=(1.-t.x)*h.x,ny=(t.y-h.w)*h.y;vs*=S((esq+(18.*sin(ny/150.)-14.-.10*max(ny,0.))*(1.-qz))/(h.z*pow(1.-qz,1.5)+34.));}
 vec3 f=k.rgb;float y=dot(f,vec3(.299,.587,.114));f=mix(f,vec3(y),.6*w.g)*(1.-.93*w.g);f*=min(1.,mix(1.,mix(.026,.006,S((w.g-.88)/.1)),S((w.g-.35)/.4))/max(dot(f,vec3(.3,.6,.1)),.0001));
 R r;r.f=f;r.a=k.a*vs*d;r.vis=vs*d;r.ca=w.a;r.ol=w.b;r.n=vec3(v.xy,-sqrt(max(0.,1.-dot(v.xy,v.xy))));r.so=v.z;r.be=v.w;r.z=texture(zt,t).r;return r;}
`;
const CABECA=`
vec4 cab(R r,sampler2D reb,vec2 g,vec4 po,vec4 p2,vec4 fx,vec3 fd,vec4 h,float nv){ // po: s,dx,dy,dz  p2: nev,du
 vec3 g3=vec3(g,r.z);vec2 uv=vec2(dot(g3,Nn),dot(g3,Vv))*po.x+vec2(dot(po.yzw,Nn),dot(po.yzw,Vv));uv.x+=p2.y;
 vec3 L=pega(uv),LS=borr(uv,1.),qq=vec3(clar(uv,26.),clar(uv,0.),clar(uv,-26.));vec3 fp=r.f*r.a;
 float lam=clamp((-dot(r.n,Dd)+.10)/1.10,0.,1.)*(1.-.35*r.ol),nh=clamp(dot(r.n,Hh),0.,1.),esp=(.7*pow(nh,22.)+.5*pow(nh,70.))*(1.-.85*r.ol)*(1.-.9*r.ca),fr=pow(clamp(1.+r.n.z,0.,1.),2.)*r.be*S((r.a-.55)/.4);
 vec3 E=L*lam*r.so*r.vis,sss=LS*vec3(.085,.028,.010)*(.4+.6*r.so)*r.vis,rb=texture(reb,g/vec2(W,H)).rgb*4.;
 vec3 cen=fp*((E+sss)*es.w+rb*1.5*r.vis+.010*r.vis+.0015)+L*r.so*esp*r.vis*.16*r.a+fr*fd*.20*r.a,base=fp*r.vis*nv;
 vec3 ec=vec3(.30+.70*lam*r.so);ec+=(1.-ec)*clamp(qq*1.25-.25,0.,1.);cen=max(cen*(1.-.92*qq),0.)+base*ec*qq;cen=mix(cen,base,max(fim,nua));cen=cen*(1.-p2.x)+fd*.9*r.a*p2.x;return vec4(cen,r.a);}
`;
const FS_REB=COMUM+`uniform int qual;void main(){vec2 g=vec2(q.x,q.y)*vec2(W,H);R r;if(qual==0)r=le(cA,mA,nA,zA,iA,hA,g);else r=le(cD,mD,nD,zD,iD,hD,g);vec2 du=vec2(qual==0?p2A.y:p2D.y,0.);vec3 g3=vec3(g,r.z);vec4 po=qual==0?poA:poD;
 vec2 uv=vec2(dot(g3,Nn),dot(g3,Vv))*po.x+vec2(dot(po.yzw,Nn),dot(po.yzw,Vv))+du;float lam=clamp((-dot(r.n,Dd)+.10)/1.10,0.,1.);o=vec4(pega(uv)*lam*r.so*r.vis*r.f*r.a*.25,1.);}`;
const FS_CENA=COMUM+CABECA+`
uniform float foto,vira,ponte,volta,disco,rol,qx,recua;uniform vec4 pv,evo,og;   // og: onde está a luz que orbita, quanto ela vale, quanto o aro engorda, quanto pende

float rd(vec2 p){vec3 a=fract(vec3(p.xyx)*.1031);a+=dot(a,a.yzx+33.33);return fract((a.x+a.y)*a.z);}
float ns(vec2 p){vec2 i=floor(p),f=p-i;f=f*f*(3.-2.*f);return mix(mix(rd(i),rd(i+vec2(1.,0.)),f.x),mix(rd(i+vec2(0.,1.)),rd(i+vec2(1.,1.)),f.x),f.y);}
// orbita inclinada: gira em torno do centro do anel. O nome e as fotos ficam retos
vec2 gira(vec2 p){vec2 d=p-vec2(540.,1098.5);d.y-=og.w*d.x;float c=cos(rol),s=sin(rol);float m=pv.y/sqrt(1.-pv.x*pv.x),k=794.5/sqrt(m*m*s*s+794.5*794.5*c*c);d/=k;return vec2(540.,1098.5)+vec2(c*d.x+s*d.y,c*d.y-s*d.x);}
const float LB=.0598;
vec2 plano(vec2 p,out float w){float s=(p.y-pv.w)/pv.z,b=s/(1.+pv.x*s);w=1./(1.-pv.x*b);return vec2((p.x-540.)*vira/(pv.y*w),-b);}
float raio(vec2 p){float w;return length(plano(p,w));}
float cg(float t,float c,float w,float s){float k=sqrt(w*w+s*s);return exp(-(t-c)*(t-c)/(k*k))*w/k;}
// a mesma luz com as faixas respirando: cada cor anda, engorda e brilha por conta propria
float vai(float q,float k){return (ns(vec2(q*1.15+k*7.3,k*3.1))*.65+ns(vec2(q*2.9+k*5.7,k*9.2+4.))*.35)*2.-1.;}
vec3 corteI(float t,float s,float a,float q,float f){float b=min(a,1.2)*a;
 #define FX(c,w,k) cg(t,c+vai(q,k)*.080*f,w*(1.+vai(q,k+20.)*.55*f),s)*(1.+vai(q,k+40.)*.42*f)
 vec3 c=vec3(1.,.055,.003)*FX(.12,.080,1.)*.95*a+vec3(1.,.24,.008)*FX(.25,.090,2.)*1.25*a+vec3(1.,.56,.12)*FX(.38,.065,3.)*.95*b;
 c+=vec3(1.,.95,.87)*FX(.48,.045,4.)*.75*b*min(a,1.)+vec3(.10,.62,1.)*FX(.60,.070,5.)*1.0*b+vec3(.012,.16,1.)*FX(.77,.130,6.)*1.10*a+vec3(.003,.035,.50)*FX(1.04,.24,7.)*.40*a;return c;}
// Evolução: a luz acende do canto até o ponto (evo.x a evo.y, em meias voltas a partir do alto). evo.z: força do ponto. evo.w: lado para onde anda
float trecho(float a){return S((a-evo.x)/.07)*S((evo.y-a)/mix(.012,.16,volta)+.5);}
float anelE(vec2 p){p=gira(p);vec2 d=p-vec2(540.,1020.);float a=atan(d.x,-d.y)/3.14159*evo.w,da=a-evo.y;da-=2.*floor(da/2.+.5);return max(trecho(a),max(trecho(a-2.),trecho(a+2.)))*(.80+.20*volta)+evo.z*(1.5*exp(-pow(da/.010,2.))+.55*exp(-pow(da/.022,2.)));}
float anelA(vec2 p){if(evo.w!=0.)return anelE(p);if(volta>=1.)return 1.;p=gira(p);vec2 d=p-vec2(540.,1020.);float a=abs(atan(d.x,-d.y))/3.14159,f=volta*1.22;a=a<.25?a*1.72:a>.75?.57+(a-.75)*1.72:.43+(a-.25)*.28;return S((f-a)/.20)*(1.+1.1*exp(-pow((f-.10-a)/.07,2.))*(1.-S((volta-.75)/.25)));}
// a luz que orbita: distância até ela pelo aro, em meias voltas de radiano, com o rastro atrás
float gomo(float z){float d=z-og.x;return d-6.28318*floor(d/6.28318+.5);}
vec3 vidroL(vec2 p){p=gira(p);if((p.y-pv.w)/pv.z<=-1.7)return vec3(0.);float w0;vec2 u=plano(p,w0);float R=length(u);if(abs(R-1.)>.62)return vec3(0.);
 vec2 g=vec2(raio(p+vec2(1.,0.))-R,raio(p+vec2(0.,1.))-R);float z=atan(u.x,u.y),dz=og.y>0.?gomo(z):0.,rab=dz<0.?exp(-dz*dz/1.7):exp(-dz*dz/.30),lb=LB*(og.y>0.?mix(1.,.50+(.95+.55*og.z)*rab,og.y):1.),px=max(length(g),1e-6)/lb,t=(1.-R)/lb;   // px: um pixel em unidades da faixa
 float perto=S((-u.y+.15)/.95),forte=.55+.60*exp(-pow((z+.20)/.42,2.))+.18*exp(-pow((z-.75)/.25,2.));vec3 c;float s;
 {  float q=(p.x-540.)*vira/540.,dx=p.x-540.,lado=S((abs(dx)-150.)/420.);
  s=mix(mix(5.5,8.,lado),34.,perto)*px;c=corteI(t,s,1.,q,.30*perto)*mix(mix(.42,.80,lado),1.22,perto);
  // um brilho em cada ponta do eixo, igual dos dois lados
  float th=1./px,L=mix(300.,290.,perto),br=mix(1.15,1.65,perto),lug=mix(.48,.10,perto),X=abs(dx)/L,af=exp(-X*X*1.6),fx=1.-og.y,w=mix(4.2,4.6,perto)*(.35+.65*af),y=(t-lug)*th;
  if(og.y>0.){c*=mix(1.,.34+mix(.95,.62,perto)*rab,og.y);float m=dz*pv.y*w0,Y=m/(m<0.?L*1.5:L*.62),ap=exp(-Y*Y*1.6),wm=mix(4.6,6.2,perto)*(.35+.65*ap),ym=(t-mix(.48,.16,perto))*th;
   c+=og.y*mix(1.25+.5*og.z,.42,perto)*br*(exp(-Y*Y*1.15)*(vec3(1.,.985,.96)*exp(-ym*ym/(wm*wm))*1.7+vec3(1.,.42,.06)*exp(-pow((ym+wm*1.5)/(wm*1.5),2.))*.6+vec3(.10,.46,1.)*exp(-pow((ym-wm*1.5)/(wm*1.5),2.))*.6)+vec3(1.,.97,.92)*(1.3*exp(-pow(length(vec2(m/(L*.055),ym/(wm*1.5+2.))),2.))+.13*exp(-pow(length(vec2(m/(L*.16),ym/(wm*3.+5.))),2.))));}
  c+=fx*br*exp(-X*X*1.15)*(vec3(1.,.985,.96)*exp(-y*y/(w*w))*1.5+vec3(1.,.42,.06)*exp(-pow((y+w*1.5)/(w*1.5),2.))*.55+mix(vec3(.10,.46,1.),vec3(1.,.55,.20),perto)*exp(-pow((y-w*1.5)/(w*1.5),2.))*.60);
  vec3 tom=mix(vec3(1.,.30,.05),mix(vec3(.08,.34,1.),vec3(1.,.40,.10),perto),S(y/(w*3.)+.5));float r1=length(vec2(dx/(L*.55),y/(w*7.+10.)));
  c+=fx*br*(mix(vec3(1.,.95,.90),tom,S(abs(y)/(w*5.+6.)))*mix(.13,.24,perto)*exp(-r1*r1)+tom*.016*exp(-length(vec2(dx/(L*.8),y/(w*12.+26.)))*2.2));}
 float fora=max(-t,0.),dentro=max(t-1.,0.);
 c+=(vec3(1.,.17,.012)*.034*mix(1.,.30,perto)*exp(-fora/mix(1.1,.35,perto))*step(t,0.)+vec3(.012,.10,1.)*(.050*mix(1.,.55,perto)*exp(-dentro/mix(1.0,.55,perto))+.007*exp(-dentro/4.5))*step(1.,t))*mix(forte,.55,perto);
 return c*(1.-S((R-1.18)/.40));}
vec3 cenario(vec2 p){vec2 g=gira(p);float R=(g.y-pv.w)/pv.z<=-1.7?9.:raio(g);return vec3(.0013,.0013,.0014)+S((1.-R)/.03)*disco*vec3(.010,.052,.36)*.085*exp(-max(1.-R,0.)/.13);}   // só a cor que vem do anel, nunca cinza
float perto(sampler2D c,mat3 im,vec2 g,float vis){vec2 t=(im*vec3(g,1.)).xy;if(t.x<0.||t.y<0.||t.x>1.||t.y>1.)return 1.;return 1.-S((max(textureLod(c,t,5.).a,textureLod(c,t,3.5).a)*S(vis*2.5)-.10)/.38);}
vec2 orbita(sampler2D zt,mat3 im,vec2 g,float piv){if(orb==0.)return g;float x0=g.x;for(int i=0;i<7;i++){float z=texture(zt,clamp((im*vec3(g,1.)).xy,0.,1.)).r;g.x=.35*g.x+.65*(x0-orb*(z+piv));}return g;}
float rampa(vec4 s,vec2 p,float ca){if(s.x==0.||(qz<=0.&&s.w<.5))return 1.;if(s.w>.5)p.y+=min(110.,(p.x-540.)*(p.x-540.)/800.);if(foto>0.&&s.x>1.5&&s.z>20.){float v=130.*max(S((ca-.08)/.35),.7*S((p.y-qx)/90.));s.y-=v;s.z+=v;}float c=abs(s.x)>1.5?p.x:p.y,k=S((c-s.y)/s.z);return s.x>0.?1.-k:k;}
// Foco: quanto da luz fica em cada ponto da tela. Medido no brilho que se ve
float cair(vec4 l,vec2 p){if(l.z<=0.)return 1.;vec2 d=p-l.xy;float c=cos(lzp.x),s=sin(lzp.x);return S((length(vec2(c*d.x+s*d.y,c*d.y-s*d.x)/l.zw)-1.)/lzp.z);}
float fica(vec2 p){return lzp.w<.5?1.:pow(mix(1.,lzp.y,cair(lz1,p)*cair(lz2,p))*lzp.w,2.2);}
vec4 parado(sampler2D c,sampler2D m,sampler2D n,sampler2D zt,mat3 im,vec4 h,vec2 g){R r=le(c,m,n,zt,im,h,g);return vec4(r.f*r.a*r.vis,r.a);}
void main(){vec2 p=vec2(q.x,1.-q.y)*vec2(W,H),pb=vec2(p.x-orb*780.,p.y),pf=cam.x==1.?p:cam.yz+(p-cam.yz-cad)/cam.x,qf=cam.x==1.?q:vec2(pf.x/W,1.-pf.y/H);
 vec3 fd=fundo(pb,cai.y>0.?1.:1.+.10*qz,mix(es.x,.5,fim));if(foto>0.)fd=fd*vec3(.15,.20,.36)*(1.-ponte)+cenario(p);vec3 im=fd;float livre=1.,fo=0.;vec3 pp=vec3(pb,520.);vec2 up=vec2(dot(pp,Nn),dot(pp,Vv));
 if(es2.x>0.)im+=borr(up,0.)*texture(sp,pb/vec2(W,H)).r*.085*(.35+.65*S((1500.-p.y)/900.))*(1.-.6*clar(up,0.))*(1.-fim);
 if(morf>0.){vec2 d=texture(dv,qf*vec2(1.,-1.)+vec2(0.,1.)).rg;vec4 a=parado(cA,mA,nA,zA,iA,hA,pf-morf*d),b=parado(cD,mD,nD,zD,iD,hD,pf+(1.-morf)*d);vec4 x=(a*(1.-morf)+b*morf)*rampa(seA,pf,0.);if(lzp.w>.5){x.rgb*=fica(pf);fo=clamp(x.a,0.,1.)*nua;}im=im*(1.-clamp(x.a,0.,1.))+x.rgb;if(foto>0.)livre*=1.-S((x.a-.05)/.55);}
 else{
 {vec2 g=(pf-poA.yz)/poA.x;float nv=fica(g);g=orbita(zA,iA,g,pA.x);R r=le(cA,mA,nA,zA,iA,hA,g);vec4 x=cab(r,rA,g,poA,p2A,fA,fd,hA,nv)*rampa(seA,pf,r.ca);x.rgb*=recua;if(lzp.w>.5)fo=x.a*nua;if(foto>0.)livre*=perto(cA,iA,g,r.vis)*(1.-S((x.a-.05)/.55));im=im*(1.-x.a)+x.rgb;}
 if(soA==0){vec2 g=(p-poD.yz)/poD.x;g=orbita(zD,iD,g,pD.x);R r=le(cD,mD,nD,zD,iD,hD,g);vec4 x=cab(r,rD,g,poD,p2D,fD,fd,hD,1.)*rampa(seD,p,r.ca);if(foto>0.)livre*=perto(cD,iD,g,r.vis)*(1.-S((x.a-.05)/.55));im=im*(1.-x.a)+x.rgb;}}
 if(es2.x>0.)im+=borr(vec2(p.x*Nn.x+p.y*Nn.y-60.*Nn.z,p.x*Vv.x+p.y*Vv.y),2.)*.0045*(1.-fim);
 if(foto>0.)im+=vidroL(p)*anelA(p)*max(livre,S((pf.y-qx-40.)/160.));
 o=vec4(im,fo);}`;
const FS_BORRA=`#version 300 es
precision highp float;in vec2 q;out vec4 o;uniform sampler2D t;uniform vec2 d;uniform float sg,lim;void main(){vec3 s=vec3(0.);float n=0.;for(int i=-12;i<=12;i++){float x=float(i)*sg/4.5,w=exp(-x*x/2./sg/sg);vec3 c=texture(t,q+d*x).rgb;if(lim>0.)c=clamp(c-lim,0.,3.);s+=c*w;n+=w;}o=vec4(s/n,1.);}`;
const FS_REVELA=`#version 300 es
precision highp float;in vec2 q;out vec4 o;uniform sampler2D t,b1,b2;uniform float gr,bl;float h(vec2 p){vec3 a=fract(vec3(p.xyx)*.1031+gr);a+=dot(a,a.yzx+33.33);return fract((a.x+a.y)*a.z);}
// o pulso que traz o detalhe: um quadrado de cantos macios, laranja por fora, fio branco, azul por dentro. Cada quadro soma sete instantes, para a luz correr sem picotar
uniform sampler2D j0,j1;uniform vec4 jr[2];uniform vec2 ol;uniform float pu;const float VD=1.02,FORA=62.;
float S(float u){u=clamp(u,0.,1.);return u*u*(3.-2.*u);}float Q(float t,float a,float b){t=clamp((t-a)/(b-a),0.,1.);return t*t*t*(10.+t*(-15.+6.*t));}
float lado(float p,float H){return 4.+(H*1.30-4.)*(.62*p+.38*(1.-pow(1.-p,2.2)));}
float sd(vec2 d,vec2 h,float n){vec2 a=abs(d)/h+1e-5;float m=max(a.x,a.y),s=m*pow(pow(a.x/m,n)+pow(a.y/m,n),1./n);return s>1.?(s-1.)/length(vec2(pow(a.x/s,n-1.),pow(a.y/s,n-1.))/h):(s-1.)*min(h.x,h.y);}
float gd(float x,float c,float l){return .78*exp(-x/c)+.30*exp(-x/l);}
vec3 luz(vec2 d,vec2 HW,float u,float some){float p=u/VD;if(p<=0.||p>=1.)return vec3(0.);float e=lado(p,HW.y),y=e/HW.y,f=1.1*Q(p,0.,.12)*(1.-Q(y,.99,1.23));if(f<=0.)return vec3(0.);
 float ps=Q(y,.93,1.15),fo=1.5+22.*pow(max(sin(3.14159*min(1.,p*1.05)),0.),1.5)+46.*ps,D=sd(d,vec2(e*(1.+(HW.x/HW.y-1.)*Q(p,.15,.8)),e),3.3+3.*p),v=clamp(d.y/(e+.4*fo+3.),-1.,1.);v=v*(1.5-.5*v*v);
 float en=1./(1.+exp(clamp(-D/(.6+.05*fo+15.*ps),-40.,40.))),k=f/(1.+fo/150.)*1.25,L=(.62+.38*v)*gd(max(D,0.),2.5+.20*fo,6.+.62*fo)*en*k,A=(.62-.38*v)*gd(max(-D,0.),3.+.30*fo,8.+.95*fo)*(1.-en)*k;
 float c=L-A;c*=c>0.?some:(1.-.55*ps)*pow(some,2.5);float P=max(c,0.),N=max(-c,0.),fi=exp(-(D/1.5)*(D/1.5))*f/(1.+fo/18.)*(.55+.45*abs(v))*pow(1.-ps,2.5)*some;
 return vec3(1.,.22,.014)*pow(P,1.35)*1.5+vec3(.9,.62,.30)*max(P-.55,0.)*.8+vec3(.015,.12,1.)*pow(N,1.35)*1.6+vec3(.35,.62,.6)*max(N-.5,0.)*.9+vec3(1.,.95,.88)*fi*1.2;}
float cobre(vec2 d,vec2 HW,float u){float p=u/VD;if(p<=0.)return 0.;if(p>=.97)return 1.;float e=lado(p,HW.y)+HW.y*.22*Q(p,.55,.95),D=sd(d,vec2(e*(1.+(HW.x/HW.y-1.)*Q(p,.15,.8)),e),3.3+3.*p+9.*Q(p,.6,.95));
 return S(.5-(D+(2.+9.*Q(p,.02,.25))*(1.-Q(p,.45,.75)))/(2.*((1.5+7.*Q(p,.05,.3))*(1.-Q(p,.70,.95))+.6)))*Q(p,0.,.09);}
vec3 det(int i,vec2 t,float l){return i==0?textureLod(j0,t,l).rgb:textureLod(j1,t,l).rgb;}
vec3 ombro(vec3 x){return mix(x,.8+.2*(1.-exp(-max(x-.8,0.)/.2)),step(.8,x));}
vec3 sai(vec3 c){c=mix(c,.70+.30*tanh((c-.70)/.30),step(.70,c));return pow(clamp(c,0.,1.),vec3(1./2.2));}
// no Foco a pele sai como na foto: sem brilho somado, sem arredondar os claros, sem grao
vec3 exata(vec3 c){return mix(c*12.92,1.055*pow(max(c,vec3(.0031308)),vec3(1./2.4))-.055,step(.0031308,c));}
void main(){vec4 ft=texture(t,q);vec3 br=(texture(b1,q).rgb*.10+texture(b2,q).rgb*.07)*bl,c=sai(ft.rgb+br);if(ft.a>0.)c=mix(c,exata(clamp(ft.rgb,0.,1.)),ft.a);vec2 p=gl_FragCoord.xy;
 if(pu>0.)for(int i=0;i<2;i++){vec4 b=jr[i];vec2 P=vec2(q.x,1.-q.y)*vec2(1080.,1920.),m=b.xy+b.zw*.5,HW=b.zw*.5,d=P-m,x=max(abs(d)-HW,0.);vec4 b2=jr[1-i];vec2 m2=b2.xy+b2.zw*.5;if(dot(P-(m+m2)*.5,m2-m)>0.||length(x)>=FORA)continue;   // cada aura fica do seu lado
  bool in_=x.x<=0.&&x.y<=0.;float mk=0.;vec3 L=vec3(0.);if(pu<1.6){float so=S(1.-length(x)/FORA);for(int s=0;s<7;s++){float u=pu+((float(s)+.5)/7.-.5)/48.;L+=luz(d,HW,u,so);if(in_)mk+=cobre(d,HW,u);}L/=7.;mk/=7.;vec3 z=pow(c,vec3(2.2));c=pow(max(ombro(z+L)-ombro(z)+z,0.),vec3(1./2.2));}else if(in_)mk=1.;
  if(mk>0.){vec2 t=(P-b.xy)/b.zw;float sg=4.*(1.-Q(pu/VD,.10,.65));vec3 w=det(i,t,0.);if(sg>.3){float l=log2(max(1.,sg));w*=.0;float n=0.;for(int k=0;k<13;k++){float a=float(k)*2.39996,ra=sqrt(float(k)/12.)*2.;float g=exp(-ra*ra*.5);w+=det(i,t+vec2(cos(a),sin(a))*ra*sg/b.zw,l)*g;n+=g;}w/=n;}c=mix(c,sai(w*(i==0?ol.x:ol.y)+br),mk);}}
 float r=h(p)+h(p+71.7)+h(p+137.1)+h(p+211.3)-2.;o=vec4(min(c,1.)+r*1.4/255.*(1.-ft.a),1.);}`;
class Desenho{
  constructor(){
    const c=this.cv=tela(W,H),g=this.g=c.getContext('webgl2',{alpha:false,antialias:false,preserveDrawingBuffer:true,powerPreference:'high-performance'});if(!g)throw new Error('Este aparelho não abre a placa de vídeo no navegador.');
    c.addEventListener('webglcontextlost',e=>{e.preventDefault();this.perdeu&&this.perdeu()});const meia=g.getExtension('EXT_color_buffer_float')||g.getExtension('EXT_color_buffer_half_float');g.getExtension('OES_texture_float_linear');if(!meia)throw new Error('Este aparelho não tem a precisão de cor que a luz precisa.');
    this.prog={};for(const [n,f] of [['reb',FS_REB],['cena',FS_CENA],['borra',FS_BORRA],['rev',FS_REVELA]])this.prog[n]=this.compila(f);
    const b=g.createBuffer();g.bindBuffer(g.ARRAY_BUFFER,b);g.bufferData(g.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),g.STATIC_DRAW);g.enableVertexAttribArray(0);g.vertexAttribPointer(0,2,g.FLOAT,false,0,0);
    this.tx={};this.fb={};for(const [n,w,h] of [['im',W,H],['rA',135,240],['rD',135,240],['r2',135,240],['a1',270,480],['a2',270,480],['b1',68,120],['b2',68,120]])this.alvo(n,w,h);g.disable(g.BLEND);g.disable(g.DEPTH_TEST);
  }
  compila(fs){const g=this.g,p=g.createProgram();for(const [t,s] of [[g.VERTEX_SHADER,VS],[g.FRAGMENT_SHADER,fs]]){const x=g.createShader(t);g.shaderSource(x,s);g.compileShader(x);if(!g.getShaderParameter(x,g.COMPILE_STATUS))throw new Error('luz: '+g.getShaderInfoLog(x));g.attachShader(p,x)}g.bindAttribLocation(p,0,'p');g.linkProgram(p);if(!g.getProgramParameter(p,g.LINK_STATUS))throw new Error('luz: '+g.getProgramInfoLog(p));const u={},n=g.getProgramParameter(p,g.ACTIVE_UNIFORMS);for(let i=0;i<n;i++){const a=g.getActiveUniform(p,i),k=a.name.replace(/\[0\]$/,'');u[k]={l:g.getUniformLocation(p,a.name),t:a.type}}return {p,u}}
  textura(n,int,w,h,fmt,tipo,dados,mip){const g=this.g;let t=this.tx[n];if(!t)t=this.tx[n]=g.createTexture();g.activeTexture(g.TEXTURE15);g.bindTexture(g.TEXTURE_2D,t);g.pixelStorei(g.UNPACK_ALIGNMENT,1);g.texImage2D(g.TEXTURE_2D,0,int,w,h,0,fmt,tipo,dados);const L=g.LINEAR;g.texParameteri(g.TEXTURE_2D,g.TEXTURE_MIN_FILTER,mip?g.LINEAR_MIPMAP_LINEAR:L);g.texParameteri(g.TEXTURE_2D,g.TEXTURE_MAG_FILTER,L);g.texParameteri(g.TEXTURE_2D,g.TEXTURE_WRAP_S,g.CLAMP_TO_EDGE);g.texParameteri(g.TEXTURE_2D,g.TEXTURE_WRAP_T,g.CLAMP_TO_EDGE);if(mip)g.generateMipmap(g.TEXTURE_2D);return t}
  alvo(n,w,h){const g=this.g;this.textura(n,g.RGBA16F,w,h,g.RGBA,g.HALF_FLOAT,null);const f=g.createFramebuffer();g.bindFramebuffer(g.FRAMEBUFFER,f);g.framebufferTexture2D(g.FRAMEBUFFER,g.COLOR_ATTACHMENT0,g.TEXTURE_2D,this.tx[n],0);if(g.checkFramebufferStatus(g.FRAMEBUFFER)!==g.FRAMEBUFFER_COMPLETE)throw new Error('luz: quadro incompleto');this.fb[n]={f,w,h}}
  // a foto e o relevo dela ficam na placa. Trocar de modo só refaz o que mudou: o relevo depende da direção da luz, que é a mesma em quase todos
  foto(k,r,D){const g=this.g,dir=D.join(),t=this.tx['n'+k],mesma=t&&t.de===r;if(mesma&&t.dir===dir)return;
    if(!mesma){this.textura('c'+k,g.SRGB8_ALPHA8,r.w,r.h,g.RGBA,g.UNSIGNED_BYTE,r.cor,true);this.textura('m'+k,g.RGBA8,r.mw,r.mh,g.RGBA,g.UNSIGNED_BYTE,r.mask)}
    const n=r.nm&&r.nm.dir===dir?r.nm:normais(r,D);this.textura('n'+k,g.RGBA16F,n.w,n.h,g.RGBA,g.FLOAT,n.d);r.nm=null;Object.assign(this.tx['n'+k],{de:r,dir})}
  usa(prog,onde,un,tx){const g=this.g,{p,u}=this.prog[prog],a=onde?this.fb[onde]:null;g.bindFramebuffer(g.FRAMEBUFFER,a?a.f:null);g.viewport(0,0,a?a.w:W,a?a.h:H);g.useProgram(p);let i=0;
    for(const [n,t] of Object.entries(tx))if(u[n]){g.activeTexture(g.TEXTURE0+i);g.bindTexture(g.TEXTURE_2D,this.tx[t]);g.uniform1i(u[n].l,i++)}
    for(const [n,v] of Object.entries(un)){const q=u[n];if(!q)continue;switch(q.t){case g.FLOAT:g.uniform1f(q.l,v);break;case g.INT:g.uniform1i(q.l,v);break;case g.FLOAT_VEC2:g.uniform2fv(q.l,v);break;case g.FLOAT_VEC3:g.uniform3fv(q.l,v);break;case g.FLOAT_VEC4:g.uniform4fv(q.l,v);break;case g.FLOAT_MAT3:g.uniformMatrix3fv(q.l,false,v)}}
    g.drawArrays(g.TRIANGLES,0,3)}
  borra(de,para,meio,sg,lim=0){const m=this.fb[meio],p=this.fb[para];this.usa('borra',meio,{d:[1/m.w,0],sg,lim},{t:de});this.usa('borra',para,{d:[0,1/p.h],sg,lim:0},{t:meio})}
  fecha(){const g=this.g;for(const t of Object.values(this.tx))g.deleteTexture(t);for(const f of Object.values(this.fb))g.deleteFramebuffer(f.f);for(const p of Object.values(this.prog))g.deleteProgram(p.p);g.getExtension('WEBGL_lose_context')?.loseContext();solta(this.cv);this.tx={};this.fb={}}
}

/* ---------- foco de luz (Caio, 27/12/2026 14:20 e 14:40) ----------
   Dentro da área a foto fica como é, 100% no diâmetro inteiro. Da borda para fora a luz cai aos poucos, em metade do raio, até 50%.
   O formato é uma elipse leve, com a inclinação do anel; de frente, um círculo.
   foco: {x, y, r} ou {lista, i, modo} no rosto do Antes: origem entre os olhos, y para o queixo, unidade = distância dos olhos ao queixo */
const Foco={NIVEL:.5,HALO:.5,HMIN:.15,LARGA:1.2,MIN:.07,MAX:1.1,
  giro:(lm)=>giroDe(lm),vista:g=>Math.abs(g)<15?'frente':Math.abs(g)<50?'45':'perfil',
  base(lm){const o=meio(lm[33],lm[263]),q=lm[152],l=dist(q,o)||1,ey=[(q[0]-o[0])/l,(q[1]-o[1])/l];return {o,l,ey,ex:[ey[1],-ey[0]]}},
  rosto(b,p){const x=(p[0]-b.o[0])/b.l,y=(p[1]-b.o[1])/b.l;return [x*b.ex[0]+y*b.ex[1],x*b.ey[0]+y*b.ey[1]]},
  foto(b,p){return [0,1].map(i=>b.o[i]+b.l*(p[0]*b.ex[i]+p[1]*b.ey[i]))},
  prende(f){return {x:CLR(f.x,-1.5,1.5),y:CLR(f.y,-1.1,1.6),r:CLR(f.r,Foco.MIN,Foco.MAX)}},
  // olheira e maçã, do lado que aparece mais
  padrao(lm){const b=Foco.base(lm),lado=(L)=>{const P=L.map(i=>Foco.rosto(b,lm[i])),e=i=>[Math.min(...P.map(p=>p[i])),Math.max(...P.map(p=>p[i]))],X=e(0),Y=e(1),c=[(X[0]+X[1])/2,(Y[0]+Y[1])/2];return {x:c[0],y:c[1],r:Math.max(...P.map(p=>Math.hypot(p[0]-c[0],p[1]-c[1])))}},
    a=lado([340,346,347,348,329,425,411,376,352,449,450,451,350]),d=lado([111,117,118,119,100,205,187,147,123,229,230,231,121]);return {...(a.r>=d.r?a:d)}},
  // outro foco: o primeiro lugar do rosto que ainda não tem luz. Canto da boca, mandíbula, testa e a outra maçã
  outro(lm,L){const b=Foco.base(lm),lado=Math.sign((L[0]||Foco.padrao(lm)).x)||1,p=i=>Foco.rosto(b,lm[i]),esq=p(263)[0]>0,v=lado>0===esq;for(const i of v?[291,397,151,118]:[61,172,151,347]){let [x,y]=p(i);if(i===397||i===172)x*=.85;if(L.every(f=>Math.hypot(f.x-x,f.y-y)>.25))return Foco.prende({x,y,r:.24})}const u=L[L.length-1];return Foco.prende({x:u.x*.4,y:u.y-.25,r:u.r})},
  // o mesmo ponto da pele na outra foto
  leva(A,D,p){const a=Foco.base(A),d=Foco.base(D);let s=0,x=0,y=0;for(let i=0;i<468;i++){const q=Foco.rosto(a,A[i]),v=Foco.rosto(d,D[i]),w=Math.pow(.004+(p[0]-q[0])**2+(p[1]-q[1])**2,-1.45);s+=w;x+=w*(v[0]-q[0]);y+=w*(v[1]-q[1])}return [p[0]+x/s,p[1]+y/s]},
  // meias medidas e inclinação da mancha para um raio dado
  forma(vista,r){const k=vista==='frente'?1:Math.sqrt(Foco.LARGA);return {rx:r*k,ry:r/k,ang:-(VIRA[vista]||0)*RAD}},
  // quanto o ponto está dentro: 1 na borda da luz, 1+HALO onde ela acaba
  onde(l,p){const x=p[0]-l.x,y=p[1]-l.y,c=Math.cos(l.ang),s=Math.sin(l.ang);return Math.hypot((c*x+s*y)/l.rx,(c*y-s*x)/l.ry)},
  // o halo tem metade do raio, e nunca menos que um mínimo do rosto: em luz pequena a borda não vira risco (Caio, 27/12/2026 15:34)
  halo:r=>Math.max(Foco.HALO,Foco.HMIN/r),queda:(d,h=Foco.HALO)=>S((d-1)/h),
  // a luz no meio do caminho: a = 1 rosto todo aceso, a = 0 só a área. Calibrado para o escuro em volta crescer no mesmo passo da câmera (Caio, 27/12/2026 16:11)
  luz:(a,r)=>({raio:1+.15/r*a,halo:Foco.halo(r)+.1/r*a,nivel:Foco.NIVEL+(1-Foco.NIVEL)*Math.pow(a,1.3)}),
  // quanto a câmera chega perto: mais em área pequena
  perto:r=>CLR(1.45*Math.pow(.3/r,.3),1.22,1.85)};

const PASSOS=16,PESO=()=>PESO.t||(PESO.t=Float64Array.from({length:32e3},(_,i)=>Math.pow(Math.max(i,1)/8,-2.9)));
/* ---------- o filme ---------- */
const LATERAL={classica:1,espectral:1,detalhe:1},MESES=['JAN','FEV','MAR','ABR','MAI','JUN','JUL','AGO','SET','OUT','NOV','DEZ'];
const dataDe=v=>{const m=/^(\d{4})-(\d{2})-(\d{2})/.exec(v||'');return m?`${m[3]} ${MESES[m[2]-1]} ${m[1]}`:''};
// golpe: arranque e freada fortes, quase tudo acontece no meio, e o fim é parada de verdade (Caio, 27/12/2026 17:09). O pico passa de 3 vezes a velocidade média; na quin é 1,9
const golpe=(t,a,b)=>{const x=Math.pow(CLR((t-a)/(b-a),0,1),.85),p=Math.pow(x,3.6),q=Math.pow(1-x,3.6);return p/(p+q)};
// bate: sai devagar, ganha velocidade até perto do fim e freia curto, sem bater. Vale para o zoom e para a mudança do rosto (Caio, 27/12/2026 17:37, 17:42 e 17:49), e nos outros modos para a subida dos rostos, o zoom da Clássica e a mudança do Morph (17:53). A Transversal fica com o movimento dela
const bate=(t,a,b)=>1-Math.pow(1-Math.pow(CLR((t-a)/(b-a),0,1),4),2.3);
// seda: chega ao ponto mais rápido antes do meio e pousa devagar. É a mudança do rosto no Morph (Caio, 28/12/2026 01:31: a bate dava susto, porque freava em 0,13 s). A mudança visível leva 0,57 s: a primeira versão levava 0,66 e a de 27/12 17:57, 0,46
const seda=(t,a,b)=>{const x=Math.pow(CLR((t-a)/(b-a),0,1),.85);return x*x*x*(10+x*(-15+6*x))};
const quin=(t,a,b)=>{t=CLR((t-a)/(b-a),0,1);return t*t*t*(10+t*(-15+6*t))};
const COST=[120,330];   // a borda da costura vai à frente da lâmina, senão os dois rostos aparecem um por cima do outro
class Filme{
  /* fotos: {A, D} como em cabeca(). modo: transversal | classica | espectral | detalhe | morph | foco. foco: {x, y, r} ou {lista, i, modo}. luz: lado | cima. datas: ['AAAA-MM-DD', ...] */
  // começa a ler as duas fotos e devolve já. Quem tem as fotos paradas na tela pode chamar antes, e entregar o resultado em lidas quando o vídeo for pedido
  static le(fotos,calma=false){const ga=giroDe(fotos.A.lm),gd=giroDe(fotos.D.lm),giro=(ga+gd)/2,vista=vistaDe(giro),esp=vista!=='frente'&&fotos.A.lm[1][0]>(fotos.A.lm[234][0]+fotos.A.lm[454][0])/2;
    const A=leCabeca(fotos.A,esp),D=(async()=>{if(calma||!Obra.L)await A.catch(()=>{});await respira();return leCabeca(fotos.D,esp)})();for(const p of [A,D])p.catch(()=>{});return {giro,vista,esp,A,D}}
  static async cria({fotos,lidas=null,meio=null,dias=[],foco=null,modo='transversal',luz='lado',datas=[],selo=[],olhar=false,ajuste=null,aviso=()=>{}}){
    const f=new Filme();f.fotos=fotos;f.foco=foco;f.R={};
    try{const L=lidas||Filme.le(fotos);f.giro=L.giro;f.vista=L.vista;f.esp=L.esp;aviso('Lendo as fotos');for(const k of 'AD'){f.R[k]=await L[k];aviso('Lendo as fotos')}
      f.nivel=niveis(f.R.A.eixo,f.R.D.eixo,f.vista);f.sil={A:new Sil(f.R.A,f.nivel.A),D:new Sil(f.R.D,f.nivel.D)};
      f.gl=new Desenho();f.gl.perdeu=()=>{f.perdida=true};f.out=tela(W,H);f.o2=f.out.getContext('2d');f.datas=datas;f.selo=selo;f.dias=dias;f.olhar=olhar;f.guarda();if(typeof meio==='function')await meio(f,aviso);else if(meio?.length){f.meio=[];for(const q of meio)f.meio.push(await f.cabecaMeio(q))}aviso('Montando a luz');await respira();f.monta(modo,luz,ajuste||{})}catch(x){f.fecha();throw x}
    return f}
  /* Evolução: fotos do meio, na ordem das datas. Cada uma no formato de cabeca() */
  async cabecaMeio(foto){const R=await leCabeca(foto,this.esp),med=this.vista==='frente'?0:CLR(this.R0.A.eixo,-4,4),nivel=R.eixo-med;await respira();return {R,nivel,sil:new Sil(R,nivel)}}
  // sobe todas as fotos para a placa e guarda o que cada uma precisa. Tocar é só trocar qual par está ligado
  fila(prepara){const g=this.gl,P=this.par=[{R:this.R0.A,nivel:this.nivel0.A,sil:this.sil0.A},...(this.meio||[]),{R:this.R0.D,nivel:this.nivel0.D,sil:this.sil0.D}].map(q=>({...q}));
    for(const q of P){this.R.A=q.R;this.nivel.A=q.nivel;for(const n of ['cA','mA','nA','zA'])delete g.tx[n];prepara('A');q.K=this.K.A;q.tx=['c','m','n','z'].map(n=>g.tx[n+'A']);for(const n of ['cD','mD','nD','zD'])delete g.tx[n]}
    this.segs=[];for(let i=0;i<P.length-1;i++){this.liga(i);this.dv=null;this.passos();this.segs.push(this.dvs)}this.dv=null;this.liga(0)}
  liga(i){const g=this.gl;for(const [k,q] of [['A',this.par[i]],['D',this.par[i+1]]]){this.R[k]=q.R;this.nivel[k]=q.nivel;this.K[k]=q.K;['c','m','n','z'].forEach((n,j)=>{g.tx[n+k]=q.tx[j]})}this.seg=i;this.ligaAjuste(i);this.poeAjuste();this.dvs=this.segs?.[i];this.dv=null;this.dvz=-2}
  // solta as texturas da fila e devolve o par Antes e Depois
  desfila(){this.mk=null;const g=this.gl;if(this.par){for(const q of this.par)for(const t of q.tx||[])g.g.deleteTexture(t);for(const k of 'AD')for(const n of 'cmnz')delete g.tx[n+k];this.par=null;this.segs=null;this.dv=null;this.dvz=-2}for(const k of 'AD'){this.R[k]=this.R0[k];this.nivel[k]=this.nivel0[k];this.sil[k]=this.sil0[k]}}
  tempos(c){const n=(this.meio||[]).length+1,{primeira,passo}=c.evo,T=c.tempo,V=.42/.645;T.mudas=Array.from({length:n},(_,i)=>{const a=primeira+i*passo;return [a-.307*V,a+.693*V]});
    // a última mudança é a chegada no Depois, e é nela que o arco fecha (Caio, 27/12 19:23)
    const s=primeira+(n-1)*passo;Object.assign(T,{entra:[.95,1.75],anel:[s-.12,s+1.15],disco:[s-.1,s+1.1],nome:[s+.75,s+1.35],arroba:[s+.9,s+1.45]});let d=s+2.7;if(c.evo.orbita){Object.assign(T,{anel:[.7,1.5],disco:[.7,1.6],volta:[s-.05,s+1.75],nome:[s+1.35,s+1.95],arroba:[s+1.5,s+2.05]});d=s+3.2}c.dura=Math.round(d*10)/10}
  // o aro já montado (Caio, 27/12 19:23): a luz anda um pouco a cada data e para na estrela. O ponto mais alto do disco acompanha a luz. No Depois ela dá a volta inteira, para no centro e o aro volta ao normal
  gira(tv){const c=this.c,E=c.evo;if(!E?.orbita)return null;const P=this.marcas(),T=c.tempo,M=T.mudas,n=M.length,V=.42/.645;let f=P[0],mexe=0;for(let i=0;i<n-1;i++){const s=M[i][0]+.307*V-.05,x=quin(tv,s,s+1.02);f+=(P[i+1]-P[i])*x;mexe+=4*x*(1-x)}
    const l=quin(tv,...T.volta);f+=(2*Math.PI-P[n-1])*l;const fim=T.volta[1],k=su(tv,T.anel[1]-.5,T.anel[1]+.1)*(1-su(tv,fim-.3,fim+.3));
    return {og:[f,k,.35*mexe+.6*4*l*(1-l),this.topo(f)*(1-S(l))],pv:[c.pv[0],c.pv[1],c.pv[2]*(1+E.tomba*Math.sin(Math.PI*l)**2),c.pv[3]]}}
  // quanto o aro precisa pender para o topo dele ficar onde está a luz, com limite
  topo(f){const m=this.c.evo.pende,h=1e-3,a=this.noAro(f-h),b=this.noAro(f+h),v=(b[1]-a[1])/((b[0]-a[0])||1e-9),g=((f+Math.PI)%(2*Math.PI)+2*Math.PI)%(2*Math.PI)-Math.PI,e=this.esp?-1:1;return Math.abs(g)<1?-m*Math.tanh(v/m):-m*Math.tanh(Math.abs(v)/m)*Math.sign(g)*e*S(Math.abs(Math.sin(g))/.84)}
  // ponto do aro no ângulo f do plano do disco, na imagem ainda sem espelhar. pende e pv: a inclinação do instante
  noAro(f,pende=0,pv=this.c.pv){const [PV,RD,HD,Y]=pv,ca=Math.cos(this.c.rol),sa=Math.sin(this.c.rol),ek=794.5/Math.hypot(RD/Math.sqrt(1-PV*PV)*sa,794.5*ca),R=1-.0598*.40,b=-R*Math.cos(f),x=(this.esp?-1:1)*R*Math.sin(f)*RD/(1-PV*b),y=Y+HD*b/(1-PV*b)-1098.5,X=ek*(ca*x-sa*y);return [540+X,1098.5+ek*(sa*x+ca*y)+pende*X]}
  // em que data está e quanto já mudou
  passo(tv){const M=this.c.tempo.mudas;let i=0;while(i<M.length-1&&tv>=M[i+1][0])i++;return [i,bate(tv,...M[i])]}
  // onde fica cada estrela no arco de cima: uma para cada foto que vem antes do Depois, todas com a mesma distância e centralizadas (Caio, 27/12 19:37)
  marcas(){const n=this.par.length-1;if(this.mk?.length===n)return this.mk;const passo=n>1?Math.min(290,this.c.evo.onde*2/(n-1)):0,e=this.esp?-1:1,O=this.c.evo.orbita;
    return this.mk=Array.from({length:n},(_,i)=>{const X=540+(i-(n-1)/2)*passo;let lo=O?-1.4:-.45,hi=-lo;for(let i=0;i<40;i++){const q=(lo+hi)/2;540+e*((O?this.noAro(q):this.noAnel(e*q))[0]-540)<X?lo=q:hi=q}return lo})}
  // ponto da tela onde está o ângulo a do anel, no meio da faixa de luz. O mesmo desenho do shader, ao contrário
  noAnel(a){const [PV,RD,HD,Y]=this.c.pv,ca=Math.cos(this.c.rol),sa=Math.sin(this.c.rol),m=RD/Math.sqrt(1-PV*PV),ek=794.5/Math.hypot(m*sa,794.5*ca),t=a*Math.PI,ra=r=>{const x=540+r*Math.sin(t),y=1020-r*Math.cos(t),q=(y-Y)/HD,b=q/(1+PV*q),w=1/(1-PV*b);return Math.hypot((x-540)/(RD*w),b)};let lo=200,hi=1400;for(let i=0;i<40;i++){const r=(lo+hi)/2;ra(r)<1-.0598*.48?lo=r:hi=r}const x=lo*Math.sin(t),y=1020-lo*Math.cos(t)-1098.5;return [540+ek*(ca*x-sa*y),1098.5+ek*(sa*x+ca*y)]}
  luzEvo(tv){const c=this.c,T=c.tempo;if(!c.evo)return [0,0,0,0];const P=this.marcas(),[i,u]=this.passo(tv),e=golpe(tv,...T.entra),f=golpe(tv,...T.anel),de=-.42,agora=i<P.length-1?P[i]+(P[i+1]-P[i])*u:P[i],b=e<1?de+(P[0]-de)*e:agora;return [de,b+(1.76-b)*f,e*(1-su(f,.72,1)),this.esp?-1:1]}
  guarda(){if(!this.R0){this.R0={...this.R};this.nivel0={...this.nivel};this.sil0={...this.sil}}}
  // Ajuste à mão (Caio, 28/12/2026 00:18): deslocamento, tamanho e giro de cada rosto por cima do encaixe automático, em pontos da tela de 1080. Na Clássica vale para a chegada; na Transversal, para o começo
  ajusta(aj){this.ajuste={};for(const k of 'AD'){const a=aj?.[k]||{};this.ajuste[k]={s:CLR(+a.s||1,.3,3),dx:+a.dx||0,dy:+a.dy||0,r:+a.r||0};if(a.lugar?.length===6&&a.lugar.every(Number.isFinite))this.ajuste[k].lugar=a.lugar}this.aj={...this.ajuste};if(this.par)this.ligaAjuste(this.seg||0)}
  ligaAjuste(i){const zero={s:1,dx:0,dy:0,r:0},n=this.par.length-1,q=j=>j===0?this.ajuste.A:j===n?this.ajuste.D:zero;this.aj={A:q(i),D:q(i+1)}}
  nv(k){return (this.nivel[k]+(this.esp?-1:1)*this.aj[k].r)*RAD}
  /* Quem ajustou à mão na foto quer ver o mesmo no vídeo (Caio, 31/12/2026 12:03). Somar o ajuste da foto ao encaixe do vídeo mudava o lugar e o tamanho, e o nível automático do vídeo girava de novo o que ele já tinha girado.
     lugar: a matriz que leva um ponto da foto (0 a 1) para a tela de 1080 por 1920. Aqui ela vira o ajuste que dá exatamente nesse lugar, em cima do encaixe deste filme */
  daFoto(k,b){const M=this.aj[k].lugar,r=this.R[k],c=this.c,P=c.nome==='classica'?c.perto:null,e=this.esp?-1:1,o=P?b.perto[k]:b.olho[k],u=this.esp?1-r.o[0]/r.w:r.o[0]/r.w,v=r.o[1]/r.h,X=M[0]*u+M[2]*v+M[4],Y=M[1]*u+M[3]*v+M[5];
    this.aj[k]=this.ajuste[k]={s:Math.hypot(M[0],M[1])/r.w*r.l/(P||c).esc,dx:e*((this.esp?W-X:X)-o[0]),dy:Y-o[1],r:Math.atan2(M[1],M[0])/RAD-e*this.nivel[k]}}
  // onde está o queixo de cada rosto na tela (sem espelho), com o ajuste. auto: onde ele estaria sem ajuste nenhum
  queixo(k,q=0,auto=false){const c=this.c,P=c.perto,E=P?c.esc*Math.pow(P.esc/c.esc,q):c.esc,s=auto?1:this.aj[k].s,o=auto?c.auto.olho[k]:this.olho(k,q);return o[1]+E*s}
  // no Morph, no Foco e na Evolução o pescoço some em curva logo abaixo do queixo. A altura era fixa na tela: com o rosto maior ou mais baixo, a curva passava por cima da boca (Caio, 31/12/2026 12:03). Agora ela desce junto com o queixo.
  // inteiro: a montagem foi ajustada à mão na foto. Aí a curva começa mais embaixo, para o queixo sair sem nenhuma sombra dela. Sem curva, o cabelo comprido cortava o anel em linha reta
  pescoco(k){const c=this.c,r=this.R[k],x=(r.lm[152][0]-r.o[0])/r.l,y=(r.lm[152][1]-r.o[1])/r.l,curva=(o,E,g)=>{const X=o[0]+E*(Math.cos(g)*x-Math.sin(g)*y);return Math.min(110,(X-540)**2/800)};
    return Math.max(0,this.queixo(k)+curva(c.olho[k],c.esc*this.aj[k].s,this.nv(k))-this.queixo(k,0,true)-curva(c.auto.olho[k],c.esc,this.nivel[k]*RAD))}
  poeAjuste(){const c=this.c,e=this.esp?-1:1,P=c.perto,q=P?P.esc/c.esc:1,chega=c.nome==='classica',par=o=>({A:[...o.A],D:[...o.D]}),b=c.auto||(c.auto={olho:par(c.pousa||c.olho),perto:P&&par(P.olho)});
    for(const k of 'AD'){if(this.aj[k].lugar)this.daFoto(k,b);const a=this.aj[k],u=chega?1/q:1,v=chega?1:q,l=[b.olho[k][0]+e*a.dx*u,b.olho[k][1]+a.dy*u];if(c.pousa){c.pousa[k]=l;c.olho[k]=[l[0],l[1]+c.sobe*(1-(c.subiu||0))]}else c.olho[k]=l;if(P)P.olho[k]=[b.perto[k][0]+e*a.dx*v,b.perto[k][1]+a.dy*v];if(this.K?.[k]){this.K[k].s=c.esc*a.s/this.R[k].l;this.K[k].g=this.nv(k)}}}
  // enquanto o dedo mexe só muda o lugar das fotos; sombra e mudança são refeitas ao soltar, em monta()
  mexe(aj){this.ajusta(aj);this.poeAjuste();this.ult=null;this.dv=null}
  // o instante parado em que cada rosto aparece aceso para ajustar
  instante(k){const c=this.c,T=c.tempo;if(c.evo)return k==='A'?T.mudas[0][0]-.05:this.dura;if(c.foco)return k==='A'?T.fecha[0]-.03:this.dura;if(c.morph)return k==='A'?T.muda[0]-.05:this.dura;return c.foto?this.dura:c.perto.t0-this.t0-.15}
  // qual rosto está mais perto do toque (x e y da tela)
  rostoEm(x,y){if(this.c.morph||this.c.evo)return null;const o=this.c.foto&&this.c.perto?this.c.perto.olho:this.c.olho,d=k=>Math.hypot((this.esp?W-o[k][0]:o[k][0])-x,o[k][1]-y);return d('A')<=d('D')?'A':'D'}
  monta(modo,luz,aj){
    if(aj||!this.ajuste)this.ajusta(aj);if(aj)this.inteiro=!!aj.inteiro;this.aj={...this.ajuste};this.K=null;
    this.guarda();this.desfila();this.adiante=null;
    const nome=modo==='transversal'?(this.vista==='frente'?(luz==='cima'?'B-frontal':'A-frontal'):this.vista==='45'?'A-45':'A-perfil'):modo,lat=LATERAL[nome]&&this.esp,{A,D}=this.sil;
    const fr=this.vista==='frente',c=this.c=lat?enquadra(nome,D,A,fr,this.vista):enquadra(nome,A,D,fr,this.vista,(this.meio||[]).map(q=>q.sil));if(c.evo)this.tempos(c);if(c.foco)this.temposFoco(c);if(this.olhar&&OLHA[nome]){c.tempo.olha=OLHA[nome];c.dura=OLHA[nome][3]+1}this.modo=modo;this.luz=luz;this.nome=nome;
    if(this.vista==='frente'&&c.fundo===114&&!c.foto)c.fundo=204;
    if(lat){c.olho={A:c.olho.D,D:c.olho.A};if(c.perto)c.perto.olho={A:c.perto.olho.D,D:c.perto.olho.A};
      if(c.janelas)for(const j of c.janelas.caixas)j.x=W-j.x-j.w}
    if(c.sobe){c.pousa={A:c.olho.A,D:c.olho.D};for(const k of 'AD')c.olho[k]=[c.olho[k][0],c.olho[k][1]+c.sobe]}if(!c.evo)this.poeAjuste();   // começa no centro e sobe até o lugar da foto
    c.telaRot=!!(lat||!this.esp);const G=this.G=geometria({...c,olho:c.olho});const dx=lat?(c.olho.A[0]-c.olho.D[0])*G.N[0]:0;this.du={A:-dx,D:dx};if(lat)G.U0=c.olho.D[0]*G.N[0]+c.olho.D[1]*G.N[1];
    this.K={};const prepara=k=>{const r=this.R[k],g=this.gl,q=this.K[k]={},vis=ORE_D.reduce((s,i)=>s+Math.abs(r.lm[i][0]-r.lm[1][0]),0)>ORE_E.reduce((s,i)=>s+Math.abs(r.lm[i][0]-r.lm[1][0]),0)?ORE_D:ORE_E;
      q.s=c.esc*this.aj[k].s/r.l;q.g=this.nv(k);const zs=c.esc*this.aj[k].s/90,at=i=>amostra(r.z,r.gw,r.gh,r.lm[i][0]*r.kg,r.lm[i][1]*r.kg)*zs,md=L=>L.reduce((s,i)=>s+at(i),0)/L.length,na=md([1,4,5]),or=md(this.vista==='frente'?[...ORE_D,...ORE_E]:vis);
      const fat=c.fundo&&or-na>1?CLR(c.fundo*(c.esc/(c.nome.includes('frontal')?380:394))/(or-na),.7,1.4):1;q.fat=fat;q.piv=-(na+or)/2*fat;
      g.foto(k,r,G.D);g.textura('z'+k,g.g.R16F,r.gw,r.gh,g.g.RED,g.g.FLOAT,r.z.map(v=>v*zs*fat));q.nuca=c.nuca||(r.cortado?120:0)};
    if(c.evo)this.fila(prepara);else for(const k of 'AD')prepara(k);
    if(c.janelas){if(this.vista==='frente')c.janelas.pele=[280,425,266];if(this.esp)c.janelas.pele=c.janelas.pele.map(i=>({280:50,352:123,425:205,266:36})[i]);c.janelas.caixas.forEach((j,i)=>this.janela(j,i))}
    this.sombra();this.NU=1600;this.P=new Float32Array(this.NU*NV*3);this.T=new Float32Array(this.P.length);this.fim=2.5+c.mais;this.dv=null;
    this.t0=this.toque();if(c.morph&&!c.evo)this.passos();this.dura=c.dura||(c.perto&&!c.foto?6.4:5.2);this.parado={}}
  // que janela de pele está debaixo do dedo (x e y da tela)
  caixaEm(x,y){const j=(this.c.janelas?.caixas||[]).find(j=>{const X=this.esp?W-j.x-j.w:j.x;return x>=X&&x<=X+j.w&&y>=j.y&&y<=j.y+j.h});return j?j.k:null}
  // anda, aproxima e gira a pele da janela. d: dedo na tela, desde L0 (como estava quando ele encostou)
  mexePele(k,L0,d){const r=this.R[k],g=(this.esp?-1:1)*this.K[k].g+L0.giro,c=Math.cos(-g),s=Math.sin(-g),mx=d.x*c-d.y*s,my=d.x*s+d.y*c,L=this.fotos[k].lupa={x:CLR(L0.x-mx/L0.s,0,1),y:CLR(L0.y-my*r.w/(L0.s*r.h),0,1),s:L0.s*(d.k||1),giro:L0.giro+(d.r||0)};return L}
  trocaPele(k){this.c.janelas?.caixas.forEach((j,i)=>{if(j.k===k)this.janela(j,i)});this.ult=null}
  janela(j,i){   // pedaço de pele tirado da foto original, no mesmo nível do rosto; se a montagem tem lupa escolhida, vale o ponto dela
    const r=this.R[j.k],L=this.fotos[j.k].lupa,P=this.c.janelas.pele.map(i=>r.lm[i]);let s=this.c.janelas.esc/r.l,g=this.K[j.k].g,px=P.reduce((q,v)=>q+v[0],0)/3,py=P.reduce((q,v)=>q+v[1],0)/3;
    if(L){s=L.s/r.w;g+=(this.esp?-1:1)*L.giro;px=(this.esp?1-L.x:L.x)*r.w;py=L.y*r.h}
    const mx=Math.min(r.w/2,j.w/2/s);px=CLR(px,mx,r.w-mx);j.pt=[px,py];const src=this.fotos[j.k].src,cv=tela(j.w,j.h),x=cv.getContext('2d');x.imageSmoothingQuality='high';x.translate(j.w/2,j.h/2);x.rotate(g);x.scale(s,s);x.translate(-px,-py);if(this.c.foto){let q=this.pele?.[j.k];if(!q){q=tela(r.w,r.h);q.getContext('2d').putImageData(new ImageData(new Uint8ClampedArray(r.cor.buffer,r.cor.byteOffset,r.w*r.h*4),r.w,r.h),0,0);(this.pele||(this.pele={}))[j.k]=q}x.save();x.setTransform(1,0,0,1,0,0);const f=x.createLinearGradient(0,0,0,j.h);f.addColorStop(0,'#070a14');f.addColorStop(1,'#04050a');x.fillStyle=f;x.fillRect(0,0,j.w,j.h);x.restore();x.drawImage(q,0,0,r.w,r.h)}   // no Espectral a sala não aparece dentro do detalhe
    else{if(this.esp){x.translate(r.w,0);x.scale(-1,1)}x.drawImage(src,0,0,r.w,r.h)}
    const G=this.gl.g;this.gl.textura('j'+i,G.SRGB8_ALPHA8,j.w,j.h,G.RGBA,G.UNSIGNED_BYTE,x.getImageData(0,0,j.w,j.h).data,!!this.c.foto);solta(cv)}
  // o acelerar e o frear acontecem dentro do zoom. Chegou no foco, a imagem para (Caio, 27/12/2026 17:09)
  // foco vai de 0 (rosto todo aceso, câmera longe) a 1 (só a área, câmera perto) e volta. trava: enquanto o dedo mexe na luz, a câmera espera
  cena(tv){const T=this.c.tempo,q=this.lente(tv),F=this.listaFoco(),a=this.luzes(0,q.i)[0],b=q.k?this.luzes(0,q.i+1)[0]:a,v=this.trava,k=v?v.k:1,mix=(a,b)=>v?a+(b-a)*k:b,vai=(a,b)=>a+(b-a)*q.k,f=bate(tv,...T.fecha)*(1-golpe(tv,...T.abre)),x=mix(v?.x,vai(a.x,b.x)),y=mix(v?.y,vai(a.y,b.y)),rc=mix(v?.r,q.k?vai(F[q.i].r,F[q.i+1].r):F[q.i].r);
    return {foco:f,z:Math.pow(Foco.perto(rc),f*(1-.42*4*q.k*(1-q.k))),x,y,r:rc,dx:(540-x)*.7*f,dy:(930-y)*.6*f,luz:q.luz}}
  // um foco ou vários em sequência: {lista:[...], i: o escolhido, modo: 'cada' muda em cada área, 'fim' passa por todas no Antes e muda depois de abrir}
  set foco(v){const L=v&&(v.lista||[v]);this.focos=L&&L.length?L.map(Foco.prende):null;this.focoI=CLR(v?.i|0,0,(L?.length||1)-1);this.focoModo=v?.modo==='fim'?'fim':'cada'}
  get foco(){return this.focos?this.focos[this.focoI]:null}
  mudaFoco(foco){this.foco=foco;this.ult=null}
  listaFoco(){return this.focos||[this.focoP||(this.focoP=(()=>{const p=Foco.padrao(this.R.A.lm);return {...p,x:p.x*(this.esp?-1:1)}})())]}
  /* Vários focos (Caio, 28/12/2026 01:01). Chega no primeiro, muda, fica; no caminho até o próximo a lente anda, a luz baixa e o rosto volta ao Antes no escuro; chega, muda de novo. No último, clareia enquanto afasta, já no Depois.
     Com um foco só, os tempos são os aprovados */
  temposFoco(c){const n=this.listaFoco().length,T=c.tempo;if(n<2)return;const cada=this.focoModo!=='fim',O=CENAS.foco.tempo,ANDA=1.0;let t=T.fecha[1],fim;T.anda=[];T.trocas=[];T.paradas=[];
    for(let i=0;i<n;i++){T.paradas.push(t+.16);if(cada){T.trocas.push({t:[t+.34,t+.91],para:1});fim=t+.91+(i<n-1?.60:.676)}else fim=t+.72;if(i<n-1){T.anda.push([fim,fim+ANDA]);if(cada)T.trocas.push({t:[fim+.10,fim+.70],para:0});t=fim+ANDA}}
    T.abre=[fim,fim+1.1];let d=fim-O.abre[0];if(!cada){const m=[fim+.98,fim+1.55];T.trocas.push({t:m,para:1});d=m[1]+.05-O.anel[0]}for(const k of ['anel','disco','nome','arroba'])T[k]=O[k].map(v=>Math.round((v+d)*1e3)/1e3);T.muda=T.trocas[0].t;c.dura=Math.round((O.arroba[1]+d+.889)*10)/10}
  // quanto do Depois aparece no instante tv
  mudou(tv){const T=this.c.tempo;if(!T.trocas)return (this.c.foco?bate:seda)(tv,...T.muda);let u=0;for(const q of T.trocas)u+=(q.para-u)*bate(tv,...q.t);return u}
  // entre quais focos a lente está, e quanto a luz baixa no caminho
  lente(tv){const A=this.c.tempo.anda;if(!A)return {i:0,k:0,luz:1};let i=0,k=0,luz=1;for(const [a,b] of A){const x=CLR((tv-a)/(b-a),0,1);if(x<=0)break;k=bate(tv,a,b);if(x<1){luz=1-(this.focoModo==='fim'?.22:.44)*S(x/.32)*S((1-x)/.30);break}i++;k=0}return {i,k,luz}}
  // focos acrescentados, tirados ou com outro jeito de mudar: os tempos saem de novo, sem remontar os rostos
  refazTempos(){const c=this.c;c.tempo=JSON.parse(JSON.stringify(CENAS.foco.tempo));c.dura=CENAS.foco.dura;c.acaba=0;this.temposFoco(c);this.dura=c.dura;this.ult=null}
  novoFoco(){const e=this.esp?-1:1,q=Foco.outro(this.R.A.lm,this.listaFoco().map(f=>({...f,x:f.x*e})));return {...q,x:q.x*e}}
  parada(i=this.focoI||0){return this.c.tempo.paradas?.[i]??2}
  focoEm(tv){const q=this.lente(tv);return q.i+(q.k>.5?1:0)}
  /* onde a luz do foco i está na tela (sem espelho) no instante u da mudança: uma só, também de frente (Caio, 28/12/2026 01:01) */
  luzes(u,i=this.focoI||0){
    const {A,D}=this.R,esp=this.esp?-1:1,f=this.listaFoco()[i],px=(k,p)=>{const r=this.R[k],b=Foco.base(r.lm),q=Foco.foto(b,p),g=this.K[k].g,s=this.K[k].s,x=(q[0]-r.o[0])*s,y=(q[1]-r.o[1])*s,o=this.c.olho[k];return [o[0]+Math.cos(g)*x-Math.sin(g)*y,o[1]+Math.sin(g)*x+Math.cos(g)*y]};
    const m=Foco.forma(this.vista,f.r*this.c.esc);return [1].map(()=>{const p=[f.x*esp,f.y],a=px('A',p),d=px('D',Foco.leva(A.lm,D.lm,p));return {x:a[0]+(d[0]-a[0])*u,y:a[1]+(d[1]-a[1])*u,...m}})}
  halo(q){   // luz do fundo: acompanha as cabeças e some na base do pescoço
    const c=this.c,A=c.olho.A,B=c.olho.D,E=c.esc,P=c.perto;if(/^[AB]-/.test(c.nome))return {g1:[A[0]-300,A[1]+34,380,420],g2:[B[0]-250,B[1]+94,330,270],g3:[700,150,420,200],t1:[A[0]-60,A[1]+1.33*E,460,115],t2:[B[0]+60,B[1]+1.30*E,760,170],ga:[1,.95,.3],cai:[0,0]};
    const e=P?E*Math.pow(P.esc/E,q):E,y=P?A[1]*(1-q)+P.olho.A[1]*q:A[1],n=[0,-4000,1,1];return {g1:[520,y-.05*e,560,1.45*e],g2:[540,y-.12*e,300,.95*e],g3:n,t1:n,t2:n,ga:[.5,.8,0],cai:[y+.35*e,.98*e]}}
  olho(k,q){const o=this.c.olho[k],p=this.c.perto;return p&&q>0?[o[0]*(1-q)+p.olho[k][0]*q,o[1]*(1-q)+p.olho[k][1]*q]:o}
  matriz(k,q=0){   // quadro para foto, em coluna, com a foto de 0 a 1
    const r=this.R[k],K=this.K[k],c=this.c,E=c.perto?c.esc*Math.pow(c.perto.esc/c.esc,q):c.esc,s=E*this.aj[k].s/r.l,o=this.olho(k,q),C=Math.cos(K.g)/s,Z=Math.sin(K.g)/s;return [C/r.w,-Z/r.h,0,Z/r.w,C/r.h,0,(r.o[0]-C*o[0]-Z*o[1])/r.w,(r.o[1]+Z*o[0]-C*o[1])/r.h,1]}
  sombra(){   // sombra das cabeças na parede
    const q=8,w=W/q,h=H/q,zz=new Float32Array(w*h).fill(9e3),{D}=this.G;for(const k of (this.c.so||'AD')){const m=this.matriz(k),r=this.R[k],zs=this.c.esc*this.aj[k].s/90;for(let y=0;y<h;y++)for(let x=0;x<w;x++){const X=x*q+4,Y=y*q+4,u=(m[0]*X+m[3]*Y+m[6])*r.gw,v=(m[1]*X+m[4]*Y+m[7])*r.gh;if(u<0||v<0||u>r.gw-1||v>r.gh-1||amostra(r.sil.a,r.gw,r.gh,u,v)<.5)continue;zz[y*w+x]=Math.min(zz[y*w+x],amostra(r.z,r.gw,r.gh,u,v)*zs)}}
    const so=new Float32Array(w*h).fill(1);for(let i=1;i<80;i++){const T=i*11,dx=Math.round(D[0]*T/q),dy=Math.round(D[1]*T/q),z=520-D[2]*T;for(let y=dy;y<h;y++)for(let x=dx;x<w;x++){const v=zz[(y-dy)*w+x-dx];if(v<z&&z<v+330)so[y*w+x]=0}}const b=gauss(so,w,h,.9),g=this.gl.g,o=new Uint8Array(w*h);for(let i=0;i<o.length;i++)o[i]=b[i]*255;this.gl.textura('sp',g.R8,w,h,g.RED,g.UNSIGNED_BYTE,o)}
  toque(){   // o vídeo começa quando a lâmina já toca o rosto do Antes
    const c=this.c,r=this.R.A,K=this.K.A,{N,V,U0,V0}=this.G,g=this.nv('A'),s=c.esc*this.aj.A.s/r.l,P=r.lm.map(p=>{const x=(p[0]-r.o[0])*s,y=(p[1]-r.o[1])*s,X=c.olho.A[0]+Math.cos(g)*x-Math.sin(g)*y,Y=c.olho.A[1]+Math.sin(g)*x+Math.cos(g)*y,z=p[2]*.55*s;return [X*N[0]+Y*N[1]+z*N[2]+this.du.A-U0,(X*V[0]+Y*V[1]+z*V[2]-V0)/1050]});
    for(let t=.1;t<1.2;t+=1/60){const e=estado(t,c);let n=0;for(const [u,v] of P){const cc=e.b+46*(v*v-.25)+24*Math.sin(2.3*v+.4+.9*t);if(u<cc+e.w*1.6)n++}if(n>P.length*.13)return Math.round(t*60)/60}return .4}
  luzDo(t,leve){
    const c=this.c,g=this.gl.g,NU=this.NU,q=4,p=leve?null:this.adiante?.get(t),{F,o}=p?.F?p:luzDe(t,c,NU,leve,this.P,this.T);this.gl.textura('tP',g.RGB16F,NU,NV,g.RGB,g.FLOAT,F);
    this.gl.textura('tB',g.RGB16F,NU/q,NV/q*3,g.RGB,g.FLOAT,o);return estado(t,c)}
  /* Na gravação, a luz dos próximos quadros vai sendo calculada nas linhas de trabalho enquanto este é desenhado. quando(n): o instante do quadro que vem n depois.
     Sem elas, ou se uma falhar, luzDo faz a mesma conta na hora */
  async adianta(quando){
    const M=this.adiante||(this.adiante=new Map()),c=this.c,ja=quando(0)+this.t0,viva=t=>t<this.fim+.35&&su(t,this.fim-.12,this.fim+.3)<1;for(const t of M.keys())if(t<ja)M.delete(t);if(!viva(ja)||!Obra.abre())return;
    const dados={ida:c.ida,largo:c.largo,mais:c.mais,atras:c.atras,ganha:c.ganha,faixa:c.faixa,pen:c.pen};for(let n=0;n<6;n++){const t=quando(n)+this.t0;if(!M.has(t)&&viva(t))M.set(t,Obra.faz('luz',{t,c:dados,NU:this.NU},[],4e3).catch(()=>null))}
    const p=M.get(ja);if(p)M.set(ja,await p)}
  campo(u,leve){   // ao vivo o peso sai de uma tabela: a conta exata levava mais que um quadro e a mudança engasgava na tela (27/12/2026). O vídeo salvo usa a conta exata
    // deslocamento dos pontos do rosto entre as duas fotos, para o Morph
    const w=68,h=120,q=W/w,c=this.c,pos=k=>{const r=this.R[k],g=this.nv(k),s=c.esc*this.aj[k].s/r.l;return r.lm.map(p=>{const x=(p[0]-r.o[0])*s,y=(p[1]-r.o[1])*s;return [c.olho[k][0]+Math.cos(g)*x-Math.sin(g)*y,c.olho[k][1]+Math.sin(g)*x+Math.cos(g)*y]})},m=this.dv||(this.dv={a:pos('A'),b:pos('D'),o:new Float32Array(w*h*2)}),{a,b,o}=m;
    const P=a.map((p,i)=>[p[0]+u*(b[i][0]-p[0]),p[1]+u*(b[i][1]-p[1]),b[i][0]-p[0],b[i][1]-p[1]]);if(leve){const T=PESO(),n=P.length,B=new Float64Array(n*4),R=new Float64Array(n);P.forEach((p,i)=>B.set(p,i*4));for(let y=0;y<h;y++){const Y=(y+.5)*H/h;for(let j=0;j<n;j++)R[j]=(Y-B[4*j+1])**2;for(let x=0;x<w;x++){const X=(x+.5)*q;let s=0,dx=0,dy=0,mn=1e9;for(let j=0,m=0;j<n;j++,m+=4){const e=X-B[m],d=e*e+R[j],f=Math.sqrt(900+d)*8,i=f|0,v=T[i]+(T[i+1]-T[i])*(f-i);s+=v;dx+=v*B[m+2];dy+=v*B[m+3];if(d<mn)mn=d}const k=CLR(1-mn/360000,0,1)**2/s,i=2*(y*w+x);o[i]=dx*k;o[i+1]=dy*k}}}
    else for(let y=0;y<h;y++)for(let x=0;x<w;x++){const X=(x+.5)*q,Y=(y+.5)*H/h;let s=0,dx=0,dy=0,mn=1e9;for(const p of P){const d=(X-p[0])**2+(Y-p[1])**2,v=Math.pow(900+d,-1.45);s+=v;dx+=v*p[2];dy+=v*p[3];if(d<mn)mn=d}const k=CLR(1-mn/360000,0,1)**2/s,i=2*(y*w+x);o[i]=dx*k;o[i+1]=dy*k}
    return o}
  // ao vivo o deslocamento já está pronto em 16 instantes, feitos na abertura: tocar é só misturar os dois vizinhos (27/12/2026, a mudança rodava a 19 quadros por segundo)
  passos(){this.dvs=[];for(let i=0;i<=PASSOS;i++)this.dvs.push(this.campo(i/PASSOS,true).slice());this.sobeCampo(new Float32Array(16320));this.dvz=0}
  mistura(u){const x=u*PASSOS,i=Math.min(PASSOS-1,x|0),k=x-i,a=this.dvs[i],b=this.dvs[i+1],o=this.dvm||(this.dvm=new Float32Array(a.length));for(let j=0;j<o.length;j++)o[j]=a[j]+(b[j]-a[j])*k;return o}
  sobeCampo(o){const g=this.gl.g,t=this.gl.tx.dv;if(!t)return this.gl.textura('dv',g.RG16F,68,120,g.RG,g.FLOAT,o);g.activeTexture(g.TEXTURE15);g.bindTexture(g.TEXTURE_2D,t);g.texSubImage2D(g.TEXTURE_2D,0,0,0,68,120,g.RG,g.FLOAT,o)}
  /* Vídeo contínuo (Caio, 28/12/2026 01:31): a mesma luz que abre uma animação apaga a anterior. Na frente da lâmina ainda está o último quadro da animação que acabou; atrás dela já é a nova.
     Vale para tv entre -t0 e saiu(), por cima do quadro(tv) já desenhado */
  costura(velha,tv){
    const e=estado(tv+this.t0,this.c),N=this.G.N,n=N[0]*N[0]+N[1]*N[1],m=e.b+this.G.U0-this.recuo(tv),p=u=>[N[0]*u/n,N[1]*u/n],q=this.costurado||(this.costurado=tela(W,H)),x=q.getContext('2d'),a=p(m+COST[0]),b=p(m+COST[1]),g=x.createLinearGradient(...a,...b);
    for(let i=0;i<=8;i++)g.addColorStop(i/8,`rgba(0,0,0,${1-S(i/8)})`);
    x.setTransform(1,0,0,1,0,0);x.globalCompositeOperation='copy';x.drawImage(velha,0,0);x.globalCompositeOperation='destination-out';if(this.esp)x.setTransform(-1,0,0,1,W,0);x.fillStyle=g;x.fillRect(0,0,W,H);
    const o=this.o2;o.save();o.setTransform(1,0,0,1,0,0);o.globalAlpha=1;o.drawImage(q,0,0);o.restore();return this.out}
  // em algumas cenas a borda já nasceria dentro da tela, comendo um canto do quadro anterior de repente. Ela sai de fora e alcança a lâmina em 0,35 s
  recuo(tv){const N=this.G.N,ini=Math.min(0,W*N[0])+Math.min(0,H*N[1])-this.G.U0,dentro=Math.max(0,estado(0,this.c).b+COST[1]-ini);return dentro?dentro*(1-S((tv+this.t0)/.35)):0}
  // onde cada animação termina dentro do vídeo contínuo: o último movimento e mais 1,4 s para olhar. A última do vídeo vai até o fim dela
  fimContinuo(ultima){const T=this.c.tempo;return ultima||!T?this.dura:Math.min(this.dura,Math.max(...Object.entries(T).filter(q=>q[0]!=='olha').flatMap(q=>q[1]).filter(Number.isFinite))+1.4)}
  // quanto o Antes recuou no instante tv, de 0 a 1. segue: no vídeo contínuo só a última animação faz isso
  recuado(tv){const T=this.c.tempo?.olha;return T&&!this.segue?su(tv,T[0],T[1])*(1-su(tv,T[2],T[3])):0}
  // o instante em que a lâmina já passou da tela inteira
  saiu(){const N=this.G.N,fim=Math.max(...[[0,0],[W,0],[0,H],[W,H]].map(p=>p[0]*N[0]+p[1]*N[1]))-this.G.U0-COST[0];for(let t=-this.t0;t<4;t+=1/60)if(estado(t+this.t0,this.c).b>fim)return t;return 2}
  // o primeiro instante em que a borda aparece na tela: antes disso a costura seria só espera
  entra(){const N=this.G.N,ini=Math.min(...[[0,0],[W,0],[0,H],[W,H]].map(p=>p[0]*N[0]+p[1]*N[1]))-this.G.U0-COST[1];for(let t=-this.t0;t<2;t+=1/60)if(estado(t+this.t0,this.c).b>ini)return Math.max(-this.t0,t-1/60);return -this.t0}
  // o que o filme conta para o som (som.js): quando a luz cruza a tela e por onde vai, e o instante de cada acontecimento. de e ate: o trecho que vai tocar dentro do vídeo contínuo; os tempos saem contados a partir de de
  roteiro(de=0,ate=this.dura){
    const c=this.c,G=this.G,N=G.N,deitada=Math.abs(N[0])>.35*Math.hypot(...N.slice(0,2)),b=t=>estado(t+this.t0,c).b,meio=(W*N[0]+H*N[1])/2-G.U0,fora=this.saiu(),pan=[];let centro=0;while(centro<2&&b(de+centro)<meio)centro+=1/120;
    for(let t=de;t<fora+.1;t+=.1){const x=deitada?(b(t)+G.U0-H/2*N[1])/N[0]:W/2;pan.push([t-de,CLR(((this.esp?W-x:x)/W-.5)*1.1,-.6,.6)])}
    const tira=v=>Array.isArray(v)?v.map(tira):Number.isFinite(v)?v-de:v&&typeof v==='object'?Object.fromEntries(Object.entries(v).map(([k,q])=>[k,k==='para'?q:tira(q)])):v,{olha,...T}=c.tempo||{},ultima=!this.segue;
    return {dura:ate-de,ultima,luz:{centro,pan},T:c.tempo?tira(T):null,olha:olha&&ultima?tira(olha):null,evo:!!c.evo,foco:!!c.foco,morph:!!c.morph&&!c.foco&&!c.evo,chega:!!c.perto,perto:c.foto||!c.perto?null:[c.perto.t0-this.t0-de,c.perto.t0+c.perto.dura-this.t0-de]}}
  /* desenha o instante t (0 = primeiro quadro do vídeo) e devolve a tela */
  pousa(tv){   // Espectral: os rostos sobem depois que a luz passou. Devolve quanto já subiram
    const c=this.c,k=bate(tv,...c.tempo.sobe);if(k!==c.subiu){c.subiu=k;for(const q of 'AD')c.olho[q]=[c.pousa[q][0],c.pousa[q][1]+c.sobe*(1-k)]}return k}
  quadro(tv,leve=false){
    if(this.c.pousa)this.pousa(tv);const c=this.c,G=this.G,gl=this.gl,t=tv+this.t0,PX=c.perto,MO=c.morph,JN=c.janelas,TE=c.tempo,qz=PX?TE?bate(tv,...TE.perto):quin(t,PX.t0,PX.t0+PX.dura):0,sg=c.evo?this.passo(tv):null,u=sg?sg[1]:MO?this.mudou(tv):0,fim=su(t,this.fim-.12,this.fim+.3),chave=[qz,sg?sg[0]:0,u,fim>=1?1:t,c.foto?Math.min(tv,c.acaba||(c.acaba=Math.max(4,...Object.values(TE).flat().filter(Number.isFinite)))):0].join();
    if(sg&&sg[0]!==this.seg)this.liga(sg[0]);
    if(chave!==this.ult){this.ult=chave;const viva=t<this.fim+.35&&fim<1,e=viva?this.luzDo(t,leve):(this.est||estado(t,c));this.est=e;if(!viva&&!this.vazia){this.luzDo(9,true);this.vazia=true}if(viva)this.vazia=false;
      const th=t<this.fim+.3?-7.5*RAD*(1-S((t+.35)/2.8)):0,a=1-Math.pow(1-CLR((t+.25)/2.1,0,1),3),p=1-a,dz=260*p,nev=.8*(1-S((t+.15)/1.05)),s=1-.1*p,recua=Math.pow(1-(1-Foco.NIVEL)*this.recuado(tv),2.2),un={foto:c.foto||0,recua,...(c.foto?{pv:c.pv,rol:c.rol,qx:MO?this.queixo('A')*(1-u)+this.queixo('D')*u:Math.max(this.queixo('A',qz),this.queixo('D',qz)),vira:this.esp?-1:1,evo:c.evo?.orbita?[0,0,0,0]:this.luzEvo(tv),og:[0,0,0,0],...(this.gira(tv)||{}),ponte:1-(1-quin(tv,.75,1.7))*(this.vista==='perfil'?.38:1),volta:(PX?bate:golpe)(tv,...TE.anel),disco:(PX?bate:golpe)(tv,...TE.disco)}:0),...this.halo(qz),Nn:G.N,Vv:G.V,Dd:G.D,Hh:(()=>{const v=[-G.D[0],-G.D[1],-G.D[2]-1],l=Math.hypot(...v);return v.map(q=>q/l)})(),ux:[G.U0,G.V0,c.faixa[0],c.faixa[1]],es:[e.contra,e.frente,c.macio,2.1],es2:[fim<1?1:0,0,0,0],fim,orb:Math.sin(th),qz,morf:MO?u:0,soA:c.so==='A'?1:0,...(c.foco?(()=>{const q=this.lente(tv),F=this.listaFoco(),a=this.luzes(u,q.i)[0],b=q.k?this.luzes(u,q.i+1)[0]:a,m=n=>a[n]+(b[n]-a[n])*q.k,L=[q.k?{x:m('x'),y:m('y'),rx:m('rx'),ry:m('ry'),ang:a.ang}:a],C=this.cena(tv),Z=Foco.luz(1-C.foco,q.k?F[q.i].r+(F[q.i+1].r-F[q.i].r)*q.k:F[q.i].r),k=Z.raio,v=l=>[l.x,l.y,l.rx*k,l.ry*k];return {lz1:v(L[0]),lz2:[0,0,0,0],lzp:[L[0].ang,Z.nivel,Z.halo,C.luz],cam:[C.z,C.x,C.y,0],cad:[C.dx,C.dy],nua:Math.max(fim,su(tv,.90,1.20))}})():{lz1:[0,0,0,0],lz2:[0,0,0,0],lzp:[0,1,1,0],cam:[1,0,0,0],cad:[0,0],nua:0})};
      for(const k of 'AD'){const r=this.R[k],K=this.K[k],o=c.olho[k],sc=(PX?c.esc*Math.pow(PX.esc/c.esc,qz):c.esc)*this.aj[k].s/r.l;un['i'+k]=this.matriz(k,qz);un['po'+k]=[s,o[0]*(1-s)+(k==='A'?-26:26)*p,(o[1]+90)*(1-s)+46*p,dz];un['p2'+k]=[nev,this.du[k],0,0];un['p'+k]=[K.piv,0,0,0];un['f'+k]=[0,0,0,0];un['h'+k]=[r.w*c.esc*this.aj[k].s/r.l,r.h*c.esc*this.aj[k].s/r.l,K.nuca,r.q1/r.h];
        if(PX){const lado=!!PX.lado,cima=(k==='A')!==(lado&&this.esp),[a0,a1]=PX.faixa[cima?'A':'D'],anda=lado?(v=>cima?Math.max(0,v):Math.min(0,v))(PX.olho[k][0]-c.auto.perto[k][0]+(a0-c.auto.perto[k][0])*(this.aj[k].s-1)):0,f0=a0+anda,f1=a1+anda,L=f1-f0,qq=Math.pow(qz,.8);let w0;if(lado){w0=f0*qq+(cima?W:-L)*(1-qq)}else w0=f0*qq+(cima?H:c.olho.D[1]-1.35*c.esc-L)*(1-qq);un['se'+k]=[(cima?1:-1)*(lado?2:1),w0,L,0]}else un['se'+k]=MO?[1,1436+(this.inteiro?64:0)+this.pescoco('A')*(1-u)+this.pescoco('D')*u,146,1]:[0,0,1,0]}
      if(MO&&u>0&&u<1){this.sobeCampo(leve?this.mistura(u):this.campo(u));this.dvz=-1}else if(!gl.tx.dv||MO&&this.dvz!==u){this.sobeCampo(new Float32Array(16320));this.dvz=u}
      const tx={cA:'cA',cD:'cD',mA:'mA',mD:'mD',nA:'nA',nD:'nD',zA:'zA',zD:'zD',tP:'tP',tB:'tB',rA:'rA',rD:'rD',sp:'sp',dv:'dv'};
      if(fim<1)for(const [k,n] of [['A',0],['D',1]]){gl.usa('reb','r'+k,{...un,qual:n},tx);gl.borra('r'+k,'r'+k,'r2',11)}
      gl.usa('cena','im',un,tx);gl.borra('im','a1','a2',5,.5);gl.borra('a1','b1','b2',6.5);gl.usa('rev',null,{gr:(Math.round(tv*60)%97)/97,bl:1-.85*fim,pu:JN?(tv-TE.pulso)/.8:0,...(JN?{jr:JN.caixas.flatMap(j=>[j.x,j.y,j.w,j.h]),ol:JN.caixas.map(j=>j.k==='A'?recua:1)}:0)},{t:'im',b1:'a1',b2:'b1',j0:'j0',j1:'j1'})}
    const o=this.o2;o.setTransform(1,0,0,1,0,0);o.globalAlpha=1;if(this.esp)o.setTransform(-1,0,0,1,W,0);o.drawImage(gl.cv,0,0);if(c.foto)this.legenda(tv);else this.escreve(t,qz);return this.out}
  legenda(tv){   // nome acima do anel, Antes e Depois embaixo de cada imagem, @ no pé. Com detalhe, um fio marca de onde ele saiu
    const c=this.c,o=this.o2,T=c.tempo,em=v=>v?quin(tv,...v):0,J=c.janelas?.caixas||[],q=J.length?quin(tv,2.45,2.85):0,n=em(T.nome),b=em(T.rot),ar=em(T.arroba||T.rot),deA=1-.5*this.recuado(tv);
    if(q>0)for(const j of J){const r=this.R[j.k],K=this.K[j.k],x=(j.pt[0]-r.o[0])*K.s,y=(j.pt[1]-r.o[1])*K.s,X=c.olho[j.k][0]+Math.cos(K.g)*x-Math.sin(K.g)*y,Y=c.olho[j.k][1]+Math.sin(K.g)*x+Math.cos(K.g)*y,z=K.s/j.z;o.strokeStyle='rgba(255,255,255,'+.34*q*(j.k==='A'?deA:1)+')';o.lineWidth=1.2;o.strokeRect(X-j.w*z/2,Y-j.h*z/2,j.w*z,j.h*z)}
    o.setTransform(1,0,0,1,0,0);o.textBaseline='alphabetic';o.textAlign='left';const cen=(s,x,y,e)=>{const m=[...s].map(q=>o.measureText(q).width+e);let X=x-(m.reduce((a,v)=>a+v,0)-e)/2;[...s].forEach((q,i)=>{o.fillText(q,X,y);X+=m[i]})},cor=v=>`rgba(238,238,238,${v})`;
    if(n>0){const [pt,,nome]=this.selo||[];o.globalAlpha=n;const alto=(s,y,px,e)=>{const g=o.createLinearGradient(0,y-14,0,y+13);g.addColorStop(0,'rgba(206,210,220,.86)');g.addColorStop(1,'rgba(255,250,243,1)');o.fillStyle=g;o.font=`300 ${px}px Figtree, sans-serif`;cen(s,540,y+11,e)};if(nome)alto(nome,c.nomeY-(pt?48:0),32,9);if(pt)alto(pt,c.nomeY,38,11)}
    const rotulo=(i,x,y,op,junto)=>{if(op<=0)return;const d=dataDe(this.datas[i]);o.globalAlpha=op;o.shadowColor='rgba(0,0,0,.45)';o.shadowBlur=J.length&&!junto?0:14;o.fillStyle=cor(.9);o.font='300 30px Figtree, sans-serif';const nome=i?'Depois':'Antes';let X=x,XD=x,YD=y+30;if(junto&&d){const a=o.measureText(nome).width;o.font='400 20px Figtree, sans-serif';const b=o.measureText(d).width+2*d.length;X=x-(b+22)/2;XD=x+(a+22)/2;YD=y;o.font='300 30px Figtree, sans-serif'}cen(nome,X,y,.5);if(d){o.fillStyle=cor(.7);o.font='400 20px Figtree, sans-serif';cen(d,XD,YD,2)}o.shadowBlur=0};
    for(const j of J){const larga=j.w>600;rotulo(j.k==='A'?0:1,(this.esp?W-j.x-j.w:j.x)+j.w/2,larga&&j.k==='A'?j.y-22:j.y+j.h+(larga?40:46),j.k==='A'?b*deA:b,larga)}   // faixa larga: Antes em cima, entre os rostos, e a data na mesma linha
    if(c.evo){const M=T.mudas,n=M.length+1,vis=i=>(i?quin(tv,M[i-1][1]-.16,M[i-1][1]+.14):quin(tv,...T.antes))*(i<n-1?1-quin(tv,M[i][0]+.12,M[i][0]+.42):1);
      for(let i=0;i<n;i++){const op=vis(i),d=dataDe(this.datas[i]);if(op<=0)continue;if(!i||i===n-1){const g=this.datas;this.datas=[d&&g[i],d&&g[i]];rotulo(i?1:0,540,c.rotY,op);this.datas=g}else if(d){o.globalAlpha=op;o.shadowColor='rgba(0,0,0,.45)';o.shadowBlur=14;o.fillStyle=cor(.9);o.font='300 30px Figtree, sans-serif';cen(d,540,c.rotY,1.5);o.shadowBlur=0}}
      // um ponto pequeno para cada data. O que já passou fica aceso
      const O=this.gira(tv),P=this.marcas(),ini=O?T.volta[0]+.55:T.anel[0]+.35,nasce=quin(tv,...T.entra)*(1-quin(tv,ini,ini+.5)),[at,u]=this.passo(tv);if(nasce>0)P.forEach((a,i)=>{const [x,y]=O?this.noAro(a,O.og[3],O.pv):this.noAnel(this.esp?-a:a);let g,perto;if(O){const d=O.og[0]-a;g=S((d+.05)/.05);perto=O.og[1]*Math.exp(-d*d/.0025)}else{g=i<=at?1:i===at+1?u:0;perto=i===at?1-S(u*8):i===at+1?S(u*8-7):0;if(i===P.length-1&&at===i)perto=1-quin(tv,T.anel[0]+.1,T.anel[0]+.4)}
        o.globalAlpha=nasce*(.62+.38*g)*(1-perto);o.fillStyle='#fff';o.shadowColor='rgba(120,170,255,.9)';o.shadowBlur=8+8*g;o.beginPath();o.arc(this.esp?W-x:x,y,3.6+1.6*g,0,7);o.fill();o.shadowBlur=0})}
    else if(T.trocas){const u=this.mudou(tv);rotulo(0,540,c.rotY,em(T.antes)*(1-S(u/.45)));rotulo(1,540,c.rotY,S((u-.55)/.45))}
    else if(c.morph){rotulo(0,540,c.rotY,em(T.antes)*(1-(T.vai?quin(tv,...T.vai):quin(tv,T.muda[0],T.muda[0]+.33))));rotulo(1,540,c.rotY,em(T.depois))}else if(c.rot)c.rot.forEach((p,i)=>rotulo(i,p[0],p[1],i?b:b*deA));
    if(ar>0&&this.selo?.[1]){o.globalAlpha=ar;o.fillStyle=cor(.78);o.font='400 24px Figtree, sans-serif';cen(this.selo[1],540,c.seloY+9,.4)}
    o.globalAlpha=1}
  escreve(t,qz){   // Transversal: rótulos ao lado de cada rosto
    const c=this.c,o=this.o2,PX=c.perto,a0=su(t,2.05+c.mais,2.45+c.mais),cor=v=>`rgba(238,238,238,${v})`;o.setTransform(1,0,0,1,0,0);o.textBaseline='alphabetic';
    const esp=(s,x,y,e,dir)=>{let w=0;const m=[...s].map(q=>{const v=o.measureText(q).width+e;w+=v;return v});let X=dir?x-w+e:x;o.textAlign='left';[...s].forEach((q,i)=>{o.fillText(q,X,y);X+=m[i]})};
    const par=(i,[x,y],op)=>{if(op<=0)return;const dir=this.esp,X=dir?W-x:x;o.fillStyle=cor(.96*op);o.shadowColor='rgba(0,0,0,.35)';o.shadowBlur=14;o.font='300 46px Figtree, sans-serif';esp(i?'Depois':'Antes',X,y+46,0,dir);const d=dataDe(this.datas[i]);if(d){o.font='400 21px Figtree, sans-serif';esp(d,X+(dir?-2:2),y+84,2.2,dir)}o.shadowBlur=0};
    const s=1-su(t,PX.t0-.12,PX.t0+.18),e=su(t,PX.t0+PX.dura-.15,PX.t0+PX.dura+.25);par(0,c.rot[0],a0*s);par(1,c.rot[1],a0*s);par(0,PX.rot[0],e);par(1,PX.rot[1],e)}
  fecha(){solta(this.costurado);this.costurado=null;this.adiante=null;if(this.par)this.desfila();Object.values(this.pele||{}).forEach(solta);this.pele=null;this.gl?.fecha();this.gl=null;solta(this.out);this.R=null;this.sil=null;this.P=this.T=null}
}
function gauss1(a,w,h,sg){let r=(Math.sqrt(4*sg*sg+1)-1)/2;let o=a;for(const q of [Math.floor(r),Math.round(r),Math.ceil(r)]){if(q<1)continue;const t=new Float32Array(w*h);for(let y=0;y<h;y++){let s=0;const k=y*w,n=2*q+1;for(let x=-q;x<w;x++){if(x+q<w)s+=o[k+x+q];if(x-q-1>=0)s-=o[k+x-q-1];if(x>=0)t[k+x]=s/n}}o=t}return o}
const api={Filme,Desenho,contas,memoria,W,H,BASE,CENAS,OLHA,estado,geometria,lente,relevo,enquadra,Sil,media,gauss,distancia,poligono,casco,giroDe,nivelDoPar,dataDe,NV,Foco,golpe,bate,seda};
if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.PrismaFeixe=api;
})(typeof self!=='undefined'?self:globalThis);
