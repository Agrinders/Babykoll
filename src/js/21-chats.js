/* Secret chats: anonymous rooms. Each person writes only their own document (chats/<id>) with an invented name;
   everyone with access to the app reads all of them. Text from others is always escaped. */
function newAlias(){const r=a=>a[Math.floor(Math.random()*a.length)],s=r(ALIAS_A)+" "+r(ALIAS_B);lsSet("babiskoll.alias",s);return s}
function myChat(){if(!MYCH)MYCH={alias:lsGet("babiskoll.alias","")||newAlias(),posts:[],replies:[],likes:[]};return MYCH}
const cleanCh=v=>({alias:String(v.alias||"Anonym").slice(0,40),posts:Array.isArray(v.posts)?v.posts:[],replies:Array.isArray(v.replies)?v.replies:[],likes:Array.isArray(v.likes)?v.likes:[]});
function chatStart(){if(!DB||!UID||CHCOL)return;CHCOL=DB.collection("chats");
  CHCOL.onSnapshot(s=>{CHATS={};s.docs.forEach(d=>{CHATS[d.id]=cleanCh(d.data()||{})});if(CHATS[UID]){MYCH=CHATS[UID];lsSet("babiskoll.alias",MYCH.alias)}if(TAB==="c")renderChats();else chatDot();if(SHK==="thread"&&THR)openSheet(sheetThread(THR),"thread")},()=>{CHERR=1;if(TAB==="c")renderChats()})}
async function saveMine(){if(!CHCOL)return false;try{await CHCOL.doc(UID).set({...myChat(),ts:Date.now()});return true}catch(e){toast("Kunde inte skicka · Den som delat appen behöver ge dig rätt att bidra","bad",6000);return false}}
function allPosts(){const hid=lsGet("babiskoll.hidden",[]),likes={},reps={},out=[];
  Object.entries(CHATS).forEach(([u,d])=>{d.likes.forEach(id=>likes[id]=(likes[id]||0)+1);d.replies.forEach(r=>{if(r&&r.to)(reps[r.to]=reps[r.to]||[]).push({...r,uid:u,alias:d.alias})})});
  Object.entries(CHATS).forEach(([u,d])=>d.posts.forEach(p=>{if(p&&p.id&&!hid.includes(p.id))out.push({...p,uid:u,alias:d.alias,likes:likes[p.id]||0,reps:(reps[p.id]||[]).sort((a,b)=>a.t-b.t)})}));
  return out.sort((a,b)=>(b.t||0)-(a.t||0))}
const ago=t=>{const m=Math.round((Date.now()-t)/6e4);return m<1?"nyss":m<60?m+" min":m<1440?Math.round(m/60)+" h":Math.round(m/1440)+" d"};
const roomN=k=>(ROOMS.find(r=>r[0]===k)||ROOMS[0]);
function postCard(p,demo){const mine=p.uid===UID,liked=myChat().likes.includes(p.id),own=USER&&USER.isOwner&&USER.isOwner();
  return`<div class="post"><div class="ph"><span class="av">${esc((p.alias||"?")[0])}</span><b>${esc(p.alias)}${mine?" (du)":""}</b><small>${demo?"Exempel":ago(p.t)} · ${roomN(p.room)[2]} ${esc(roomN(p.room)[1])}</small></div><p>${esc(p.text)}</p>
  <div class="pa"><button class="${liked?"on":""}" ${demo?"disabled":`data-like="${esc(p.id)}"`} aria-label="Gilla">♥ ${p.likes||0}</button><button ${demo?"disabled":`data-sheet="thread" data-arg="${esc(p.id)}"`}>💬 ${(p.reps||[]).length||p.nrep||0}</button><span style="flex:1"></span>${demo?"":mine||own?xb("post",p.uid+"|"+p.id):`<button data-hide="${esc(p.id)}" class="lnk" style="padding:4px;color:var(--soft);font-size:13px">Dölj</button>`}</div></div>`}
function renderChats(){try{return renderChats_()}finally{segTop("c")}}
function renderChats_(){const me=myChat(),live=!!CHCOL&&!CHERR,P=live?allPosts().filter(p=>CROOM==="alla"||p.room===CROOM):[];
  if(live){const top=P.reduce((m,p)=>Math.max(m,p.uid!==UID?p.t||0:0),0);if(top)lsSet("babiskoll.chseen",Math.max(top,lsGet("babiskoll.chseen",0)));chatDot()}
  const demo=SAMPLE_POSTS.filter(x=>CROOM==="alla"||x[0]===CROOM).map(([room,text,likes,nrep],i)=>({id:"x"+i,room,text,likes,nrep,alias:ALIAS_A[i+2]+" "+ALIAS_B[i+3],t:0}));
  $("c").innerHTML=`<div class="sheet pintro" style="background:linear-gradient(150deg,color-mix(in srgb,var(--lav) 22%,var(--paper)),var(--glass))"><b class="head">Prata anonymt</b><p class="note" style="margin:0">Ställ frågor du inte vill ställa någon annanstans. Andra ser bara ditt påhittade namn: <b style="color:var(--ink)">${esc(me.alias)}</b>.</p><button class="lnk" data-act="realias">Byt namn</button></div>
  <div class="chips" style="flex-wrap:nowrap;overflow-x:auto;scrollbar-width:none;padding:2px 2px 4px">${ROOMS.map(([k,n,em])=>`<button class="chip ${CROOM===k?"on":""}" data-room="${k}" style="flex:none">${em} ${esc(n)}</button>`).join("")}</div>
  ${live?`<button class="btn w" data-sheet="post">Skriv ett inlägg</button>${P.length?P.map(p=>postCard(p)).join(""):`<div class="sheet"><p class="note" style="margin:0">Inga inlägg här än. Bli först!</p></div>`}`
  :`<div class="sheet"><p class="note" style="margin:0">${CHERR?"Chattarna kunde inte laddas just nu.":"Chattarna fungerar när Bäbiskoll är öppen i Claude. Här är exempel på hur det ser ut."}</p></div>${demo.map(p=>postCard(p,1)).join("")}`}
  <p class="disc" style="text-align:center">Skriv inte namn, adresser eller annat som kan avslöja vem du eller andra är. Chattarna ersätter inte vården.</p>`}
function chatDot(){const seen=lsGet("babiskoll.chseen",0),n=Object.entries(CHATS).some(([u,d])=>u!==UID&&d.posts.some(p=>p&&p.t>seen));$("nav_cd").hidden=!n||TAB==="c"}
function sheetPost(){if(!CHCOL)return`<b>Hemliga chattar</b><p>Chattarna fungerar när Bäbiskoll är öppen i Claude.</p><div class="mact"><button class="btn w" data-act="close">Okej</button></div>`;
  const r=CROOM==="alla"?(D.cfg.mode==="preg"?"gravid":D.cfg.mode==="baby"?"bebis":D.cfg.mode==="ttc"?"ttc":"mens"):CROOM;
  return`<b>Nytt inlägg</b><p>Du skriver som <b>${esc(myChat().alias)}</b>.</p><div class="chips" id="po_r">${ROOMS.slice(1).map(([k,n,em])=>`<button class="chip ${k===r?"on":""}" data-por="${k}">${em} ${esc(n)}</button>`).join("")}</div><div class="form"><textarea id="po_t" maxlength="600" placeholder="Vad undrar du över?"></textarea></div><p class="disc">Skriv inte sådant som kan avslöja vem du är.</p><div class="mact"><button class="btn out" data-act="close">Avbryt</button><button class="btn" data-act="sendPost">Publicera</button></div>`}
function sheetThread(id){THR=id;const p=allPosts().find(x=>x.id===id);if(!p)return`<b>Inlägget finns inte längre</b><div class="mact"><button class="btn w" data-act="close">Stäng</button></div>`;
  return`${postCard(p)}<div class="lbl" style="margin:8px 0 4px">${p.reps.length?p.reps.length+" svar":"Inga svar än"}</div>${p.reps.map(r=>`<div class="hdx"><span><b>${esc(r.alias)}${r.uid===UID?" (du)":""}</b><small style="color:var(--ink);font-size:15px">${esc(r.text)}</small><small>${ago(r.t)}</small></span><span></span>${r.uid===UID||USER&&USER.isOwner&&USER.isOwner()?xb("reply",r.uid+"|"+r.id):"<span></span>"}</div>`).join("")}
  <div class="inl" style="margin-top:10px"><input id="re_t" maxlength="400" placeholder="Svara som ${esc(myChat().alias)}" autocomplete="off"><button class="btn" data-act="sendReply" data-arg="${esc(id)}" style="min-height:46px">Svara</button></div>`}
document.addEventListener("click",e=>{const r=e.target.closest("[data-room]");if(r){CROOM=r.dataset.room;renderChats();return}
  const pr=e.target.closest("[data-por]");if(pr){pr.parentNode.querySelectorAll("[data-por]").forEach(b=>b.classList.toggle("on",b===pr));return}
  const l=e.target.closest("[data-like]");if(l){const me=myChat(),id=l.dataset.like;me.likes=me.likes.includes(id)?me.likes.filter(x=>x!==id):[...me.likes,id].slice(-500);saveMine();l.classList.toggle("on");return}
  const h=e.target.closest("[data-hide]");if(h){lsSet("babiskoll.hidden",[...lsGet("babiskoll.hidden",[]),h.dataset.hide]);toast("Inlägget är dolt för dig","info");renderChats()}});
async function chDelete(kind,ref){const[u,id]=ref.split("|"),k=kind==="post"?"posts":"replies";if(u===UID){const me=myChat();me[k]=me[k].filter(x=>x.id!==id);if(kind==="post")me.replies=me.replies.filter(r=>r.to!==id);await saveMine()}
  else if(USER&&USER.isOwner&&USER.isOwner()&&CHATS[u]){const d={...CHATS[u]};d[k]=d[k].filter(x=>x.id!==id);try{await CHCOL.doc(u).set({...d,ts:Date.now()})}catch(e){toast("Kunde inte ta bort","bad")}}
  if(SHK==="thread"&&THR)openSheet(sheetThread(THR),"thread")}
DEL.post=ref=>chDelete("post",ref);DEL.reply=ref=>chDelete("reply",ref);
Object.assign(ACT,{realias(){const m=myChat();m.alias=newAlias();if(CHCOL)saveMine();renderChats();toast("Ditt nya namn: "+m.alias,"ok")},
  async sendPost(){const t=$("po_t").value.trim(),r=($("po_r").querySelector(".on")||{}).dataset;if(t.length<3){toast("Skriv lite mer","warn");return}const me=myChat();me.posts=[...me.posts,{id:uid(),room:r?r.por:"kropp",t:Date.now(),text:t.slice(0,600)}].slice(-60);if(await saveMine()){closeSheet();toast("Publicerat anonymt","save")}},
  async sendReply(id){const i=$("re_t"),t=i.value.trim();if(t.length<2)return;const me=myChat();me.replies=[...me.replies,{id:uid(),to:id,t:Date.now(),text:t.slice(0,400)}].slice(-200);i.value="";if(await saveMine())toast("Svar skickat","save")}});
