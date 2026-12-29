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
    ${mine?`<a class="textlink" href="#/mensajes/${esc(mine.code)}">✉ Leer mis mensajes</a>`:""}
  </section>`;
  const tick=()=>{const diff=new Date(2027,0,1)-Date.now();const sec=Math.max(0,Math.floor(diff/1000));const set=(id,v)=>{const el=document.getElementById(id);if(el)el.textContent=String(v).padStart(2,"0")};set("cdD",Math.floor(sec/86400));set("cdH",Math.floor(sec%86400/3600));set("cdM",Math.floor(sec%3600/60));set("cdS",sec%60)};tick();setInterval(tick,1000);
  document.getElementById("goCreate").onclick=create;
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

function ready(code,name){
  const link=profileLink(code);
  app.innerHTML=`<section class="card">
    <p class="eyebrow">Tu cielo está listo</p>
    <h2>🎆 ${esc(name)}</h2>
    <p>Publica este enlace en tu historia de Instagram. Quien entre podrá lanzarte un fuego con un mensaje secreto.</p>
    <p class="linkbox">${esc(link)}</p>
    <button class="primary" id="copyLink">Copiar mi enlace</button>
    <button class="ghost" id="shareLink">Compartir</button>
    <a class="btn ghost" href="#/cielo/${esc(code)}">Ver cómo lo verán mis amigos</a>
    <a class="btn ghost" href="#/mensajes/${esc(code)}">Leer mis mensajes</a>
    <p class="small">Tu llave privada para leer mensajes desde otro celular. Guárdala y no la compartas:</p>
    <p class="linkbox">${esc((myProfile()||{}).owner_key||"")}</p>
    <button class="ghost" id="copyKey">Copiar mi llave privada</button>
  </section>`;
  document.getElementById("copyKey").onclick=async()=>{await navigator.clipboard.writeText((myProfile()||{}).owner_key||"");showToast("Llave copiada 🔒 Guárdala en tus notas")};
  document.getElementById("copyLink").onclick=async()=>{await navigator.clipboard.writeText(link);showToast("Enlace copiado ✨ Pégalo en tu historia")};
  document.getElementById("shareLink").onclick=async()=>{
    const data={title:"Lánzame un fuego 🎆",text:`Soy ${name}. Lánzame un fuego artificial con un mensaje que solo yo veré.`,url:link};
    if(navigator.share) await navigator.share(data).catch(()=>{});
    else{await navigator.clipboard.writeText(link);showToast("Enlace copiado ✨")}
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
  app.innerHTML=`<section class="card">
    <p class="eyebrow">🔒 Solo para ti</p><h2>Mis mensajes</h2>
    <form id="inboxForm">
      <label for="key">Tu llave privada</label>
      <input id="key" value="${esc(savedKey)}" placeholder="Pega tu llave" autocomplete="off">
      <button class="primary" type="submit">Leer mis mensajes</button>
    </form><div id="messages" class="messages"></div>
    <a class="btn ghost" href="#/">Volver</a>
  </section>`;
  const load=async()=>{
    const box=document.getElementById("messages");box.innerHTML="<p>Cargando…</p>";
    try{
      const data=await rpc("get_inbox",{p_code:code,p_owner_key:document.getElementById("key").value.trim()});
      if(!data.messages.length){box.innerHTML="<p>Todavía no te lanzan fuegos. Comparte tu enlace en tu historia. 🎆</p>";return}
      box.innerHTML=data.messages.map(m=>`<article class="message">🎆 ${esc(m.message)}<small>De ${esc(m.sender)} · ${esc(m.color)} · ${esc(m.shape)}</small></article>`).join("");
      finale(6);
    }catch(err){box.innerHTML=`<p>${esc(err.message)}</p>`}
  };
  document.getElementById("inboxForm").addEventListener("submit",e=>{e.preventDefault();load()});
  if(savedKey) load();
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
function resize(){W=innerWidth;H=innerHeight;const d=Math.min(devicePixelRatio||1,2);canvas.width=W*d;canvas.height=H*d;canvas.style.width=W+"px";canvas.style.height=H+"px";ctx.setTransform(d,0,0,d,0,0);stars=Array.from({length:150},()=>({x:Math.random()*W,y:Math.random()*H*.9,r:Math.random()*1.4+.3,p:Math.random()*6.28}))}
function launchColor(color,shape){rockets.push({x:W*(.15+Math.random()*.7),y:H+10,ty:H*(.15+Math.random()*.35),vy:-(H*.014+Math.random()*3),color:color||colors[Math.floor(Math.random()*colors.length)][1],shape:shape||"esfera",trail:[]})}
function finale(n){for(let i=0;i<n;i++)setTimeout(()=>launchColor(),i*180)}
function explode(x,y,color,shape){flashes.push({x,y,r:10,life:1,color});const n=170;for(let i=0;i<n;i++){const a=Math.PI*2*i/n;let vx,vy,decay=.009+Math.random()*.01;
if(shape==="corazon"){const t=a;vx=16*Math.pow(Math.sin(t),3)*.22;vy=-(13*Math.cos(t)-5*Math.cos(2*t)-2*Math.cos(3*t)-Math.cos(4*t))*.22}
else if(shape==="anillo"){vx=Math.cos(a)*4.4;vy=Math.sin(a)*4.4}
else if(shape==="estrella"){const sp=(i%2?2.2:5.2);vx=Math.cos(a)*sp;vy=Math.sin(a)*sp}
else if(shape==="palma"){vx=Math.cos(a)*(2+Math.random()*2.6);vy=Math.sin(a)*2.4-2.6;decay=.006+Math.random()*.006}
else if(shape==="sauce"){vx=Math.cos(a)*(1+Math.random()*2.4);vy=Math.sin(a)*1.6-1.2;decay=.004+Math.random()*.005}
else{const sp=1.4+Math.random()*4.6;vx=Math.cos(a)*sp;vy=Math.sin(a)*sp}
particles.push({x,y,vx,vy,life:1,decay,size:1+Math.random()*2,color:Math.random()<.15?colors[Math.floor(Math.random()*colors.length)][1]:color})}}
function draw(){ctx.clearRect(0,0,W,H);for(const s of stars){s.p+=.02;ctx.beginPath();ctx.arc(s.x,s.y,s.r,0,6.29);ctx.fillStyle=`rgba(255,255,255,${.35+Math.abs(Math.sin(s.p))*.65})`;ctx.fill()}
rockets=rockets.filter(r=>{r.trail.push([r.x,r.y]);if(r.trail.length>13)r.trail.shift();r.y+=r.vy;r.vy*=.992;ctx.beginPath();r.trail.forEach((p,i)=>i?ctx.lineTo(p[0],p[1]):ctx.moveTo(p[0],p[1]));ctx.strokeStyle=r.color;ctx.lineWidth=2;ctx.shadowBlur=13;ctx.shadowColor=r.color;ctx.stroke();ctx.shadowBlur=0;if(r.y<=r.ty){explode(r.x,r.y,r.color,r.shape);return false}return true});
ctx.globalCompositeOperation='lighter';flashes=flashes.filter(f=>{f.r+=9;f.life-=.06;if(f.life<=0)return false;const g=ctx.createRadialGradient(f.x,f.y,0,f.x,f.y,f.r);g.addColorStop(0,f.color);g.addColorStop(1,'transparent');ctx.globalAlpha=f.life*.35;ctx.fillStyle=g;ctx.beginPath();ctx.arc(f.x,f.y,f.r,0,6.29);ctx.fill();ctx.globalAlpha=1;return true});particles=particles.filter(p=>{const px=p.x,py=p.y;p.vx*=.986;p.vy=p.vy*.986+.045;p.x+=p.vx;p.y+=p.vy;p.life-=p.decay;if(p.life<=0)return false;ctx.beginPath();ctx.moveTo(px-p.vx*2.4,py-p.vy*2.4);ctx.lineTo(p.x,p.y);ctx.strokeStyle=p.color;ctx.lineWidth=p.size;ctx.lineCap='round';ctx.globalAlpha=Math.max(0,p.life)*(Math.random()<.12?.25:1);ctx.shadowBlur=14;ctx.shadowColor=p.color;ctx.stroke();ctx.globalAlpha=1;ctx.shadowBlur=0;return true});ctx.globalCompositeOperation='source-over';
if(Math.random()<.016)launchColor();requestAnimationFrame(draw)}
addEventListener("resize",resize);resize();requestAnimationFrame(draw);setTimeout(()=>finale(9),400);
document.addEventListener("pointerdown",e=>{if(!e.target.closest("button,a,input,textarea,select"))launchColor()});
route();
})();
