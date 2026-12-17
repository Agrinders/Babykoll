/* Standalone app (GitHub Pages and the Android app): everything stays on this device.
   Features that need Claude (assistant, chats, partner sharing) are hidden here. */
if(SOLO){document.documentElement.classList.add("solo");if(INAPP)document.documentElement.classList.add("inapp");
  const _go=go;go=function(t,...a){if(t==="c"||t==="p"||t==="f")t="h";return _go(t,...a)};
  /* Saving files: the Android app saves to Downloads; a browser downloads the file. */
  DL={async save({filename,data}){const blob=data instanceof Blob?data:new Blob([data],{type:filename.endsWith(".ics")?"text/calendar":"text/plain"});
    if(window.BabiskollApp){const b64=await new Promise(r=>{const f=new FileReader();f.onload=()=>r(String(f.result).split(",")[1]);f.readAsDataURL(blob)});if(!window.BabiskollApp.saveFile(filename,blob.type||"application/octet-stream",b64))throw{code:"failed"};return}
    const u=URL.createObjectURL(blob),a=document.createElement("a");a.href=u;a.download=filename;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),4000)}};
}
/* Android back button: close what is open, then go back a page, and leave the app only from Idag. */
function appBack(){
  if(!$("st").hidden){closeStories();return true}
  if($("modal").classList.contains("on")){$("m_no").click();return true}
  if($("dp").classList.contains("on")){closeDP();return true}
  if($("sh").classList.contains("on")){closeSheet();return true}
  if($("lg").classList.contains("on")){closeLog();return true}
  if($("drawer").classList.contains("on")){closeDrawer();return true}
  if($("wl").classList.contains("on"))return false;
  if(SUBV[TAB]){go(PREV||"h");return true}
  if(TAB!=="h"){go("h");return true}
  return false}
/* New version: compare this build with the published one when the app comes back into view and every 15 minutes. */
function checkUpdate(){if(!SOLO||!navigator.onLine)return;
  const url=INAPP?"https://raw.githubusercontent.com/Agrinders/babiskoll/main/version.json":"version.json";
  fetch(url+"?t="+Date.now(),{cache:"no-store"}).then(r=>r.ok?r.json():null).then(v=>{if(!v||!v.build||v.build===BUILD||document.querySelector(".toast.upd"))return;
    const t=toast(INAPP?"Ny version finns · Hämta den nya appen och installera den över den gamla. Din data ligger kvar.":"Ny version finns","info",15000);if(!t)return;t.classList.add("upd");
    const b=document.createElement("button");b.className="tbtn";b.textContent=INAPP?"Hämta":"Uppdatera";b.onclick=e=>{e.stopPropagation();if(INAPP)location.href="https://github.com/Agrinders/babiskoll/releases/latest/download/babiskoll.apk";else location.reload()};t.appendChild(b)}).catch(()=>{})}
if(SOLO&&typeof BUILD!=="undefined"&&BUILD!=="dev"){setTimeout(checkUpdate,4000);setInterval(checkUpdate,15*6e4);document.addEventListener("visibilitychange",()=>{if(!document.hidden)checkUpdate()})}
if(SOLO&&!INAPP&&"serviceWorker" in navigator&&location.protocol==="https:")navigator.serviceWorker.register("sw.js").catch(()=>{});
/* Android app: give the status bar the app's background so it blends in, in light and dark. */
function paintBars(){if(!window.BabiskollApp||!window.BabiskollApp.setBars)return;const c=getComputedStyle(document.body).backgroundColor,m=c.match(/\d+(\.\d+)?/g);if(!m)return;const[r,g,b]=m.map(Number),hex="#"+[r,g,b].map(x=>Math.round(x).toString(16).padStart(2,"0")).join("");window.BabiskollApp.setBars(hex,(r*299+g*587+b*114)/1000>150)}
if(INAPP){const _at=applyTheme;applyTheme=function(){_at();requestAnimationFrame(paintBars)};try{matchMedia("(prefers-color-scheme: dark)").addEventListener("change",()=>requestAnimationFrame(paintBars))}catch(e){}}
