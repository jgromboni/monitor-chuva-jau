// Fotos dos moradores: envio (foto + lugar + texto curto) e camada com as fotos aprovadas.
// Banco e arquivos no Supabase. A foto aparece na hora, some em 48 h e sai do mapa com 3 denúncias.
(()=>{
const map=window.JM?.map; if(!map)return;
const SB={url:'https://myrsvnxpizgfwbkyvwrv.supabase.co',key:'sb_publishable_MrojQjIf8nD4oQ4EBuY33g_eFAi7w9u'}; // Project URL e anon public key do Supabase (chave pública por natureza)
const HORAS=48, MAX_DIA=5, LIM=[-48.75,-22.45,-48.35,-22.15];
const $=id=>document.getElementById(id), esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const H=()=>SB.key.startsWith('sb_')?{apikey:SB.key}:{apikey:SB.key,Authorization:'Bearer '+SB.key}; // chave nova (sb_publishable_) vai só no apikey
const LIGADO=false; // liga depois do teste com o banco
const ok=LIGADO&&!!(SB.url&&SB.key);
if(ok&&window.JM.CAM)window.JM.CAM.splice(1,0,['fotos','Fotos dos moradores','#ffd166',null,1]);

// ---------- estilos ----------
document.head.insertAdjacentHTML('beforeend',`<style>
#bFoto[hidden]{display:none}
#envio{z-index:6;position:absolute;left:50%;bottom:max(18px,env(safe-area-inset-bottom));transform:translate(-50%,20px);opacity:0;pointer-events:none;transition:.35s;width:min(440px,calc(100% - 32px));padding:18px 18px 16px;background:var(--painel)}
#envio.on{opacity:1;transform:translate(-50%,0);pointer-events:auto}
#envio h2{margin:0 0 12px;font:600 18px/1.2 'Inter Tight',Inter,sans-serif}
#envio .x{position:absolute;right:10px;top:8px}
.fPick{display:flex;align-items:center;justify-content:center;gap:10px;height:150px;border:1.5px dashed var(--edge);border-radius:14px;color:var(--mute);cursor:pointer;overflow:hidden;background:var(--soft) center/cover no-repeat}
.fPick.tem{border-style:solid;color:transparent}
.fLinha{display:flex;gap:8px;margin-top:10px;align-items:center}
.fLinha .pBtn{flex:1;margin:0}
#fTxt{width:100%;box-sizing:border-box;margin-top:10px;padding:10px 12px;border-radius:12px;border:1px solid var(--edge);background:var(--soft);color:var(--ink);font:14px Inter,sans-serif;resize:none}
.fOk{font-size:13px;color:var(--mute);margin-top:10px;display:flex;gap:8px;align-items:flex-start}
.fOk input{margin-top:3px;accent-color:var(--agua)}
#fEnviar{width:100%;margin-top:12px}
#fEnviar:disabled{opacity:.45}
#fMsg{font-size:13px;margin-top:8px;color:var(--mute);min-height:1em}
#mira[hidden]{display:none}#mira{position:absolute;left:50%;top:50%;z-index:5;transform:translate(-50%,-100%);pointer-events:none}
#miraBar{z-index:6;position:absolute;left:50%;bottom:max(18px,env(safe-area-inset-bottom));transform:translateX(-50%);display:flex;gap:8px;align-items:center;padding:10px 12px;width:min(440px,calc(100% - 32px));box-sizing:border-box}
#miraBar span{flex:1;font-size:13.5px}
#miraBar .pBtn{margin:0;width:auto;padding:9px 14px}
.thumb{width:46px;height:46px;border-radius:12px;border:2.5px solid #fff;box-shadow:0 4px 14px rgba(0,0,0,.45);background:#223 center/cover no-repeat;cursor:pointer}
#lb{position:fixed;inset:0;z-index:9;background:rgba(5,8,11,.92);display:flex;flex-direction:column;align-items:center;justify-content:center;padding:20px;box-sizing:border-box}
#lb[hidden]{display:none}
#lb img{max-width:100%;max-height:75vh;border-radius:14px}
#lb p{color:#eef3f7;font-size:14px;margin:12px 0 0;max-width:560px;text-align:center}
#lb small{color:#93a1ad}
#lbD{color:#93a1ad;font-size:12.5px;margin-top:14px}
#lb button{position:absolute;right:14px;top:max(14px,env(safe-area-inset-top));background:none;border:0;color:#fff;font-size:30px;cursor:pointer}
</style>`);

// ---------- botão e painel de envio ----------
const ico=`<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"><path d="M4 8h3l2-3h6l2 3h3v11H4Z"/><circle cx="12" cy="13" r="3.5"/></svg>`;
document.querySelector('.rail')?.insertAdjacentHTML('beforeend',`<button class="ico glass" id="bFoto" aria-label="Mandar foto de alagamento" ${ok?'':'hidden'}>${ico}</button>`);
document.body.insertAdjacentHTML('beforeend',`
<div id="envio" class="glass" role="dialog" aria-label="Mandar foto">
  <button class="x" id="fX" aria-label="Fechar">×</button>
  <h2>Mandar foto</h2>
  <label class="fPick" id="fPick">${ico}<span>Tirar ou escolher foto</span><input type="file" id="fArq" accept="image/*" hidden></label>
  <div class="fLinha"><button class="pBtn" id="fLugar">Marcar o lugar no mapa</button></div>
  <textarea id="fTxt" rows="2" maxlength="140" placeholder="O que está acontecendo? (opcional)"></textarea>
  <label class="fOk"><input type="checkbox" id="fAut"><span>Autorizo publicar esta foto no mapa. Evite rostos e placas de carro.</span></label>
  <button class="pBtn" id="fEnviar" disabled>Enviar</button>
  <div id="fMsg" aria-live="polite"></div>
</div>
<div id="mira" hidden><svg width="34" height="46" viewBox="0 0 34 46" style="display:block"><path d="M17 45C17 45 3 27 3 17a14 14 0 0 1 28 0c0 10-14 28-14 28Z" fill="#ffd166" stroke="#0a0e13" stroke-width="2"/><circle cx="17" cy="17" r="5" fill="#0a0e13"/></svg></div>
<div id="miraBar" class="glass" hidden><span>Arraste o mapa até o lugar da foto</span><button class="pBtn" id="mGps">Onde estou</button><button class="pBtn" id="mOk">Confirmar</button></div>
<div id="lb" hidden><button id="lbX" aria-label="Fechar">×</button><img id="lbI" alt=""><p id="lbT"></p><a href="#" id="lbD">Denunciar foto imprópria</a></div>`);

let blob=null, lugar=null;
const pronto=()=>{$('fEnviar').disabled=!(blob&&lugar&&$('fAut').checked)};
const abre=on=>$('envio').classList.toggle('on',on);
$('bFoto')?.addEventListener('click',()=>{$('fMsg').textContent='';abre(true)});
$('fX').onclick=()=>abre(false);
$('fAut').onchange=pronto;

$('fArq').onchange=async ev=>{
  const f=ev.target.files?.[0]; if(!f)return;
  $('fMsg').textContent='Preparando a foto...';
  try{
    const bmp=await createImageBitmap(f,{imageOrientation:'from-image'}), s=Math.min(1,1280/Math.max(bmp.width,bmp.height));
    const c=document.createElement('canvas');c.width=Math.round(bmp.width*s);c.height=Math.round(bmp.height*s);
    c.getContext('2d').drawImage(bmp,0,0,c.width,c.height); // redesenhar tira os metadados (GPS, modelo do celular)
    blob=await new Promise(r=>c.toBlob(r,'image/jpeg',.82));
    $('fPick').style.backgroundImage=`url(${URL.createObjectURL(blob)})`;$('fPick').classList.add('tem');$('fMsg').textContent='';
  }catch(e){blob=null;$('fMsg').textContent='Não consegui abrir essa foto. Tente outra.'}
  pronto();
};

// marcar o lugar: o mapa vira a mira
$('fLugar').onclick=()=>{abre(false);$('mira').hidden=false;$('miraBar').hidden=false;
  if(lugar)map.easeTo({center:lugar,duration:600});else if(map.getZoom()<15)map.easeTo({zoom:16,duration:600})};
$('mGps').onclick=()=>navigator.geolocation?.getCurrentPosition(p=>map.flyTo({center:[p.coords.longitude,p.coords.latitude],zoom:17}),()=>{$('miraBar').querySelector('span').textContent='Não consegui pegar sua localização'},{enableHighAccuracy:true,timeout:10000});
$('mOk').onclick=()=>{
  const r=$('mira').getBoundingClientRect(), p=map.unproject([r.left+r.width/2-map.getContainer().getBoundingClientRect().left,r.bottom-map.getContainer().getBoundingClientRect().top]);
  if(p.lng<LIM[0]||p.lng>LIM[2]||p.lat<LIM[1]||p.lat>LIM[3]){$('miraBar').querySelector('span').textContent='Escolha um lugar em Jaú';return}
  lugar=[+p.lng.toFixed(6),+p.lat.toFixed(6)];$('mira').hidden=true;$('miraBar').hidden=true;
  $('fLugar').textContent='Lugar marcado ✓ (toque para mudar)';abre(true);pronto()};

$('fEnviar').onclick=async()=>{
  const hoje=new Date().toISOString().slice(0,10);let n={};try{n=JSON.parse(localStorage.getItem('fotosEnv')||'{}')}catch(e){}
  if((n[hoje]||0)>=MAX_DIA){$('fMsg').textContent='Limite de fotos por hoje atingido. Obrigado!';return}
  $('fEnviar').disabled=true;$('fMsg').textContent='Enviando...';
  const id=crypto.randomUUID(), arq=id+'.jpg';
  try{
    let r=await fetch(`${SB.url}/storage/v1/object/fotos/${arq}`,{method:'POST',headers:{...H(),'Content-Type':'image/jpeg'},body:blob});
    if(!r.ok)throw new Error('foto '+r.status);
    r=await fetch(`${SB.url}/rest/v1/relatos`,{method:'POST',headers:{...H(),'Content-Type':'application/json',Prefer:'return=minimal'},
      body:JSON.stringify({id,lon:lugar[0],lat:lugar[1],texto:$('fTxt').value.trim().slice(0,140)||null,foto:arq})});
    if(!r.ok)throw new Error('registro '+r.status);
    n={[hoje]:(n[hoje]||0)+1};try{localStorage.setItem('fotosEnv',JSON.stringify(n))}catch(e){}
    blob=null;lugar=null;$('fArq').value='';$('fTxt').value='';$('fAut').checked=false;$('fPick').style.backgroundImage='';$('fPick').classList.remove('tem');$('fLugar').textContent='Marcar o lugar no mapa';
    $('fMsg').textContent='Recebido, obrigado! Sua foto já está no mapa.';carrega();
  }catch(e){console.warn(e);$('fMsg').textContent='Não deu para enviar agora. Tente de novo em instantes.';$('fEnviar').disabled=false}
};

// ---------- camada com as fotos aprovadas ----------
let mk=[], dados=[], ATUAL=null;
const denunciadas=()=>{try{return JSON.parse(localStorage.getItem('fotosDen')||'[]')}catch(e){return []}};
const quando=t=>{const h=(Date.now()-Date.parse(t))/36e5;return h<1?'agora há pouco':h<24?`há ${Math.round(h)} h`:new Date(t).toLocaleString('pt-BR',{day:'numeric',month:'short',hour:'2-digit',minute:'2-digit'})};
const pub=a=>`${SB.url}/storage/v1/object/public/fotos/${encodeURIComponent(a)}`;
function desenha(on){mk.forEach(m=>m.remove());mk=[];if(!on)return;
  dados.forEach(d=>{const el=document.createElement('div');el.className='thumb';el.style.backgroundImage=`url(${pub(d.foto)})`;el.setAttribute('role','button');el.setAttribute('aria-label','Foto de morador');
    el.onclick=ev=>{ev.stopPropagation();ATUAL=d.id;$('lbD').textContent='Denunciar foto imprópria';$('lbI').src=pub(d.foto);$('lbT').innerHTML=`${d.texto?esc(d.texto)+'<br>':''}<small>${quando(d.criado)}</small>`;$('lb').hidden=false};
    mk.push(new maplibregl.Marker({element:el,anchor:'bottom'}).setLngLat([d.lon,d.lat]).addTo(map))})}
async function carrega(){if(!ok)return;
  try{const desde=new Date(Date.now()-HORAS*36e5).toISOString();
    const r=await fetch(`${SB.url}/rest/v1/relatos?select=id,criado,lat,lon,texto,foto&criado=gte.${desde}&order=criado.desc&limit=200`,{headers:H()});
    if(r.ok){const den=denunciadas();dados=(await r.json()).filter(d=>!den.includes(d.id));desenha(window.JM.ligada?window.JM.ligada('fotos'):true)}}catch(e){console.warn('fotos',e)}}
$('lbX').onclick=$('lb').onclick=ev=>{if(ev.target.id!=='lbI'&&ev.target.id!=='lbD')$('lb').hidden=true};
$('lbD').onclick=async ev=>{ev.preventDefault();ev.stopPropagation();const id=ATUAL,den=denunciadas();if(!id||den.includes(id))return;
  try{await fetch(`${SB.url}/rest/v1/rpc/denunciar`,{method:'POST',headers:{...H(),'Content-Type':'application/json'},body:JSON.stringify({rid:id})})}catch(e){}
  try{localStorage.setItem('fotosDen',JSON.stringify([...den,id].slice(-200)))}catch(e){}
  dados=dados.filter(d=>d.id!==id);desenha(true);$('lbD').textContent='Obrigado, a foto foi denunciada.';setTimeout(()=>$('lb').hidden=true,1200)};
window.fotosCamada=on=>desenha(on);
if(ok){map.loaded()?carrega():map.once('load',carrega);setInterval(carrega,5*6e4)}
})();
