/* Ending a pregnancy in the app, gently. Reached from "Ändra" in the Graviditet tab and from the pregnancy settings.
   A born baby moves you to Bebis. A loss moves you away from pregnancy content without celebrations; nothing is deleted. */
let EPW=null;
function sheetEndPreg(){
  if(EPW==="born")return`<b>Grattis!</b><p>Fyll i när bebisen föddes, så följer Bäbiskoll bebisen från och med nu.</p><div class="form"><label for="ep_n">Namn eller smeknamn</label><input id="ep_n" maxlength="30" autocomplete="off"><label for="ep_b">Födelsedag</label>${dbtn("ep_b",today())}</div><div class="mact"><button class="btn out" data-ep="">Tillbaka</button><button class="btn" data-act="epBorn">Följ bebisen</button></div>`;
  if(EPW==="loss")return`<b>Vi är så ledsna</b><p>Det du går igenom är tungt, och alla reagerar olika. Ta den tid du behöver.</p>
    <p>Bäbiskoll slutar visa graviditetsveckor och påminnelser om graviditeten. Det du har loggat finns kvar, och du kan läsa det när du vill.</p>
    <div class="form"><label>Vad vill du göra nu?</label></div>
    <button class="wopt" data-act="epLoss" data-arg="cycle"><span class="em">${modeImg("cycle")}</span><span><strong>Följa min cykel</strong><small>Mensen kommer oftast tillbaka inom 4–8 veckor</small></span></button>
    <button class="wopt" data-act="epLoss" data-arg="ttc"><span class="em">${modeImg("ttc")}</span><span><strong>Försöka bli gravid igen</strong><small>När det känns rätt för dig</small></span></button>
    <button class="wopt" data-act="epLoss" data-arg="rest"><span class="em">${img("lib/tea","🫖")}</span><span><strong>Bara pausa</strong><small>Inga prognoser eller påminnelser just nu</small></span></button>
    <p class="note">Kontakta vården direkt vid kraftig blödning, feber, illaluktande flytningar eller stark smärta. Ring 1177 om du är osäker. Spädbarnsfonden har stöd för dig som förlorat ett barn under graviditeten.</p>
    <button class="lnk" data-ep="" style="display:block;margin:6px auto 0">‹ Tillbaka</button>`;
  return`<b>Avsluta graviditeten i appen</b><p>Välj det som stämmer. Inget du loggat raderas.</p>
    <button class="wopt" data-ep="born"><span class="em">${modeImg("baby")}</span><span><strong>Bebisen är född</strong><small>Fortsätt med att följa bebisen</small></span></button>
    <button class="wopt" data-ep="loss"><span class="em">${img("lib/rose","🌹")}</span><span><strong>Graviditeten tog slut</strong><small>Missfall eller avbruten graviditet</small></span></button>
    <button class="lnk" data-close style="display:block;margin:6px auto 0">Avbryt</button>`}
document.addEventListener("click",e=>{const b=e.target.closest("[data-ep]");if(!b)return;EPW=b.dataset.ep||null;openSheet(sheetEndPreg(),"endpreg")});
Object.assign(ACT,{
  epBorn(){const n=$("ep_n").value.trim(),d=$("ep_b").value||today();D.preg.ended={d:today(),why:"born",due:D.cfg.due};persist("preg");EPW=null;closeSheet();setMode("baby");addBaby(n,d)},
  epLoss(_,el){const to=el.dataset.arg;D.preg.ended={d:today(),why:"loss",due:D.cfg.due};persist("preg");D.cfg.due="";EPW=null;
    if(to==="rest"){D.cfg.rest=true;D.cfg.toasts=D.cfg.toasts}else D.cfg.rest=false;
    persist("cfg");closeSheet();setMode(to==="rest"?"cycle":to);document.querySelectorAll("#toasts .toast").forEach(dropToast)}});
Object.assign(ACT,{unrest(){D.cfg.rest=false;persist("cfg");render()}});
/* Picking another mode yourself ends a pause. */
{const _sm=setMode;setMode=function(m,due){if(D.cfg.rest&&m!=="cycle")D.cfg.rest=false;return _sm(m,due)}}
