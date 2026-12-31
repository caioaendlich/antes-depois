(function(root){
 const yieldUI=()=>new Promise(resolve=>setTimeout(resolve,0));
 // Vigia da importação (Caio, 31/12/2026 18:49: horas olhando a tela sem saber se estava travado). Nenhuma foto segura as outras: cada passo tem limite,
 // o tempo só corre com o app na tela, quem demora aparece pelo nome com a contagem, e Parar vale na hora, mesmo no meio de um passo que não responde.
 function vigia({nota=()=>{},oculto=()=>false,tique=500,avisa=3000,agora=()=>Date.now()}={}){
  let corta;const parou=new Promise((_,no)=>{corta=()=>no(Object.assign(new Error('Importação parada'),{parou:true}));});parou.catch(()=>{});
  const passo=(p,limite,nome,quem)=>{let id,gasto=0,ult=agora(),falou=false;
   const fim=new Promise((_,no)=>{id=setInterval(()=>{const t=agora(),d=Math.min(t-ult,tique*2);ult=t;if(oculto())return;gasto+=d;
    if(gasto>=limite)no(Object.assign(new Error(nome+' passou de '+Math.round(limite/1000)+' s'),{travou:true}));else if(gasto>=avisa){falou=true;nota(quem||nome,Math.max(1,Math.ceil((limite-gasto)/1000)));}},tique);});
   return Promise.race([p,fim,parou]).finally(()=>{clearInterval(id);if(falou)nota('',0);});};
  return {passo,para:()=>corta()};
 }
 // o que dizer a Caio de cada foto que ficou de fora
 function motivo(e){const m=String(e&&e.message||e||'');
  if(/^Leitura da foto passou/.test(m))return 'travou na leitura';if(/^Abrir a foto passou/.test(m))return 'travou ao abrir';if(/^Prévia passou/.test(m))return 'travou ao preparar a prévia';
  if(/Formato de foto|Não foi possível criar a prévia/.test(m))return 'arquivo corrompido ou em formato que o iPhone não abre';
  if(/^Not(Readable|Found)Error$/.test(e&&e.name||'')||/could not be (read|found)|I\/O|ficou gravada/i.test(m))return 'o iPhone não deixou ler o arquivo';return m||'não entrou';}
 async function readMetadata(files,onProgress=()=>{}){
  if(typeof Worker!=='undefined'){
   try{return await new Promise((resolve,reject)=>{
    const worker=new Worker('import-metadata-worker.js');let timer;
    const stop=()=>{clearTimeout(timer);worker.terminate();},fail=()=>{stop();reject(new Error('Leitura em segundo plano indisponível'));};
    const renew=()=>{clearTimeout(timer);timer=setTimeout(fail,10000);};renew();
    worker.onerror=fail;worker.onmessage=({data})=>{renew();if(data.type==='progress')onProgress(data.done,data.total);else if(data.type==='done'){stop();resolve(data.entries.map(e=>{const {index,...capture}=e;return {file:files[index],...capture};}));}else if(data.type==='error')fail();};
    worker.postMessage({files});
   });}catch(_){} // Older engines/offline installations retain the safe path below.
  }
  const entries=[];for(let i=0;i<files.length;i++){
   await yieldUI();const file=files[i];let capture={};let id;try{capture=root.PhotoDates.readExif(await Promise.race([file.slice(0,1024*1024).arrayBuffer(),new Promise((_,no)=>{id=setTimeout(()=>no(new Error('data')),8000);})]))||{};}catch(_){}finally{clearTimeout(id);}
   entries.push({file,...capture,name:file.name});onProgress(i+1,files.length);
  }return entries;
 }
 function jpeg(canvas,quality){return new Promise((resolve,reject)=>{
  canvas.toBlob(blob=>{if(!blob){reject(new Error('Não foi possível criar a prévia'));return;}const reader=new FileReader();reader.onload=()=>resolve(reader.result);reader.onerror=()=>reject(reader.error||new Error('Falha na prévia'));reader.readAsDataURL(blob);},'image/jpeg',quality);
 });}
 async function previews(src,w,h,makeCanvas,freeCanvas){
  const pk=Math.min(1,1080/Math.max(w,h)),pv=makeCanvas(Math.max(1,Math.round(w*pk)),Math.max(1,Math.round(h*pk)));
  let tc;
  try{
   const pg=pv.getContext('2d');pg.imageSmoothingQuality='high';pg.drawImage(src,0,0,pv.width,pv.height);
   // Yield between drawing and encoding so progress/spinner can paint.
   await yieldUI();const prev=await jpeg(pv,.94),tk=136/Math.min(w,h);
   tc=makeCanvas(Math.max(1,Math.round(w*tk)),Math.max(1,Math.round(h*tk)));const tg=tc.getContext('2d');tg.imageSmoothingQuality='high';tg.drawImage(pv,0,0,tc.width,tc.height);
   const thumb=await jpeg(tc,.85);return {prev,thumb,canvas:pv};
  }catch(error){freeCanvas(pv);throw error;}finally{if(tc)freeCanvas(tc);}
 }
 const api={readMetadata,previews,vigia,motivo};if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.ImportTools=api;
})(typeof self!=='undefined'?self:globalThis);
