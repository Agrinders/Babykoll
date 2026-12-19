/* Phone notifications in the Android app. The app works out the reminders for the coming days and hands them to the
   phone, which shows each one at its time even when the app is closed. Nothing leaves the phone. */
const PUSH_DAYS=7;
const hasPush=()=>!!(window.BabiskollApp&&window.BabiskollApp.setAlarms);
function atT(day,hhmm){const[h,m]=String(hhmm||"09:00").split(":").map(Number),d=dOf(day);d.setHours(h||0,m||0,0,0);return d.getTime()}
function alarmPlan(){if(!D.cfg.started||D.cfg.rest||!D.cfg.push)return[];compute();
  const T=today(),R=D.cfg.rem,m=D.cfg.mode,now=Date.now(),L=[],add=(id,t,title,body,go)=>{if(t>now+30e3&&t<now+PUSH_DAYS*864e5)L.push({id,at:t,title,body:body||"",go:go||"h"})};
  if((m==="cycle"||m==="ttc")&&CUR&&!CUR.inPer){
    if(R.soon&&CUR.next){add("soon2"+CUR.next,atT(addD(CUR.next,-2)),"Mensen kommer om 2 dagar","Ha skydd med dig");add("soon0"+CUR.next,atT(CUR.next),"Mensen väntas idag","Ha skydd med dig")}
    if(R.late&&CUR.hi)add("late"+CUR.hi,atT(addD(CUR.hi,1)),"Mensen har inte kommit än","Den kan komma när som helst. Ett graviditetstest kan ge besked.");
    if(R.fert)for(let i=0;i<PUSH_DAYS;i++){const d=addD(T,i),mt=MAP[d]||{},my=MAP[addD(d,-1)]||{};if(mt.f&&!my.f){add("fert"+d,atT(d),"Ditt fertila fönster börjar ungefär idag","","g");break}}
    if(R.ovu&&CUR.ov)add("ovu"+CUR.ov,atT(CUR.ov),CUR.o?"Ägglossning idag":"Trolig ägglossning runt idag",m==="ttc"?"Högsta chansen att bli gravid":"Hög chans att bli gravid","g")}
  if(D.cfg.pill.on&&R.pill&&m!=="preg")for(let i=0;i<PUSH_DAYS;i++){const d=addD(T,i);if(i===0&&(D.days.d[d]||{}).pill)continue;add("pill"+d,atT(d,D.cfg.pill.time),"Dags för p-pillret","Bocka av i appen när du tagit det")}
  if(R.log&&m!=="baby")for(let i=0;i<PUSH_DAYS;i++){const d=addD(T,i);if(i===0&&D.days.d[d])continue;add("log"+d,atT(d,"20:30"),"Hur har dagen varit?","Logga symtom och humör","l")}
  if(m==="preg"){const P=pregInfo();if(P)for(let w=P.w+1;w<=Math.min(42,P.w+1);w++){const d=addD(P.lmp,w*7);add("week"+w,atT(d),"Vecka "+w+" börjar",WEEKS[w]?"Bebisen är lika stor som "+WEEKS[w][0]:"","g")}
    if(R.appt)D.preg.appts.forEach(a=>{add("apd"+a.id,atT(addD(a.d,-1),"18:00"),"Imorgon: "+a.n,a.t?"Kl "+a.t:"","g");add("ap"+a.id,a.t?atT(a.d,a.t)-90*6e4:atT(a.d,"08:00"),"Idag: "+a.n,a.t?"Kl "+a.t:"","g")})}
  if(m==="baby"){
    if(R.feed&&!D.baby.run){const lf=[...D.baby.feeds].sort((a,b)=>b.t-a.t)[0];if(lf)add("feed"+lf.id,lf.t+R.feedH*36e5,"Det har gått "+fmtN(R.feedH)+" timmar sedan senaste måltiden","Dags att äta snart?","l")}
    if(typeof mySched==="function")for(let i=0;i<3;i++){const d=addD(T,i);slotsFor(d).forEach(x=>{if(x.s.rem&&!x.done)add("s"+x.s.id+d+x.hh,x.t,"Dags: "+x.s.n,"Kl "+x.hh,"l")})}
    if(typeof mySched==="function")mySched().forEach(s=>{if(s.on&&s.rem&&s.how==="after"){const d=afterDue(s);if(d)add("a"+s.id+d,d,"Dags: "+s.n,fmtN(s.every)+" h sedan senaste","l")}})}
  return L.sort((a,b)=>a.at-b.at).slice(0,64)}
let PUSHT=0;
function syncAlarms(){if(!hasPush())return;clearTimeout(PUSHT);PUSHT=setTimeout(()=>{try{window.BabiskollApp.setAlarms(JSON.stringify(alarmPlan()))}catch(e){}},400)}
{const _p=persist;persist=function(k){const r=_p(k);syncAlarms();return r}}
/* Turning notifications on asks Android for permission first. */
function pushOn(){if(!hasPush())return;window.onNotifPerm=st=>{if(st==="granted"){D.cfg.push=true;persist("cfg");toast("Notiser är på · Påminnelserna kommer även när appen är stängd","ok",4500)}
    else{D.cfg.push=false;persist("cfg");toast("Notiser är avstängda i telefonen · Slå på dem under Inställningar → Appar → Bäbiskoll","warn",6500)}if(SHK==="notif")openSheetKind("notif")};
  window.BabiskollApp.requestNotif()}
Object.assign(ACT,{pushToggle(){if(D.cfg.push){D.cfg.push=false;persist("cfg");if(SHK==="notif")openSheetKind("notif")}else pushOn()},
  pushTest(){window.BabiskollApp.testNotif()},pushSettings(){window.BabiskollApp.openNotifSettings()}});
function pushBlock(){if(!hasPush())return"";const on=!!D.cfg.push,n=on?alarmPlan().length:0;
  return`<div class="set"><span>Notiser i telefonen<small>${on?(n?n+" påminnelser är inlagda de närmaste dagarna":"Inga påminnelser de närmaste dagarna"):"Påminnelser kommer även när appen är stängd"}</small></span><button class="sw ${on?"on":""}" data-act="pushToggle" aria-label="Notiser i telefonen"></button></div>
  ${on?`<div class="row2"><button class="btn out" data-act="pushTest">Skicka en testnotis</button><button class="btn out" data-act="pushSettings">Telefonens inställningar</button></div>`:""}`}
/* The first time the new app starts, ask once. */
if(hasPush()){setTimeout(async()=>{if(D.cfg.push===undefined&&D.cfg.started&&$("lock").hidden){D.cfg.push=false;persist("cfg");
    if(await ask("Vill du få påminnelser som notiser?","Till exempel när mensen närmar sig, p-pillret eller dina scheman. De kommer även när appen är stängd, och inget skickas från telefonen.","Ja, slå på"))pushOn()}else syncAlarms()},2500);
  document.addEventListener("visibilitychange",()=>{if(!document.hidden)syncAlarms()})}
