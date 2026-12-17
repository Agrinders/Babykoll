/* Logg: one place to log feeds, diapers, sleep and anything else, see the day as a timeline,
   and set up your own schedules (fixed times, every N hours, or N hours after the last one). */
const LACT={feedL:["🤱","Amning vänster","feed"],feedR:["🤱","Amning höger","feed"],bottle:["🍼","Flaska","feed"],solid:["🥣","Mat","feed"],diaper:["🧷","Blöja","diaper"],sleep:["😴","Sömn","sleep"],
  pump:["🫙","Pumpning","pump"],med:["💊","Medicin","med"],bath:["🛁","Bad","bath"],tummy:["🤸","Magläge","tummy"],temp:["🌡️","Temperatur","temp"],vit:["🌿","Vitaminer","vit"],water:["💧","Vatten","water"],train:["🏃","Träning","train"]};
const GRP={feed:["🍼","Matning"],diaper:["🧷","Blöja"],sleep:["😴","Sömn"],pump:["🫙","Pumpning"],med:["💊","Medicin"],bath:["🛁","Bad"],tummy:["🤸","Magläge"],temp:["🌡️","Temperatur"],vit:["🌿","Vitaminer"],water:["💧","Vatten"],train:["🏃","Träning"]};
const CEMO=["⭐","🧴","🦷","🚶","🎵","📖","🧸","🍎","🩹","🧺","☀️","🫖"];
const isBaby=()=>D.cfg.mode==="baby",inMode=s=>!s.mode||s.mode===D.cfg.mode,mySched=()=>D.baby.sched.filter(inMode);
const gInfo=g=>{if(g&&g.startsWith("c:")){const t=D.baby.types.find(x=>x.id===g.slice(2));return t?[t.em,t.n]:["⭐","Egen"]}return GRP[g]||["•",g]};
function gridKeys(){return(isBaby()?["feedL","feedR","bottle","solid","diaper","sleep","pump","med","bath","tummy","temp"]:D.cfg.mode==="preg"?["water","vit","med","train","sleep"]:["water","vit","med","train"]).concat(D.baby.types.map(t=>"c:"+t.id))}
function groupsAvail(){return(isBaby()?["feed","diaper","sleep","pump","med","bath","tummy","temp"]:["vit","med","water","train","sleep"]).concat(D.baby.types.map(t=>"c:"+t.id))}
/* All entries of a day, newest first */
function entries(day){const B=D.baby,on=t=>isoOf(new Date(t))===day,E=[];
  B.feeds.forEach(f=>on(f.t)&&E.push({src:"feed",id:f.id,t:f.t,g:"feed",em:f.type==="B"?"🍼":f.type==="F"?"🥣":"🤱",n:FEEDN[f.type]||"Matning",v:f.ml?f.ml+" ml":f.min?f.min+" min":""}));
  B.diapers.forEach(f=>on(f.t)&&E.push({src:"diaper",id:f.id,t:f.t,g:"diaper",em:"🧷",n:"Blöja: "+DIAN[f.k].toLowerCase(),v:""}));
  B.sleeps.forEach(s=>on(s.s)&&E.push({src:"sleep",id:s.id,t:s.s,g:"sleep",em:"😴",n:"Sömn",v:s.e?dur(s.e-s.s):"pågår"}));
  B.other.forEach(o=>on(o.t)&&E.push({src:"other",id:o.id,t:o.t,g:o.k,em:gInfo(o.k)[0],n:o.n||gInfo(o.k)[1],v:o.v||"",note:o.note||""}));
  return E.sort((a,b)=>b.t-a.t)}
const groupTimes=(g,from,to)=>{const T=[];for(let d=from;d<=to;d=addD(d,1))entries(d).forEach(e=>{if(e.g===g)T.push(e.t)});return T.sort((a,b)=>a-b)};
function lastOf(g){let best=0;const B=D.baby;if(g==="feed")B.feeds.forEach(f=>best=Math.max(best,f.t));else if(g==="diaper")B.diapers.forEach(f=>best=Math.max(best,f.t));else if(g==="sleep")B.sleeps.forEach(s=>best=Math.max(best,s.s));else B.other.forEach(o=>{if(o.k===g)best=Math.max(best,o.t)});return best}
/* Schedules */
const at=(day,hhmm)=>{const[h,m]=hhmm.split(":").map(Number),d=dOf(day);d.setHours(h,m,0,0);return+d};
const dowOf=day=>(dOf(day).getDay()+6)%7;
function slotTimes(s){if(s.how==="times")return s.times.slice().sort();if(s.how==="every"){const out=[],[fh,fm]=s.from.split(":").map(Number),[th,tm]=s.to.split(":").map(Number);let a=fh*60+fm,b=th*60+tm;if(b<=a)b=24*60-1;for(let m=a;m<=b;m+=Math.round(s.every*60))out.push(pad(Math.floor(m/60))+":"+pad(m%60));return out}return[]}
function slotsFor(day){const out=[];mySched().forEach(s=>{if(!s.on||!s.days.includes(dowOf(day)))return;if(s.how==="after")return;const win=s.how==="every"?Math.min(90,s.every*30)*6e4:60*6e4;slotTimes(s).forEach(hh=>out.push({s,t:at(day,hh),hh,win}))});
  const used=new Set();out.sort((a,b)=>a.t-b.t).forEach(x=>{const T=groupTimes(x.s.g,addD(day,-1),addD(day,1));const m=T.find(t=>!used.has(x.s.id+t)&&t>=x.t-x.win&&t<=x.t+x.win*1.5);if(m!=null){used.add(x.s.id+m);x.done=m}});return out}
function afterDue(s){const l=lastOf(s.g);return l?l+s.every*36e5:null}
function schedRows(){const T=today(),now=Date.now(),L=slotsFor(T),A=mySched().filter(s=>s.on&&s.how==="after"&&s.days.includes(dowOf(T)));
  const row=(em,n,time,st,cls,btn)=>`<div class="sl ${cls}"><b>${time}</b><span><i>${em}</i>${esc(n)}</span><small>${st}</small>${btn||""}</div>`;
  let h=A.map(s=>{const d=afterDue(s),[em]=gInfo(s.g);if(!d)return row(em,s.n,"–","Logga en första gång så räknas nästa fram","",`<button class="mini" data-sdo="${s.id}">Klar</button>`);const late=now-d;return row(em,s.n,"ca "+hm(d),late>0?(late<36e5?"Dags nu":"Sedan "+dur(late)):"om "+dur(d-now)+" · "+fmtN(s.every)+" h efter senaste",late>0?"due":"",`<button class="mini" data-sdo="${s.id}">Klar</button>`)}).join("");
  h+=L.map(x=>{const[em]=gInfo(x.s.g);if(x.done)return row(em,x.s.n,x.hh,"✓ kl "+hm(x.done),"ok");const d=now-x.t;if(d>=-15*6e4&&d<=x.win)return row(em,x.s.n,x.hh,"Nu","due",`<button class="mini" data-sdo="${x.s.id}">Klar</button>`);if(d>x.win)return row(em,x.s.n,x.hh,"Inte loggad","miss",`<button class="mini out" data-sdo="${x.s.id}">Klar</button>`);return row(em,x.s.n,x.hh,"om "+dur(-d),"")}).join("");
  return h}
function logGroupNow(g,note){const t=Date.now();if(g==="feed")D.baby.feeds.push({id:uid(),t,type:"M"});else if(g==="diaper"){openSheetKind("diaper");return}else if(g==="sleep"){startRun("S");return}
  else{D.baby.other.push({id:uid(),t,k:g,note:note||""});if(g==="water"){const v=day(today(),true);v.water=(v.water||0)+1;persist("days")}}persist("baby");toast(gInfo(g)[1]+" loggad · kl "+hm(t),"save");render()}
/* The tab */
function renderLogg(){const T=today();if(!LDAY)LDAY=T;const r=D.baby.run,E=entries(LDAY),sch=mySched().length,rows=schedRows();
  const feeds=E.filter(e=>e.g==="feed").length,dia=E.filter(e=>e.g==="diaper").length,sl=D.baby.sleeps.filter(s=>isoOf(new Date(s.s))===LDAY).reduce((a,s)=>a+((s.e||Date.now())-s.s),0);
  const btn=k=>{const c=k.startsWith("c:"),[em,n]=c?gInfo(k):LACT[k],run=r&&({feedL:"L",feedR:"R",sleep:"S",tummy:"T"})[k]===r.k;return`<button class="qb ${run?"run":""}" data-la="${k}"><span class="em">${em}</span>${esc(run&&k==="sleep"?"Vaknade":n)}${run?`<small data-run="baby">${dur(Date.now()-r.s)}</small>`:""}</button>`};
  $("l").innerHTML=`${r?`<div class="sheet runc"><span class="em">${({L:"🤱",R:"🤱",S:"😴",T:"🤸"})[r.k]}</span><span><b>${RUNN[r.k]} pågår</b><small data-run="baby">${dur(Date.now()-r.s)}</small></span><button class="btn" data-act="stopRun">Stoppa</button></div>`:""}
  <div class="sheet"><b class="head">Logga</b><div class="qrow">${gridKeys().map(btn).join("")}<button class="qb" data-sheet="ctype"><span class="em">➕</span>Egen knapp</button></div><button class="lnk" data-sheet="logpast" style="display:block;margin:6px auto 0">Logga i efterhand</button></div>
  <div class="sheet"><div class="mhead" style="margin-bottom:4px"><b>Schema idag</b><button class="btn soft" data-sheet="scheds" style="width:auto;min-height:40px;padding:6px 14px;font-size:14px">${sch?"Hantera":"Nytt schema"}</button></div>
  ${rows||`<p class="note" style="margin:0">${sch?"Inget schemalagt idag.":"Lägg upp egna scheman – till exempel matning var tredje timme, D-droppar varje morgon eller läggdags kl 19."}</p>`}</div>
  <div class="sheet"><div class="gnav"><button data-ld2="-1" aria-label="Föregående dag">‹</button><span>${LDAY===T?"Idag":fmtDL(LDAY)}</span><button data-ld2="1" aria-label="Nästa dag" ${LDAY>=T?"disabled style='opacity:.3'":""}>›</button></div>
  ${isBaby()?`<div class="chips" style="justify-content:center;margin-bottom:6px"><span class="tag l">${feeds} måltider</span><span class="tag">${dia} blöjor</span><span class="tag f">${fmtN(sl/36e5)} h sömn</span></div>`:""}
  ${E.length?E.map(e=>`<div class="hdx lent" data-ent="${e.src}|${e.id}"><span><b>${e.em} ${esc(e.n)}</b><small>kl ${hm(e.t)}${e.note?" · "+esc(e.note):""}</small></span><span class="v">${esc(e.v)}</span>${xb(e.src,e.id)}</div>`).join(""):`<p class="note" style="margin:0">Inget loggat ${LDAY===T?"idag":"den här dagen"}.</p>`}</div>`}
function babyDay(){const T=today(),E=entries(T),lf=lastOf("feed");return`<div class="sheet"><b class="head">Idag</b><div class="tiles" style="grid-template-columns:repeat(3,minmax(0,1fr))"><div class="tile"><span class="lbl">Måltider</span><b>${E.filter(e=>e.g==="feed").length}</b></div><div class="tile"><span class="lbl">Blöjor</span><b>${E.filter(e=>e.g==="diaper").length}</b></div><div class="tile"><span class="lbl">Senaste mat</span><b style="font-size:19px">${lf?dur(Date.now()-lf):"–"}</b></div></div><button class="btn w" data-go="l" style="margin-top:12px">Öppna loggen</button></div>`}
document.addEventListener("click",e=>{const b=e.target.closest("[data-la]");if(b){la(b.dataset.la);return}
  const n=e.target.closest("[data-ld2]");if(n&&!n.disabled){LDAY=addD(LDAY,+n.dataset.ld2);if(LDAY>today())LDAY=today();renderLogg();return}
  const s=e.target.closest("[data-sdo]");if(s){const S=D.baby.sched.find(x=>x.id===s.dataset.sdo);if(S)logGroupNow(S.g);return}
  const en=e.target.closest("[data-ent]");if(en&&!e.target.closest(".x")){openSheetKind("entry",en.dataset.ent);return}});
function la(k){if(k.startsWith("c:")){logGroupNow(k);return}const run={feedL:"L",feedR:"R",sleep:"S",tummy:"T"}[k];if(run){startRun(run);return}
  if(k==="bottle"||k==="diaper"){openSheetKind(k);return}if(k==="solid"){D.baby.feeds.push({id:uid(),t:Date.now(),type:"F"});persist("baby");toast("Mat loggad","save");render();return}
  if(k==="pump"||k==="med"||k==="temp"){openSheetKind("lval",k);return}logGroupNow(LACT[k][2])}
/* Sheets: value, custom button, log afterwards, edit entry, schedules */
const MEDS=["D-droppar","Febernedsättande","Järn","Vitaminer"];
function sheetLval(k){const[em,n]=LACT[k];return`<b>${em} ${n}</b><div class="form">${k==="pump"?`<label for="lv_v">Mängd (ml)</label><input id="lv_v" inputmode="numeric" placeholder="t.ex. 90">`:k==="temp"?`<label for="lv_v">Temperatur (°C)</label><input id="lv_v" inputmode="decimal" placeholder="t.ex. 37,4">`:`<label for="lv_n">Vad?</label><input id="lv_n" list="lv_l" maxlength="40" placeholder="t.ex. D-droppar"><datalist id="lv_l">${MEDS.map(m=>`<option>${m}</option>`).join("")}</datalist>`}<label for="lv_note">Anteckning</label><input id="lv_note" maxlength="80" placeholder="Valfritt"></div>
  ${k==="pump"?`<div class="seg"><button class="on" data-lvs="Båda">Båda</button><button data-lvs="Vänster">Vänster</button><button data-lvs="Höger">Höger</button></div>`:""}${k==="temp"?`<p class="disc">Bebis under tre månader med 38 °C eller mer: kontakta vården direkt.</p>`:""}<div class="mact"><button class="btn out" data-act="close">Avbryt</button><button class="btn" data-act="saveLval" data-arg="${k}">Spara</button></div>`}
function sheetCtype(){return`<b>Egen knapp</b><p>Skapa en knapp för något du vill logga, till exempel tandborstning, promenad eller kräm.</p><div class="form"><label for="ct_n">Namn</label><input id="ct_n" maxlength="24" placeholder="t.ex. Promenad"></div><div class="chips" id="ct_e">${CEMO.map((m,i)=>`<button class="chip ${i?"":"on"}" data-cte="${m}" style="font-size:20px;padding:6px 10px">${m}</button>`).join("")}</div>
  ${D.baby.types.length?`<div class="lbl" style="margin-top:12px">Dina knappar</div>${D.baby.types.map(t=>`<div class="hdx"><span><b>${t.em} ${esc(t.n)}</b></span><span></span>${xb("ctype",t.id)}</div>`).join("")}`:""}<div class="mact"><button class="btn out" data-act="close">Stäng</button><button class="btn" data-act="saveCtype">Skapa</button></div>`}
function sheetLogpast(){const ks=gridKeys();if(!ks.includes(LPK))LPK=ks[0];const k=LPK,lab=k.startsWith("c:")?"":{feedL:"Minuter",feedR:"Minuter",bottle:"Milliliter",sleep:"Hur länge (minuter)",tummy:"Minuter",pump:"Milliliter",temp:"°C",med:"Vad?"}[k]||"";
  return`<b>Logga i efterhand</b><div class="chips">${ks.map(x=>{const[em,n]=x.startsWith("c:")?gInfo(x):LACT[x];return`<button class="chip ${x===k?"on":""}" data-lpk="${x}">${em} ${esc(n)}</button>`}).join("")}</div>
  <div class="form"><label for="lp_d">Datum</label>${dbtn("lp_d",LDAY||today())}<label for="lp_t">Klockslag</label><input id="lp_t" type="time" value="${hm(Date.now())}">${k==="diaper"?`<label>Vad?</label><div class="seg"><button class="on" data-lpd="wet">Kiss</button><button data-lpd="dirty">Bajs</button><button data-lpd="both">Båda</button></div>`:lab?`<label for="lp_v">${lab}</label><input id="lp_v" ${k==="med"?"":'inputmode="decimal"'} maxlength="40">`:""}<label for="lp_n">Anteckning</label><input id="lp_n" maxlength="80" placeholder="Valfritt"></div><div class="mact"><button class="btn out" data-act="close">Avbryt</button><button class="btn" data-act="saveLogpast">Spara</button></div>`}
function findEnt(ref){const[src,id]=ref.split("|"),B=D.baby,L={feed:B.feeds,diaper:B.diapers,sleep:B.sleeps,other:B.other}[src];return{src,id,o:L&&L.find(x=>x.id===id)}}
function sheetEntry(ref){const{src,o}=findEnt(ref);if(!o)return`<b>Finns inte längre</b><div class="mact"><button class="btn w" data-act="close">Stäng</button></div>`;const t=src==="sleep"?o.s:o.t,d=isoOf(new Date(t));
  const val=src==="feed"?(o.type==="B"?["Milliliter",o.ml||""]:o.type==="F"||o.type==="M"?null:["Minuter",o.min||""]):src==="sleep"?["Minuter",o.e?Math.round((o.e-o.s)/6e4):""]:src==="other"?["Värde",o.v||""]:null;
  return`<b>Ändra</b><div class="form"><label for="en_d">Datum</label>${dbtn("en_d",d)}<label for="en_t">Klockslag</label><input id="en_t" type="time" value="${hm(t)}">${val?`<label for="en_v">${val[0]}</label><input id="en_v" value="${esc(val[1])}" maxlength="30">`:""}${src==="other"?`<label for="en_n">Anteckning</label><input id="en_n" value="${esc(o.note||"")}" maxlength="80">`:""}</div><div class="mact"><button class="btn out" data-act="close">Avbryt</button><button class="btn" data-act="saveEntry" data-arg="${esc(ref)}">Spara</button></div>`}
const DAYN=["Mån","Tis","Ons","Tor","Fre","Lör","Sön"];
function schedDesc(s){const d=s.days.length===7?"alla dagar":s.days.length===5&&s.days.every(x=>x<5)?"vardagar":s.days.map(x=>DAYN[x].toLowerCase()).join(", ");return(s.how==="times"?"Kl "+s.times.slice().sort().join(", "):s.how==="every"?"Var "+fmtN(s.every)+":e timme "+s.from+"–"+s.to:fmtN(s.every)+" h efter senaste")+" · "+d}
const TPL=[["Matning var tredje timme","feed","after",{every:3}],["D-droppar på morgonen","med","times",{times:["09:00"]}],["Läggdags","sleep","times",{times:["19:00"]}],["Bad tre dagar i veckan","bath","times",{times:["18:30"],days:[0,2,4]}],["Magläge","tummy","every",{every:3,from:"08:00",to:"18:00"}]];
function sheetScheds(){const S=mySched();return`<b>Mina scheman</b><p>Bäbiskoll påminner dig med en notis när appen är öppen. Lägg schemat i telefonens kalender om du vill ha påminnelser även när den är stängd.</p>
  ${S.length?S.map(s=>`<div class="hdx"><button class="lrow" data-sed="${s.id}" style="padding:0"><span class="em" style="font-size:24px">${gInfo(s.g)[0]}</span><span><b>${esc(s.n)}</b><small>${esc(schedDesc(s))}</small></span></button><button class="sw ${s.on?"on":""}" data-son="${s.id}" aria-label="På/av"></button>${xb("sched",s.id)}</div>`).join(""):""}
  <button class="lnk" data-add data-sed="new">Nytt schema</button>${isBaby()?`<div class="lbl" style="margin-top:14px">Snabbmallar</div><div class="chips">${TPL.map((t,i)=>`<button class="chip" data-stpl="${i}">${gInfo(t[1])[0]} ${t[0]}</button>`).join("")}</div>`:""}<div class="mact"><button class="btn w" data-act="close">Klar</button></div>`}
function newSched(g){return{id:uid(),n:gInfo(g)[1],g,how:"times",times:["09:00"],every:3,from:"07:00",to:"21:00",days:[0,1,2,3,4,5,6],rem:true,on:true,mode:D.cfg.mode}}
function sheetSchedEdit(){const s=SED,G=groupsAvail();if(!G.includes(s.g))G.unshift(s.g);
  return`<b>${D.baby.sched.some(x=>x.id===s.id)?"Ändra schema":"Nytt schema"}</b><div class="form"><label for="se_n">Namn</label><input id="se_n" value="${esc(s.n)}" maxlength="40"></div>
  <div class="lbl" style="margin-top:12px">Vad?</div><div class="chips">${G.map(g=>`<button class="chip ${g===s.g?"on":""}" data-seg="${g}">${gInfo(g)[0]} ${esc(gInfo(g)[1])}</button>`).join("")}</div>
  <div class="lbl" style="margin-top:12px">När?</div><div class="seg">${[["times","Fasta tider"],["every","Intervall"],["after","Efter senaste"]].map(([k,n])=>`<button class="${s.how===k?"on":""}" data-seh="${k}" style="font-size:13.5px">${n}</button>`).join("")}</div>
  ${s.how==="times"?`<div class="chips">${s.times.slice().sort().map(t=>`<span class="chip on">${t}<button data-setx="${t}" aria-label="Ta bort ${t}" style="border:0;background:none;color:inherit;padding:0 0 0 4px;font-size:15px">✕</button></span>`).join("")}</div><div class="inl"><input id="se_t" type="time" value="12:00"><button class="btn soft" data-act="seAddT" style="min-height:46px">Lägg till tid</button></div>`
   :`<div class="set"><span>${s.how==="after"?"Timmar efter senaste":"Var"}</span><div class="stp"><button data-sev="-.5" aria-label="Kortare">−</button><output>${fmtN(s.every)} h</output><button data-sev=".5" aria-label="Längre">+</button></div></div>${s.how==="every"?`<div class="duo" style="gap:8px"><div class="form"><label for="se_f">Från</label><input id="se_f" type="time" value="${s.from}"></div><div class="form"><label for="se_to">Till</label><input id="se_to" type="time" value="${s.to}"></div></div>`:""}`}
  <div class="lbl" style="margin-top:12px">Dagar</div><div class="seg" style="gap:4px">${DAYN.map((n,i)=>`<button class="${s.days.includes(i)?"on":""}" data-sed2="${i}" style="font-size:12.5px;padding:2px">${n}</button>`).join("")}</div>
  <div class="set"><span>Påminn mig<small>Notis i appen när det är dags</small></span><button class="sw ${s.rem?"on":""}" data-act="seRem" aria-label="Påminn mig"></button></div>
  ${s.how!=="after"?`<button class="btn out w" data-act="seIcs" style="margin-top:10px">📅 Lägg i telefonens kalender</button>`:""}
  <div class="mact"><button class="btn out" data-act="seBack">Avbryt</button><button class="btn" data-act="seSave">Spara</button></div>`}
function seName(){const i=$("se_n");if(i&&SED)SED.n=i.value.trim()||gInfo(SED.g)[1];const f=$("se_f"),t=$("se_to");if(f&&f.value)SED.from=f.value;if(t&&t.value)SED.to=t.value}
const reSE=()=>{seName();openSheet(sheetSchedEdit(),"schedEdit")};
document.addEventListener("click",e=>{let b;
  if(b=e.target.closest("[data-sed]")){const id=b.dataset.sed,s=D.baby.sched.find(x=>x.id===id);SED=s?JSON.parse(JSON.stringify(s)):newSched(groupsAvail()[0]);openSheet(sheetSchedEdit(),"schedEdit");return}
  if(b=e.target.closest("[data-stpl]")){const[n,g,how,o]=TPL[+b.dataset.stpl];SED={...newSched(g),n,how,...o};if(!o.days)SED.days=[0,1,2,3,4,5,6];openSheet(sheetSchedEdit(),"schedEdit");return}
  if(b=e.target.closest("[data-son]")){const s=D.baby.sched.find(x=>x.id===b.dataset.son);if(s){s.on=!s.on;b.classList.toggle("on",s.on);persist("baby");render()}return}
  if(!SED)return;
  if(b=e.target.closest("[data-seg]")){const old=gInfo(SED.g)[1];seName();if(SED.n===old){SED.n=gInfo(b.dataset.seg)[1];$("se_n").value=SED.n}SED.g=b.dataset.seg;reSE();return}
  if(b=e.target.closest("[data-seh]")){SED.how=b.dataset.seh;reSE();return}
  if(b=e.target.closest("[data-setx]")){SED.times=SED.times.filter(t=>t!==b.dataset.setx);reSE();return}
  if(b=e.target.closest("[data-sev]")){SED.every=Math.max(.5,Math.min(24,SED.every+ +b.dataset.sev));reSE();return}
  if(b=e.target.closest("[data-sed2]")){const i=+b.dataset.sed2;SED.days=SED.days.includes(i)?SED.days.filter(x=>x!==i):[...SED.days,i].sort();reSE();return}
  if(b=e.target.closest("[data-lpk]")){LPK=b.dataset.lpk;openSheet(sheetLogpast(),"logpast");return}
  if(b=e.target.closest("[data-lpd],[data-lvs],[data-cte]")){b.parentNode.querySelectorAll("button").forEach(x=>x.classList.toggle("on",x===b))}});
document.addEventListener("click",e=>{const b=e.target.closest("[data-lpd],[data-lvs],[data-cte]");if(b&&!SED)b.parentNode.querySelectorAll("button").forEach(x=>x.classList.toggle("on",x===b))});
/* Calendar file: one repeating event per time, with an alarm. */
function icsFor(s){const BY=["MO","TU","WE","TH","FR","SA","SU"],T=today().replace(/-/g,""),st=new Date().toISOString().replace(/[-:]/g,"").slice(0,15)+"Z",e=x=>String(x).replace(/([,;\\])/g,"\\$1");
  let o="BEGIN:VCALENDAR\r\nVERSION:2.0\r\nPRODID:-//Babiskoll//SV\r\nCALSCALE:GREGORIAN\r\n";
  slotTimes(s).forEach(hh=>{o+=`BEGIN:VEVENT\r\nUID:${s.id}-${hh.replace(":","")}@babiskoll\r\nDTSTAMP:${st}\r\nDTSTART:${T}T${hh.replace(":","")}00\r\nDURATION:PT10M\r\nRRULE:FREQ=WEEKLY;BYDAY=${s.days.map(i=>BY[i]).join(",")}\r\nSUMMARY:${e(gInfo(s.g)[0]+" "+s.n)}\r\nBEGIN:VALARM\r\nACTION:DISPLAY\r\nDESCRIPTION:${e(s.n)}\r\nTRIGGER:PT0M\r\nEND:VALARM\r\nEND:VEVENT\r\n`});
  return o+"END:VCALENDAR\r\n"}
DEL.other=id=>{const o=D.baby.other.find(x=>x.id===id);if(o&&o.k==="water"&&isoOf(new Date(o.t))===today()){const v=day(today(),true);v.water=Math.max(0,(v.water||0)-1);cleanDay(today());persist("days")}D.baby.other=D.baby.other.filter(x=>x.id!==id);persist("baby")};
DEL.sched=id=>{D.baby.sched=D.baby.sched.filter(x=>x.id!==id);persist("baby");if(SHK==="scheds")openSheet(sheetScheds(),"scheds")};
DEL.ctype=id=>{D.baby.types=D.baby.types.filter(x=>x.id!==id);persist("baby");if(SHK==="ctype")openSheet(sheetCtype(),"ctype")};
Object.assign(ACT,{stopRun(){stopRun();render()},
  saveLval(k){const v=$("lv_v"),nm=$("lv_n"),note=$("lv_note").value.trim(),g=LACT[k][2];let val="";
    if(k==="pump"){const n=num(v.value);if(!n){toast("Ange mängden i ml","warn");return}val=n+" ml · "+$("sh_b").querySelector("[data-lvs].on").dataset.lvs.toLowerCase()}
    if(k==="temp"){const n=num(v.value);if(!n||n<34||n>43){toast("Ange temperaturen i °C, t.ex. 37,4","warn");return}val=fmtN(n,1)+" °C";if(n>=38&&isBaby()){const A=babyAge();if(A&&A.d<92)setTimeout(()=>toast("Feber hos bebis under tre månader · Kontakta vården direkt, ring 1177 om du är osäker","bad",9000),400)}}
    D.baby.other.push({id:uid(),t:Date.now(),k:g,n:nm&&nm.value.trim()?nm.value.trim():"",v:val,note});persist("baby");closeSheet();toast(LACT[k][1]+" loggad","save");render()},
  saveCtype(){const n=$("ct_n").value.trim();if(!n){toast("Ge knappen ett namn","warn");return}const em=$("ct_e").querySelector(".on").dataset.cte;D.baby.types.push({id:uid(),n,em});persist("baby");closeSheet();toast("Knappen "+em+" "+n+" är skapad","ok");render()},
  saveLogpast(){const k=LPK,d=$("lp_d").value,tm=$("lp_t").value,v=$("lp_v"),vv=v?v.value.trim():"",n=$("lp_n").value.trim();if(!d||!tm){toast("Välj datum och tid","warn");return}const t=at(d,tm);if(t>Date.now()+6e4){toast("Tiden ligger i framtiden","warn");return}const x=num(vv),B=D.baby;
    if(k==="feedL"||k==="feedR")B.feeds.push({id:uid(),t,type:k==="feedL"?"L":"R",min:x||0});else if(k==="bottle")B.feeds.push({id:uid(),t,type:"B",ml:x||0});else if(k==="solid")B.feeds.push({id:uid(),t,type:"F"});
    else if(k==="diaper")B.diapers.push({id:uid(),t,k:$("sh_b").querySelector("[data-lpd].on").dataset.lpd});else if(k==="sleep")B.sleeps.push({id:uid(),s:t,e:t+(x||30)*6e4});
    else{const g=k.startsWith("c:")?k:LACT[k][2];B.other.push({id:uid(),t,k:g,n:k==="med"?vv:"",v:k==="pump"&&x?x+" ml":k==="temp"&&x?fmtN(x,1)+" °C":k==="tummy"&&x?x+" min":"",note:n})}
    persist("baby");closeSheet();LDAY=d;toast("Sparat kl "+tm,"save");render()},
  saveEntry(ref){const{src,o}=findEnt(ref);if(!o)return closeSheet();const t=at($("en_d").value,$("en_t").value),v=$("en_v"),x=v?num(v.value):null;
    if(src==="sleep"){const L=o.e?o.e-o.s:null;o.s=t;if(x)o.e=t+x*6e4;else if(L)o.e=t+L}else{o.t=t;if(src==="feed"&&x!=null){if(o.type==="B")o.ml=x;else o.min=x}if(src==="other"){if(v)o.v=v.value.trim();o.note=$("en_n").value.trim()}}
    persist("baby");closeSheet();toast("Ändrat","save");render()},
  seAddT(){const t=$("se_t").value;if(t&&!SED.times.includes(t))SED.times.push(t);reSE()},seRem(){SED.rem=!SED.rem;reSE()},seBack(){SED=null;openSheet(sheetScheds(),"scheds")},
  seSave(){seName();if(SED.how==="times"&&!SED.times.length){toast("Lägg till minst en tid","warn");return}if(!SED.days.length){toast("Välj minst en dag","warn");return}
    const i=D.baby.sched.findIndex(x=>x.id===SED.id);if(i>=0)D.baby.sched[i]=SED;else D.baby.sched.push(SED);persist("baby");toast("Schemat är sparat · "+SED.n,"ok");SED=null;openSheet(sheetScheds(),"scheds");render();checkRem()},
  async seIcs(){seName();if(!DL){toast("Kalenderfilen går att spara när Bäbiskoll är öppen i Claude","warn");return}try{await DL.save({filename:"babiskoll-"+SED.n.toLowerCase().replace(/[^a-z0-9åäö]+/g,"-")+".ics",data:icsFor(SED)});toast("Kalenderfilen är sparad · Öppna den för att lägga till i kalendern","ok")}catch(e){toast(e&&e.code==="host_unavailable"?"Det går inte att spara filer här · Öppna i en webbläsare":"Kalenderfilen sparades inte","info")}}});
/* Schedule reminders, used by the notifications */
function schedDue(){const out=[],now=Date.now(),T=today();slotsFor(T).forEach(x=>{if(x.s.rem&&!x.done&&now>=x.t&&now<=x.t+30*6e4)out.push(["s"+x.s.id+x.hh,"Dags: "+x.s.n,"Schemat säger kl "+x.hh,"baby"])});
  mySched().forEach(s=>{if(!s.on||!s.rem||s.how!=="after"||!s.days.includes(dowOf(T)))return;const d=afterDue(s);if(d&&now>=d&&now<=d+60*6e4)out.push(["a"+s.id+d,"Dags: "+s.n,fmtN(s.every)+" h sedan senaste","baby"])});return out}
