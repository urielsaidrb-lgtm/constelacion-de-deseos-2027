(() => {
"use strict";
// Se llenan una sola vez con los datos públicos del proyecto gratuito de Supabase.
const SUPABASE_URL = "https://pzdnzzdstfwarbaxvdcm.supabase.co";
const SUPABASE_ANON_KEY = "sb_publishable_JdphIcbHW4YiqJG4UESacA_HUG_xLFh";

const app = document.getElementById("app");
const tint=document.createElement("div");tint.style.cssText="position:fixed;inset:0;z-index:0;pointer-events:none;transition:background 1s";document.body.appendChild(tint);
const BGS={sierra:"cielo.jpg",ciudad:"ciudad.jpg",mar:"mar.jpg",aurora:"aurora.jpg",medianoche:"cielo.jpg",violeta:"aurora.jpg",dorado:"mar.jpg"};
function applySky(sky){document.body.style.backgroundImage=`url("${BGS[sky]||"cielo.jpg"}")`;tint.style.background="transparent"}
const toast = document.getElementById("toast");
const colors = [["dorado","#facc15","🟡 Dorado"],["rosa","#f472b6","🩷 Rosa"],["azul","#38bdf8","🔵 Azul"],["violeta","#a78bfa","🟣 Violeta"],["verde","#34d399","🟢 Verde"],["rojo","#fb7185","🔴 Rojo"]];
const shapes = [["esfera","✺","Esfera"],["corazon","♥","Corazón"],["estrella","★","Estrella"],["anillo","◎","Anillo"],["palma","🌴","Palma"],["sauce","☂","Sauce"]];
let selectedColor = "dorado", selectedShape = "esfera";

function showToast(msg){toast.textContent=msg;toast.classList.add("show");setTimeout(()=>toast.classList.remove("show"),2800)}
function esc(v){return String(v??"").replace(/[&<>'"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;","'":"&#39;",'"':"&quot;"}[c]))}
function configured(){return SUPABASE_URL.startsWith("https://") && SUPABASE_ANON_KEY.length>30}
async function rpc(fn,args){
  if(!configured()) throw new Error("Falta conectar la base de datos gratuita.");
  const headers={apikey:SUPABASE_ANON_KEY,"Content-Type":"application/json"};
  if(SUPABASE_ANON_KEY.startsWith("eyJ")) headers.Authorization=`Bearer ${SUPABASE_ANON_KEY}`;
  const r=await fetch(`${SUPABASE_URL}/rest/v1/rpc/${fn}`,{method:"POST",headers,body:JSON.stringify(args)});
  const data=await r.json().catch(()=>null);
  if(!r.ok) throw new Error((data&&data.message)||"Algo falló. Inténtalo otra vez.");
  return data;
}
function myProfile(){try{return JSON.parse(localStorage.getItem("mi-cielo-2027")||"null")}catch(_){return null}}
function saveProfile(p){localStorage.setItem("mi-cielo-2027",JSON.stringify(p))}
function profileLink(code){return `${location.origin}${location.pathname}#/cielo/${code}`}

function home(){
  applySky("sierra");
  const mine=myProfile();
  app.innerHTML=`<section class="hero">
    <p class="eyebrow">🎆 Año Nuevo 2027</p>
    <h1>Tu cielo de<br><span class="gold">Año Nuevo</span></h1>
    <p class="sub">Tus amigos te lanzan fuegos con mensajes secretos. Solo tú los ves.</p>
    <div class="countdown"><div><strong id="cdD">00</strong><span>días</span></div><div><strong id="cdH">00</strong><span>horas</span></div><div><strong id="cdM">00</strong><span>min</span></div><div><strong id="cdS">00</strong><span>seg</span></div></div>
    <button class="primary" id="goCreate" style="margin-top:20px">Crear mi cielo <span>→</span></button>
    ${mine?`<a class="textlink" id="inboxLink" href="#/mensajes/${esc(mine.code)}">✉ Leer mis mensajes</a>`:""}
  </section>`;
  const tick=()=>{const diff=new Date(2027,0,1)-Date.now();const sec=Math.max(0,Math.floor(diff/1000));const set=(id,v)=>{const el=document.getElementById(id);if(el)el.textContent=String(v).padStart(2,"0")};set("cdD",Math.floor(sec/86400));set("cdH",Math.floor(sec%86400/3600));set("cdM",Math.floor(sec%3600/60));set("cdS",sec%60)};tick();setInterval(tick,1000);
  document.getElementById("goCreate").onclick=create;
  if(mine&&mine.owner_key){rpc("get_inbox",{p_code:mine.code,p_owner_key:mine.owner_key}).then(d=>{const n=(d.messages||[]).length;const el=document.getElementById("inboxLink");if(el&&n)el.textContent=`✉ Tienes ${n} mensaje${n===1?"":"s"} en tu cielo`}).catch(()=>{})}
}
function create(){
  let sky="sierra";
  app.innerHTML=`<section class="card">
    <h2>Crea tu cielo</h2>
    <form id="createForm">
      <label for="name">Tu nombre</label>
      <input id="name" maxlength="40" required placeholder="¿Cómo te llamas?" autocomplete="name">
      <label>Fondo de tu cielo</label>
      <div class="bgs">${[["sierra","Sierra"],["ciudad","Ciudad"],["mar","Mar"],["aurora","Aurora"]].map(([v,l])=>`<button type="button" class="bg ${v===sky?"selected":""}" data-bg="${v}" style="background-image:url('${BGS[v]}')"><span>${l}</span></button>`).join("")}</div>
      <button class="primary" type="submit">Crear mi cielo <span>→</span></button>
    </form>
  </section>`;
  document.querySelectorAll("[data-bg]").forEach(b=>b.onclick=()=>{sky=b.dataset.bg;applySky(sky);document.querySelectorAll("[data-bg]").forEach(x=>x.classList.toggle("selected",x===b))});
  document.getElementById("createForm").addEventListener("submit",async e=>{
    e.preventDefault();
    const btn=e.target.querySelector("[type=submit]");btn.disabled=true;btn.textContent="Creando tu cielo…";
    try{
      const name=document.getElementById("name").value.trim();
      const created=await rpc("create_profile",{p_name:name,p_sky:sky});
      saveProfile({code:created.code,owner_key:created.owner_key,name,sky});
      ready(created.code,name,sky);
      finale(10);
    }catch(err){showToast(err.message);btn.disabled=false;btn.textContent="Crear mi cielo →"}
  });
}

function ready(code,name,sky){
  applySky(sky||(myProfile()||{}).sky||"sierra");
  const link=profileLink(code);
  app.innerHTML=`<section class="hero">
    <h2>¡Listo, ${esc(name)}!</h2>
    <p class="sub">Sube la imagen a tu historia y pega tu link.</p>
    <div class="story"><canvas id="storyCanvas" width="1080" height="1920"></canvas></div>
    <button class="primary" id="copyLink">⧉ Copiar mi link</button>
    <button class="ghost" id="saveImg">⬇ Guardar imagen</button>
    <button class="ghost" id="shareLink">↗ Compartir mi link</button>
    <a class="btn ghost" href="#/mensajes/${esc(code)}">✉ Leer mis mensajes</a>
    <button class="ghost" id="copyKey">🔑 Mi llave secreta</button>
    <p class="small">Guarda tu llave secreta en tus notas. No la compartas: con ella se leen tus mensajes.</p>
  </section>`;
  drawStory(name,sky);
  document.getElementById("copyLink").onclick=async()=>{await navigator.clipboard.writeText(link);showToast("Link copiado ✨ Pégalo en tu historia")};
  document.getElementById("shareLink").onclick=async()=>{if(navigator.share){try{await navigator.share({title:"Mi cielo de Año Nuevo",text:"Lánzame un fuego 🎆 Tu mensaje solo lo veré yo.",url:link})}catch(e){}}else{await navigator.clipboard.writeText(link);showToast("Link copiado ✨")}};
  document.getElementById("copyKey").onclick=async()=>{await navigator.clipboard.writeText((myProfile()||{}).owner_key||"");showToast("Llave copiada 🔑 Guárdala en tus notas")};
  document.getElementById("saveImg").onclick=()=>{
    const a=document.createElement("a");a.download="mi-cielo-2027.png";a.href=document.getElementById("storyCanvas").toDataURL("image/png");a.click();showToast("Imagen guardada 🎆 Súbela a tu historia");
  };
}
function drawStory(name,sky){
  const c=document.getElementById("storyCanvas");if(!c)return;const x=c.getContext("2d");
  const img=new Image();img.src=BGS[sky]||"cielo.jpg";
  img.onload=()=>{
    const sc=Math.max(1080/img.width,1920/img.height);x.drawImage(img,(1080-img.width*sc)/2,(1920-img.height*sc)/2,img.width*sc,img.height*sc);
    const g=x.createLinearGradient(0,900,0,1920);g.addColorStop(0,"rgba(2,6,23,0)");g.addColorStop(1,"rgba(2,6,23,.88)");x.fillStyle=g;x.fillRect(0,0,1080,1920);
    const burst=(cx,cy,color,shape)=>{x.strokeStyle=color;x.lineWidth=5;x.shadowBlur=26;x.shadowColor=color;for(let i=0;i<90;i++){const a=Math.PI*2*i/90;let vx,vy;if(shape==="corazon"){vx=16*Math.pow(Math.sin(a),3)*7;vy=-(13*Math.cos(a)-5*Math.cos(2*a)-2*Math.cos(3*a)-Math.cos(4*a))*7}else if(shape==="flor"){const r=150+Math.sin(a*5)*85;vx=Math.cos(a)*r;vy=Math.sin(a)*r}else{const r=120+Math.random()*190;vx=Math.cos(a)*r;vy=Math.sin(a)*r}x.beginPath();x.moveTo(cx+vx*.55,cy+vy*.55);x.lineTo(cx+vx,cy+vy);x.stroke()}x.shadowBlur=0};
    burst(540,520,"#f6c453","esfera");burst(255,850,"#f472b6","corazon");burst(825,850,"#2dd4bf","flor");
    x.textAlign="center";x.fillStyle="#f6c453";x.font="800 40px system-ui";x.fillText("MI CIELO DE AÑO NUEVO",540,1210);
    x.fillStyle="#fff8ec";x.font="700 92px Georgia";x.fillText("Lánzame un fuego,",540,1330);x.fillText("soy "+name,540,1445);
    x.font="500 44px system-ui";x.fillText("Tu mensaje solo lo veré yo.",540,1555);
    x.fillStyle="#fff8ec";x.beginPath();x.roundRect(190,1640,700,104,52);x.fill();
    x.fillStyle="#241a05";x.font="800 42px system-ui";x.fillText("Toca el link de mi historia",540,1708);
    x.fillStyle="rgba(255,255,255,.8)";x.font="500 38px system-ui";x.fillText("Elige tu fuego y escríbeme",540,1825);
  };
}
async function profile(code){
  app.innerHTML=`<section class="card"><p>Cargando este cielo… ✨</p></section>`;
  let data;
  try{data=await rpc("get_public_profile",{p_code:code})}catch(err){app.innerHTML=`<section class="card"><h2>Ups</h2><p>${esc(err.message)}</p><a class="btn primary" href="#/">Crear tu cielo</a></section>`;return}
  if(!data){app.innerHTML=`<section class="card"><h2>Este cielo no existe</h2><p>Revisa el enlace.</p><a class="btn primary big-create" href="#/">Crear tu cielo</a></section>`;return}
  applySky(data.sky);
  const count=(data.fireworks||[]).length;
  app.innerHTML=`<section class="card">
    <p class="eyebrow">🎆 Mi cielo de Año Nuevo</p>
    <h2>Lánzale un fuego a <span class="gold">${esc(data.name)}</span></h2>
    <p>Tu mensaje solo lo verá ${esc(data.name)}. Nadie más.</p>
    <p class="count">✨ Ya tiene ${count} fuego${count===1?"":"s"} en su cielo</p>
    <form id="sendForm">
      <label>Color de tu fuego</label>
      <div class="orbs" id="colorChoices">${colors.map(([v,hex])=>`<button type="button" aria-label="${v}" class="orb ${v===selectedColor?"selected":""}" data-color="${v}" style="background:radial-gradient(circle at 32% 28%,#fff,${hex} 55%);color:${hex}"></button>`).join("")}</div>
      <label>Forma de tu fuego</label>
      <div class="shapes" id="shapeChoices">${shapes.map(([v,icon,label])=>`<button type="button" class="shape ${v===selectedShape?"selected":""}" data-shape="${v}"><b>${icon}</b>${label}</button>`).join("")}</div>
      <label for="message">Tu mensaje secreto</label>
      <textarea id="message" maxlength="280" rows="3" required placeholder="Escríbele algo bonito para su 2027…"></textarea>
      <label for="sender">¿Quién lo manda?</label>
      <input id="sender" maxlength="40" placeholder="Tu nombre o apodo">
      <button class="primary" type="submit">🎆 Lanzar fuego</button>
    </form>
  </section>`;
  (data.fireworks||[]).slice(-8).forEach((f,i)=>setTimeout(()=>launchColor(colorHex(f.color),f.shape),i*450));
  document.querySelectorAll("[data-color]").forEach(b=>b.onclick=()=>{selectedColor=b.dataset.color;document.querySelectorAll("[data-color]").forEach(x=>x.classList.toggle("selected",x===b));launchColor(colorHex(selectedColor),selectedShape)});
  document.querySelectorAll("[data-shape]").forEach(b=>b.onclick=()=>{selectedShape=b.dataset.shape;launchColor(colorHex(selectedColor),selectedShape);document.querySelectorAll("[data-shape]").forEach(x=>x.classList.toggle("selected",x===b))});
  document.getElementById("sendForm").addEventListener("submit",async e=>{
    e.preventDefault();const btn=e.target.querySelector("[type=submit]");btn.disabled=true;btn.textContent="Lanzando…";
    try{
      await rpc("send_firework",{p_code:code,p_color:selectedColor,p_shape:selectedShape,p_message:document.getElementById("message").value.trim(),p_sender:document.getElementById("sender").value.trim()});
      sent(data.name);
    }catch(err){showToast(err.message);btn.disabled=false;btn.textContent="🎆 Lanzar fuego"}
  });
}

function sent(name){
  finale(14);
  app.innerHTML=`<section class="card">
    <p class="eyebrow">🎇 ¡Ya voló!</p>
    <h2>Tu fuego ya está en el cielo de ${esc(name)}</h2>
    <p>Tu mensaje quedó guardado solo para ${esc(name)}.</p>
    <a class="btn primary big-create" href="#/">✨ Crear tu cielo</a>
    <p class="small">Crea el tuyo, publica tu enlace y recibe tus propios fuegos.</p>
  </section>`;
}

async function inbox(code){
  const mine=myProfile();
  const savedKey=mine&&mine.code===code?mine.owner_key:"";
  app.innerHTML=`<section>
    <p class="eyebrow" style="text-align:center">🔒 Solo para ti</p>
    <h2 style="text-align:center">Mis mensajes</h2>
    <div class="stage"><div class="msgpop" id="msgPop"><p>🎆</p><small>Toca “Ver mis fuegos”</small></div></div>
    <div class="controls">
      <button class="primary" id="playBtn">▶ Ver mis fuegos</button>
      <button class="ghost" id="allBtn" style="margin-top:0">🎆 Todos juntos</button>
    </div>
    <div class="boxwrap">
      <h3>Tu caja de fuegos</h3>
      <p class="small" style="text-align:left;margin:0" id="boxCount">Cargando…</p>
      <div class="firebox" id="fireBox"></div>
      <p class="small">Toca un fuego de tu caja para volver a ver su mensaje.</p>
    </div>
    ${savedKey?"":`<form id="inboxForm" style="margin-top:16px"><label for="key">Tu llave privada</label><input id="key" placeholder="Pega tu llave" autocomplete="off"><button class="primary" type="submit">Leer mis mensajes</button></form>`}
    <a class="btn ghost" href="#/">Volver</a>
  </section>`;
  let msgs=[];
  const pop=document.getElementById("msgPop");
  const showMsg=m=>{pop.innerHTML=`<p>${esc(m.message)}</p><small>De ${esc(m.sender)} · ${esc(m.color)} · ${esc(m.shape)}</small>`;pop.classList.add("show")};
  const playOne=(m,delay=0)=>{pop.classList.remove("show");setTimeout(()=>{launchColor(colorHex(m.color),m.shape);setTimeout(()=>showMsg(m),650)},delay)};
  const renderBox=()=>{
    const total=Math.max(12,Math.ceil(msgs.length/4)*4);
    document.getElementById("boxCount").textContent=msgs.length?`Tienes ${msgs.length} fuego${msgs.length===1?"":"s"} guardado${msgs.length===1?"":"s"} 🎆`:"Tu caja está vacía. Comparte tu link en tu historia.";
    document.getElementById("fireBox").innerHTML=Array.from({length:total},(_,i)=>{
      const m=msgs[i];
      return m?`<button class="slot full" data-i="${i}" style="text-shadow:0 0 18px ${colorHex(m.color)}">🎆</button>`:`<div class="slot"></div>`;
    }).join("");
    document.querySelectorAll(".slot.full").forEach(b=>b.onclick=()=>playOne(msgs[Number(b.dataset.i)]));
  };
  const load=async key=>{
    try{
      const data=await rpc("get_inbox",{p_code:code,p_owner_key:key});
      msgs=data.messages||[];
      renderBox();
      if(msgs.length) playOne(msgs[0],500);
      else pop.innerHTML="<p>Todavía no te lanzan fuegos 🎆</p><small>Comparte tu link en tu historia</small>",pop.classList.add("show");
    }catch(err){pop.innerHTML=`<p>${esc(err.message)}</p>`;pop.classList.add("show");renderBox()}
  };
  document.getElementById("playBtn").onclick=()=>{if(!msgs.length)return;msgs.forEach((m,i)=>playOne(m,i*3000))};
  document.getElementById("allBtn").onclick=()=>{
    if(!msgs.length)return;
    msgs.forEach((m,i)=>setTimeout(()=>launchColor(colorHex(m.color),m.shape),i*220));
    setTimeout(()=>{pop.innerHTML=`<p>${msgs.length} fuego${msgs.length===1?"":"s"} en tu cielo 🎆</p><small>${msgs.map(m=>esc(m.sender)).join(" · ")}</small>`;pop.classList.add("show")},900);
  };
  const form=document.getElementById("inboxForm");
  if(form) form.addEventListener("submit",e=>{e.preventDefault();load(document.getElementById("key").value.trim())});
  renderBox();
  if(savedKey) load(savedKey);
}

function route(){
  const parts=location.hash.replace(/^#\/?/,"").split("/").filter(Boolean);
  if(parts[0]==="cielo"&&parts[1]) profile(parts[1]);
  else if(parts[0]==="mensajes"&&parts[1]) inbox(parts[1]);
  else home();
}
window.addEventListener("hashchange",route);

// Fuegos artificiales en Canvas
const canvas=document.getElementById("sky"),ctx=canvas.getContext("2d");
let W=0,H=0,stars=[],rockets=[],particles=[],flashes=[];
function colorHex(name){const found=colors.find(c=>c[0]===name);return found?found[1]:"#facc15"}
function resize(){W=innerWidth;H=innerHeight;const d=Math.min(devicePixelRatio||1,1.5);canvas.width=W*d;canvas.height=H*d;canvas.style.width=W+"px";canvas.style.height=H+"px";ctx.setTransform(d,0,0,d,0,0);stars=Array.from({length:110},()=>({x:Math.random()*W,y:Math.random()*H*.9,r:Math.random()*1.4+.3,p:Math.random()*6.28}))}
function launchColor(color,shape){rockets.push({x:W*(.15+Math.random()*.7),y:H+10,ty:H*(.15+Math.random()*.35),vy:-(H*.024+Math.random()*4),color:color||colors[Math.floor(Math.random()*colors.length)][1],shape:shape||"esfera",trail:[]})}
function finale(n){for(let i=0;i<n;i++)setTimeout(()=>launchColor(),i*120)}
function explode(x,y,color,shape){if(audioCtx)pop();flashes.push({x,y,r:10,life:1,color});const n=140;for(let i=0;i<n;i++){const a=Math.PI*2*i/n;let vx,vy,decay=.015+Math.random()*.014;
if(shape==="corazon"){const t=a;vx=16*Math.pow(Math.sin(t),3)*.34;vy=-(13*Math.cos(t)-5*Math.cos(2*t)-2*Math.cos(3*t)-Math.cos(4*t))*.34}
else if(shape==="anillo"){vx=Math.cos(a)*6.6;vy=Math.sin(a)*6.6}
else if(shape==="estrella"){const sp=(i%2?3.4:7.8);vx=Math.cos(a)*sp;vy=Math.sin(a)*sp}
else if(shape==="palma"){vx=Math.cos(a)*(3+Math.random()*3.8);vy=Math.sin(a)*3.6-3.8;decay=.010+Math.random()*.009}
else if(shape==="sauce"){vx=Math.cos(a)*(1.6+Math.random()*3.6);vy=Math.sin(a)*2.4-1.8;decay=.007+Math.random()*.008}
else{const sp=2.2+Math.random()*6.8;vx=Math.cos(a)*sp;vy=Math.sin(a)*sp}
particles.push({x,y,vx,vy,life:1,decay,size:1+Math.random()*2,color:Math.random()<.15?colors[Math.floor(Math.random()*colors.length)][1]:color})}}
function draw(){ctx.clearRect(0,0,W,H);for(const s of stars){s.p+=.02;ctx.beginPath();ctx.arc(s.x,s.y,s.r,0,6.29);ctx.fillStyle=`rgba(255,255,255,${.35+Math.abs(Math.sin(s.p))*.65})`;ctx.fill()}
rockets=rockets.filter(r=>{r.trail.push([r.x,r.y]);if(r.trail.length>13)r.trail.shift();r.y+=r.vy;r.vy*=.996;ctx.beginPath();r.trail.forEach((p,i)=>i?ctx.lineTo(p[0],p[1]):ctx.moveTo(p[0],p[1]));ctx.strokeStyle=r.color;ctx.lineWidth=2;ctx.shadowBlur=6;ctx.shadowColor=r.color;ctx.stroke();ctx.shadowBlur=0;if(r.y<=r.ty){explode(r.x,r.y,r.color,r.shape);return false}return true});
ctx.globalCompositeOperation='lighter';flashes=flashes.filter(f=>{f.r+=15;f.life-=.09;if(f.life<=0)return false;const g=ctx.createRadialGradient(f.x,f.y,0,f.x,f.y,f.r);g.addColorStop(0,f.color);g.addColorStop(1,'transparent');ctx.globalAlpha=f.life*.35;ctx.fillStyle=g;ctx.beginPath();ctx.arc(f.x,f.y,f.r,0,6.29);ctx.fill();ctx.globalAlpha=1;return true});particles=particles.filter(p=>{const px=p.x,py=p.y;p.vx*=.978;p.vy=p.vy*.978+.075;p.x+=p.vx;p.y+=p.vy;p.life-=p.decay;if(p.life<=0)return false;ctx.beginPath();ctx.moveTo(px-p.vx*2.4,py-p.vy*2.4);ctx.lineTo(p.x,p.y);ctx.strokeStyle=p.color;ctx.lineWidth=p.size;ctx.lineCap='round';ctx.globalAlpha=Math.max(0,p.life)*(Math.random()<.12?.25:1);ctx.stroke();ctx.globalAlpha=1;ctx.shadowBlur=0;return true});ctx.globalCompositeOperation='source-over';
if(Math.random()<.016)launchColor();requestAnimationFrame(draw)}
addEventListener("resize",resize);resize();requestAnimationFrame(draw);setTimeout(()=>finale(9),400);
let audioCtx=null,soundOn=true;
const soundBtn=document.createElement("button");soundBtn.textContent="🔊";soundBtn.setAttribute("aria-label","Sonido");
soundBtn.style.cssText="position:fixed;top:14px;right:14px;z-index:8;width:48px;height:48px;min-height:48px;border-radius:50%;border:1px solid rgba(255,255,255,.35);background:rgba(2,6,23,.45);color:#fff;font-size:1.15rem;backdrop-filter:blur(8px)";
document.body.appendChild(soundBtn);
soundBtn.onclick=()=>{soundOn=!soundOn;soundBtn.textContent=soundOn?"🔊":"🔇";if(soundOn)pop()};
function pop(){if(!soundOn)return;try{audioCtx=audioCtx||new (window.AudioContext||window.webkitAudioContext)();const t=audioCtx.currentTime;const o=audioCtx.createOscillator(),g=audioCtx.createGain();o.type="sine";o.frequency.setValueAtTime(160+Math.random()*120,t);o.frequency.exponentialRampToValueAtTime(45,t+.35);g.gain.setValueAtTime(.12,t);g.gain.exponentialRampToValueAtTime(.001,t+.4);o.connect(g).connect(audioCtx.destination);o.start(t);o.stop(t+.42)}catch(e){}}
document.addEventListener("pointerdown",e=>{if(audioCtx===null&&soundOn)pop();if(!e.target.closest("button,a,input,textarea,select"))launchColor()});
route();
})();
