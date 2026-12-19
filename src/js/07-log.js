/* The day log: a bottom sheet where every tap saves at once, like the lists in kronkoll. */
let LD=null;
const drop='<path d="M12 3.5s6 6.6 6 11a6 6 0 0 1-12 0c0-4.4 6-11 6-11z"/>';
/* The day log shows the most used choices first; "Visa hela loggen" shows the rest. Anything you have picked always shows. */
const LGTOP=8;
function grp(k,list,multi,cl){const v=(D.days.d[LD]||{})[k],sel=id=>multi?(v||[]).includes(id):v===id;return`<div class="chips" data-g="${k}">${list.map(([id,n],i)=>`<button class="chip ${cl||""} ${sel(id)?"on":""} ${i>=LGTOP&&!sel(id)?"lx":""}" data-lt="${k}" data-v="${id}" ${multi?"data-multi":""}>${esc(n)}</button>`).join("")}</div>`}
function openLog(d){LD=d;paintLog();$("lg").classList.add("on")}
function paintLog(){const lb=$("lg_b");if($("lg").classList.contains("on"))lb.style.minHeight=Math.min(lb.offsetHeight,innerHeight-24)+"px";else lb.style.minHeight="";const d=LD,v=D.days.d[d]||{},T=today(),m=D.cfg.mode,cyc=m==="cycle"||m==="ttc",w=v.water||0;
  $("lg_b").innerHTML=`${shTop()}<div class="gnav"><button data-ld="-1" aria-label="Föregående dag">‹</button><span>${d===T?"Idag":fmtDL(d)}</span><button data-ld="1" aria-label="Nästa dag" ${d>=T?"disabled style='opacity:.3'":""}>›</button></div>
  <div class="lsec"><span class="lbl">${ico(drop)}${m==="preg"?"Blödning":"Mens"}</span><div class="seg" data-g="flow" style="grid-auto-columns:1fr">${FLOW.map((n,i)=>`<button class="${(v.flow||0)===i?"on":""}" data-lt="flow" data-v="${i}" style="font-size:12.5px">${n.replace("Mycket kraftig","Mycket")}</button>`).join("")}</div></div>
  <div class="lsec"><span class="lbl">${ico('<circle cx="12" cy="12" r="8.5"/><path d="M8.5 14.5s1.3 1.8 3.5 1.8 3.5-1.8 3.5-1.8M9 10h.01M15 10h.01"/>')}Humör</span>${grp("mood",MOOD,1,"l")}</div>
  <div class="lsec"><span class="lbl">${ico('<path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z"/>')}Symtom</span>${grp("sym",m==="preg"?SYM.concat(SYMP):SYM,1)}</div>
  <div class="lsec ${v.dis?"":"lx"}"><span class="lbl">${ico('<path d="M12 5c-3 4-5 6.5-5 9a5 5 0 0 0 10 0c0-2.5-2-5-5-9z"/>')}Flytningar</span>${grp("dis",DIS,0,"f")}</div>
  <div class="lsec ${v.sex?"":"lx"}"><span class="lbl">${ico('<path d="M8 12a4 4 0 1 0 8 0 4 4 0 0 0-8 0M12 4v4M12 16v4"/>')}Sex</span>${grp("sex",SEX,0,"p")}</div>
  ${cyc?`<div class="lsec ${(v.ovu||m==="ttc")?"":"lx"}"><span class="lbl">${ico('<rect x="9" y="3" width="6" height="18" rx="2"/><path d="M9 9h6"/>')}Ägglossningstest</span><div class="seg" data-g="ovu">${[["","Inget"],["neg","Negativt"],["pos","Positivt"]].map(([k,n])=>`<button class="${(v.ovu||"")===k?"on":""}" data-lt="ovu" data-v="${k}">${n}</button>`).join("")}</div></div>
  <div class="lsec ${(v.preg||m==="ttc")?"":"lx"}"><span class="lbl">${ico('<rect x="9" y="3" width="6" height="18" rx="2"/><path d="M11 8v3M13 8v3"/>')}Graviditetstest</span><div class="seg" data-g="preg">${[["","Inget"],["neg","Neg."],["weak","Svagt +"],["pos","Positivt"]].map(([k,n])=>`<button class="${(v.preg||"")===k?"on":""}" data-lt="preg" data-v="${k}">${n}</button>`).join("")}</div></div>
  <div class="lsec ${(v.temp||m==="ttc")?"":"lx"}"><span class="lbl">${ico('<path d="M10 14.5V5a2 2 0 1 1 4 0v9.5a4 4 0 1 1-4 0z"/>')}Morgontemperatur</span><div class="inl"><input id="lg_t" inputmode="decimal" placeholder="t.ex. 36,55" value="${v.temp?fmtN(v.temp,2):""}"><span>°C</span></div></div>`:""}
  ${D.cfg.pill.on&&m!=="preg"?`<div class="lsec"><div class="set"><span>💊 P-piller taget</span><button class="sw ${v.pill?"on":""}" data-lt="pill" data-v="1" aria-label="P-piller taget"></button></div></div>`:""}
  <div class="lsec ${w?"":"lx"}"><span class="lbl">${ico('<path d="M7 3.5h10l-1.5 17h-7z"/><path d="M7.5 8.5h9"/>')}Vatten <span style="font-weight:600;color:var(--soft)" id="lg_wn">${w} glas</span></span><div class="water" data-g="water">${Array.from({length:10},(_,i)=>`<button data-water="${i+1}" class="${i<w?"on":""}" aria-label="${i+1} glas"><svg viewBox="0 0 24 30"><path d="M3 3h18l-2.4 23.5a1.5 1.5 0 0 1-1.5 1.5H6.9a1.5 1.5 0 0 1-1.5-1.5z"/></svg></button>`).join("")}</div></div>
  <div class="lsec ${v.sleep?"":"lx"}"><span class="lbl">${ico('<path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5z"/>')}Sömn</span><div class="stp"><button data-sl="-.5" aria-label="Mindre sömn">−</button><output id="lg_s">${v.sleep?fmtN(v.sleep)+" h":"–"}</output><button data-sl=".5" aria-label="Mer sömn">+</button></div></div>
  <div class="lsec ${v.w?"":"lx"}"><span class="lbl">${ico('<path d="M5 19.5h14M7 16.5 12 5l5 11.5"/>')}Vikt</span><div class="inl"><input id="lg_w" inputmode="decimal" placeholder="kg" value="${v.w?fmtN(v.w):""}"><span>kg</span></div></div>
  <div class="lsec ${v.note?"":"lx"} form"><span class="lbl">${ico('<path d="M5 19.5h4l10-10-4-4-10 10z"/>')}Anteckning</span><textarea id="lg_n" maxlength="500" placeholder="Hur mår du?">${esc(v.note||"")}</textarea></div>
  <button class="lnk lgall" data-lgall>${LGALL?"Visa mindre":"Visa hela loggen"}</button>
  <div class="mact"><button class="btn w" id="lg_ok">Klar</button></div>`;$("lg_b").classList.toggle("lgc",!LGALL)}
function setLog(k,val){const v=day(LD,true);v[k]=val;cleanDay(LD);persist("days");render()}
function closeLog(){if(!LD)return;const v=D.days.d[LD]||{},t=num($("lg_t")?.value),w=num($("lg_w").value),n=$("lg_n").value.trim(),V=day(LD,true);
  if(t!=null&&(t<34||t>42)){toast("Temperaturen ser fel ut · Ange den i °C, t.ex. 36,55","warn");return}
  V.temp=t;V.w=w;V.note=n;cleanDay(LD);persist("days");$("lg").classList.remove("on");const any=Object.keys(D.days.d[LD]||{}).length;if(any)toast(LD===today()?"Dagen är loggad":"Sparat för "+fmtD(LD),"save");LD=null;render()}
document.addEventListener("click",e=>{
  const l=e.target.closest("[data-log]");if(l){openLog(l.dataset.log);return}
  if(!LD)return;
  const b=e.target.closest("[data-lt]");if(b){const k=b.dataset.lt,v=day(LD,true);let val=b.dataset.v;
    if(k==="flow"){val=+val;v.flow=val}else if(k==="pill"){v.pill=!v.pill;b.classList.toggle("on",v.pill)}
    else if(b.hasAttribute("data-multi")){const a=v[k]||[];v[k]=a.includes(val)?a.filter(x=>x!==val):[...a,val];b.classList.toggle("on")}
    else{v[k]=v[k]===val&&k!=="ovu"&&k!=="preg"?"":val}
    if(!b.hasAttribute("data-multi")&&k!=="pill")b.closest("[data-g]").querySelectorAll("[data-lt]").forEach(x=>x.classList.toggle("on",k==="flow"?+x.dataset.v===(v.flow||0):x.dataset.v===(v[k]||"")));
    cleanDay(LD);persist("days");render();
    if(k==="flow"&&val>0&&D.cfg.mode!=="preg"){const P=periods(),p=P.find(p=>p.s<=LD&&p.e>=LD);if(p&&p.s===LD&&p.e===LD)toast("Mensen loggad · Prognosen är uppdaterad","per")}
    if(k==="ovu"&&val==="pos")toast("Positivt ägglossningstest · Ägglossning väntas inom ett dygn","fer");
    if(k==="preg"&&(val==="pos"||val==="weak"))setTimeout(async()=>{if(await ask("Grattis! 🎉","Vill du byta till graviditetsläget? Beräknat förlossningsdatum räknas fram från din senaste mens.","Ja, byt läge")){const L=ST.last;setMode("preg",L?addD(L.s,280):"");$("lg").classList.remove("on");LD=null}},250);
    return}
  const w=e.target.closest("[data-water]");if(w){const v=day(LD,true),n=+w.dataset.water;v.water=v.water===n?n-1:n;$("lg_wn").textContent=v.water+" glas";w.parentNode.querySelectorAll("button").forEach((x,i)=>x.classList.toggle("on",i<v.water));cleanDay(LD);persist("days");return}
  const s=e.target.closest("[data-sl]");if(s){const v=day(LD,true);v.sleep=Math.max(0,Math.min(16,(v.sleep||7)+ +s.dataset.sl));$("lg_s").textContent=fmtN(v.sleep)+" h";cleanDay(LD);persist("days");return}
  const n=e.target.closest("[data-ld]");if(n&&!n.disabled){const t=num($("lg_t")?.value),V=day(LD,true);if(t!=null&&t>=34&&t<=42)V.temp=t;V.w=num($("lg_w").value);V.note=$("lg_n").value.trim();cleanDay(LD);persist("days");LD=addD(LD,+n.dataset.ld);if(LD>today())LD=today();paintLog();return}
  if(e.target.id==="lg_ok")closeLog()});
$("lg").addEventListener("click",e=>{if(e.target===$("lg"))closeLog()});

document.addEventListener("click",e=>{const b=e.target.closest("[data-lgall]");if(!b)return;LGALL=!LGALL;$("lg_b").classList.toggle("lgc",!LGALL);b.textContent=LGALL?"Visa mindre":"Visa hela loggen";$("lg_b").style.minHeight=""});
