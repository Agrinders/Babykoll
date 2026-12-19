const ACT={
  close:closeSheet,
  perStart(){const T=today(),v=day(T,true);if(v.flow){toast("Mensen är redan loggad idag","info");return}v.flow=2;persist("days");compute();toast("Mensen loggad · Prognosen är uppdaterad","per");render()},
  editPer(){EDIT=true;SEL=null;go("k")},
  editToggle(){EDIT=!EDIT;if(!EDIT)toast("Mensdagar sparade · Prognosen är uppdaterad","per");renderCal()},
  calToday(){CM=null;SEL=today();renderCal()},
  pill(){const v=day(today(),true);v.pill=!v.pill;cleanDay(today());persist("days");if(v.pill)toast("P-pillret avbockat","pill");render()},
  goKick(){go("g")},
  iAmPreg(){const L=ST.last;setMode("preg",L?addD(L.s,280):"")},
  born(){setMode("baby",today())},
  saveSetup,
  mfStart(){KICK={s:Date.now()};renderG()},
  mfOk(){if(!KICK)return;D.preg.kicks.push({id:uid(),t:KICK.s,dur:Date.now()-KICK.s,ok:true});KICK=null;persist("preg");toast("Sparat · Som vanligt","baby");render()},
  async mfDiff(){if(KICK){D.preg.kicks.push({id:uid(),t:KICK.s,dur:Date.now()-KICK.s,ok:false});KICK=null;persist("preg");render()}ACT.mfAlarm()},
  async mfAlarm(){toast("Ring förlossningen nu · Vänta inte till i morgon, även om det är natt","bad",12000);await ask("Ring förlossningen nu","När rörelserna känns färre, svagare eller annorlunda ska du alltid ringa förlossningen direkt – även på natten. Numret finns i din journal eller på 1177. Vid akut fara: 112.","Jag förstår")},
  con(){if(!CON){CON=Date.now();renderG();return}D.preg.cons.push({id:uid(),s:CON,e:Date.now()});CON=null;persist("preg");
    const L=D.preg.cons.filter(c=>Date.now()-c.s<36e5);if(L.length>=4){const iv=[];for(let i=1;i<L.length;i++)iv.push(L[i].s-L[i-1].s);if(avg(iv)<=5*6e4&&avg(L.map(c=>c.e-c.s))>=45e3)toast("Värkarna är täta och regelbundna · Ring förlossningen och berätta hur det känns – ring alltid innan du åker in","warn",9000)}render()},
  addAppt(){openSheetKind("appt")},
  saveAppt(){const n=$("ap_n").value.trim(),d=$("ap_d").value;if(!n||!d){toast("Fyll i vad och datum","warn");return}D.preg.appts.push({id:uid(),n,d,t:$("ap_t").value||""});persist("preg");toast(n+" inlagt · "+fmtD(d),"ok");closeSheet();render()},
  addBag(){const i=$("bag_n"),n=i.value.trim();if(!n)return;D.preg.bag.push({id:uid(),n,on:false});persist("preg");render();$("bag_n").focus()},
  feedL(){startRun("L")},feedR(){startRun("R")},sleep(){startRun("S")},
  bottle(){openSheetKind("bottle")},diaper(){openSheetKind("diaper")},growth(){openSheetKind("growth")},
  saveBottle(){const ml=+$("st_ml").dataset.v,t=$("sh_b").querySelector("[data-bt].on").dataset.bt;lsSet("babiskoll.ml",ml);D.baby.feeds.push({id:uid(),t:Date.now(),type:t,ml:t==="B"?ml:0});persist("baby");toast(t==="B"?"Flaska "+ml+" ml sparad":"Fast föda sparad","baby");closeSheet();render()},
  saveGrowth(){const d=$("gr_d").value,w=num($("gr_w").value),l=num($("gr_l").value);if(!d||(!w&&!l)){toast("Fyll i vikt eller längd","warn");return}if(w&&w<500){toast("Ange vikten i gram, t.ex. 4350","warn");return}D.baby.growth.push({id:uid(),d,w:w||0,l:l||0});persist("baby");toast("Mätning sparad","baby");closeSheet();render()},
  saveNotif(){if($("st_f"))D.cfg.rem.feedH=+$("st_f").dataset.v;persist("cfg");closeSheet();toast("Påminnelser sparade","ok");checkRem()},
  pillOn(){D.cfg.pill.on=!D.cfg.pill.on;persist("cfg");openSheet(sheetPill(),"pill");render()},
  savePill(){const t=$("pl_t");if(t&&t.value)D.cfg.pill.time=t.value;persist("cfg");closeSheet();if(D.cfg.pill.on)toast("P-pillerpåminnelse kl "+D.cfg.pill.time,"pill");render()},
  async copyRep(){try{await navigator.clipboard.writeText(reportText());toast("Rapporten är kopierad · Klistra in i ett mejl eller meddelande","ok")}catch(e){const r=document.createRange();r.selectNodeContents($("rep"));const s=getSelection();s.removeAllRanges();s.addRange(r);toast("Markerad · Kopiera med telefonens meny","info")}},
  async copyData(){try{await navigator.clipboard.writeText(JSON.stringify(D));toast("Kopia kopierad · Spara den på ett säkert ställe","ok")}catch(e){toast("Kunde inte kopiera","bad")}},
  importData(){importText($("im_t").value)},
  _importOld(){try{const v=JSON.parse($("im_t").value),def=defaults();if(!v||!v.cfg||!v.days)throw 0;KEYS.forEach(k=>{if(v[k]){D[k]=merge(def[k],v[k]);persist(k)}});closeSheet();render();toast("Återställt","ok")}catch(e){toast("Det där ser inte ut som en kopia från Bäbiskoll","bad")}},
  async clearEx(){if(!await ask("Börja om?","Exempeldatan tas bort så att du kan börja logga på riktigt.","Ta bort"))return;wipeAll(true)},
  async wipe(){if(!await ask("Radera allt?","Alla loggar, inställningar och listor raderas. Det går inte att ångra.","Radera"))return;wipeAll(false)},
  pinSet(){const a=$("pn1").value,b=$("pn2").value;if(!/^\d{4}$/.test(a)){toast("Koden ska vara fyra siffror","warn");return}if(a!==b){toast("Koderna är inte lika","warn");return}lsSet("babiskoll.pin",hashPin(a));closeSheet();toast("PIN-lås påslaget · Gäller på den här enheten","ok")},
  pinOff(){lsSet("babiskoll.pin","");closeSheet();toast("PIN-lås avstängt","ok")},
  chatClear(){CHAT=[];renderAsk()}};
function wipeAll(keepLook){const c=D.cfg,def=defaults();D=def;if(keepLook){["theme","sound","click","toasts"].forEach(k=>D.cfg[k]=c[k]);D.cfg.started=false}KEYS.forEach(persist);closeSheet();CM=null;SEL=null;render();go("h");welcome()}
const hashPin=s=>{let h=5381;for(const ch of "bk:"+s)h=(h*33^ch.charCodeAt(0))>>>0;return h.toString(36)};
document.addEventListener("click",e=>{
  const a=e.target.closest("[data-act]");if(a&&ACT[a.dataset.act]){ACT[a.dataset.act](a.dataset.arg,a);return}
  const s=e.target.closest("[data-sheet]");if(s){openSheetKind(s.dataset.sheet,s.dataset.arg);return}
  const g=e.target.closest("[data-go]");if(g){closeDrawer();closeSheet();let t=g.dataset.go;if(g.closest("nav")&&LASTSEG[t])t=LASTSEG[t];go(t);return}
  const ar=e.target.closest("[data-art]");if(ar){openSheetKind("art",ar.dataset.art);return}
  const md=e.target.closest("[data-mode]");if(md){closeSheet();closeDrawer();if(md.dataset.mode!==D.cfg.mode){const L=ST.last;setMode(md.dataset.mode,md.dataset.mode==="preg"&&!D.cfg.due&&L&&diffD(L.s,today())<300?addD(L.s,280):null)}return}
  const r=e.target.closest("[data-rem]");if(r){const k=r.dataset.rem;D.cfg.rem[k]=!D.cfg.rem[k];r.classList.toggle("on",D.cfg.rem[k]);persist("cfg");bellDot();return}
  const tg=e.target.closest("[data-tog]");if(tg){const k=tg.dataset.tog;D.cfg[k]=!D.cfg[k];tg.classList.toggle("on",D.cfg[k]);persist("cfg");if(k!=="toasts"||D.cfg.toasts)toast(D.cfg[k]?"På":"Av","ok");return}
  const th=e.target.closest("[data-thm]");if(th){D.cfg.theme=th.dataset.thm;persist("cfg");applyTheme();th.parentNode.querySelectorAll("button").forEach(b=>b.classList.toggle("on",b===th));return}
  const bg=e.target.closest("[data-bag]");if(bg){const it=D.preg.bag.find(x=>x.id===bg.dataset.bag);if(it){it.on=!it.on;persist("preg");renderG();if(D.preg.bag.every(x=>x.on))toast("BB-väskan är packad! 🎒","win")}return}
  const bd=e.target.closest("[data-bd]");if(bd&&!bd.disabled){BDAY=addD(BDAY,+bd.dataset.bd);if(BDAY>today())BDAY=today();renderG();return}
  const bt=e.target.closest("[data-bt]");if(bt){bt.parentNode.querySelectorAll("button").forEach(b=>b.classList.toggle("on",b===bt));return}
  const di=e.target.closest("[data-dia]");if(di){D.baby.diapers.push({id:uid(),t:Date.now(),k:di.dataset.dia});persist("baby");closeSheet();toast("Blöja: "+DIAN[di.dataset.dia].toLowerCase(),"baby");render();return}
  const c2=e.target.closest("[data-cd2]");if(c2){SEL=c2.dataset.cd2;const t=dOf(SEL);CM={y:t.getFullYear(),m:t.getMonth()};go("k");return}});
document.addEventListener("keydown",e=>{if(e.key==="Enter"&&e.target.id==="bag_n"){e.preventDefault();ACT.addBag()}if(e.key==="Escape"){if($("dp").classList.contains("on"))closeDP();else if($("sh").classList.contains("on"))closeSheet();else if($("lg").classList.contains("on"))closeLog();else closeDrawer()}});
