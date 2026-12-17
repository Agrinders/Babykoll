/* Drawer */
const openDrawer=()=>{$("drawer").classList.add("on");$("scrim").classList.add("on")},closeDrawer=()=>{$("drawer").classList.remove("on");$("scrim").classList.remove("on")};
$("menu").onclick=()=>SUBV[TAB]?go(PREV):openDrawer();$("scrim").onclick=closeDrawer;
/* PIN lock: a privacy screen on this device. */
let PIN="";
function lockPaint(){$("lk_d").querySelectorAll("i").forEach((x,i)=>x.classList.toggle("on",i<PIN.length))}
$("lk_p").innerHTML=[1,2,3,4,5,6,7,8,9,"",0,"⌫"].map(k=>k===""?"<span></span>":`<button data-k="${k}" aria-label="${k==="⌫"?"Radera":k}">${k}</button>`).join("");
$("lk_p").addEventListener("click",e=>{const b=e.target.closest("[data-k]");if(!b)return;tick(b);const k=b.dataset.k;if(k==="⌫")PIN=PIN.slice(0,-1);else if(PIN.length<4)PIN+=k;lockPaint();
  if(PIN.length===4){if(hashPin(PIN)===lsGet("babiskoll.pin","")){$("lock").hidden=true;PIN="";chime("ok");setTimeout(checkRem,500)}else{$("lock").classList.remove("shake");void $("lock").offsetWidth;$("lock").classList.add("shake");chime("bad");try{navigator.vibrate&&navigator.vibrate([30,40,30])}catch(e){}setTimeout(()=>{PIN="";lockPaint()},350)}}});
$("lk_f").onclick=async()=>{if(await ask("Glömt koden?","Då behöver allt på den här enheten raderas och PIN-låset tas bort.","Radera och lås upp")){lsSet("babiskoll.pin","");$("lock").hidden=true;wipeAll(false)}};
/* Start */
loadLocal();applyTheme();
let startTab="h";try{const hs=location.hash.slice(1),hk=Object.keys(HASH).find(k=>HASH[k]===hs);if(hk)startTab=hk;else{const s=sessionStorage.getItem("babiskoll.tab");if(s&&HASH[s])startTab=s}}catch(e){}
window.addEventListener("hashchange",()=>{const hs=location.hash.slice(1),hk=Object.keys(HASH).find(k=>HASH[k]===hs)||"h";if(!$("st").hidden)closeStories();if($("sh").classList.contains("on"))closeSheet();if(hk!==TAB)go(hk,false,true)});
compute();go(startTab,true);render();
if(lsGet("babiskoll.pin",""))$("lock").hidden=false;
const hasClaude=typeof claude!=="undefined"&&claude&&typeof claude.use==="function";
if(!D.cfg.started)setTimeout(()=>{if(!D.cfg.started)welcome()},hasClaude?900:0);
setTimeout(checkRem,1200);setInterval(()=>{checkRem();if(TAB==="h"&&D.cfg.mode==="baby")renderHome()},6e4);
let lastDay=today();document.addEventListener("visibilitychange",()=>{if(document.hidden)return;if(today()!==lastDay){lastDay=today();CM=null;SEL=null;BDAY=null}render();checkRem()});
/* Private per-person storage when signed in, so the log follows you between devices. */
if(hasClaude){(async()=>{try{TTS=await claude.use("tts")}catch(e){TTS=null}})();(async()=>{try{DL=await claude.use("downloads")}catch(e){DL=null}})()}
if(hasClaude)(async()=>{try{const db=await claude.use("db"),u=await claude.use("user");if(!db||!u)return;DB=db;USER=u;const id=await u.id();if(!id)return;UID=id;chatStart();partnerStart();if(ANON)return;col=db.collection("data/users/"+id);let first=true;
  col.onSnapshot(s=>{if(ANON)return;let ch=false;const def=defaults();s.docs.forEach(d=>{const k=d.id,v=d.data();if(KEYS.includes(k)&&v&&(v.ts||0)>(D[k].ts||0)){D[k]=merge(def[k],v);lsSet("babiskoll."+k,D[k]);ch=true}});
    if(first){first=false;KEYS.forEach(k=>{if(D[k].ts&&!s.docs.some(d=>d.id===k&&(d.data().ts||0)>=D[k].ts))push(k)})}
    if(ch){if(D.cfg.started)$("wl").classList.remove("on");render();checkRem()}},()=>{})}catch(e){}})();
