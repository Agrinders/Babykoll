/* Reminders show as notifications when the app is open (checked on start and every minute).
   Each one shows once per day; the bell lists today's and what is coming. */
function dueNow(){const T=today(),R=D.cfg.rem,m=D.cfg.mode,out=[],now=new Date(),hhmm=pad(now.getHours())+":"+pad(now.getMinutes());
  if((m==="cycle"||m==="ttc")&&CUR){
    if(R.soon&&CUR.next&&CUR.to>=0&&CUR.to<=2&&!CUR.inPer)out.push(["soon",CUR.to===0?"Mensen väntas idag":"Mensen kommer om "+CUR.to+(CUR.to===1?" dag":" dagar"),"Ha skydd med dig","per"]);
    if(R.late&&CUR.late>=1)out.push(["late","Mensen är "+CUR.late+(CUR.late===1?" dag":" dagar")+" sen",CUR.late>=2?"Ett graviditetstest kan ge besked":"Den kan komma när som helst","warn"]);
    const mt=MAP[T]||{},my=MAP[addD(T,-1)]||{};if(R.fert&&mt.f&&!my.f)out.push(["fert","Ditt fertila fönster börjar idag","Pågår till "+fmtD(addD(CUR.ov,1)),"fer"]);
    if(R.ovu&&mt.o)out.push(["ovu","Trolig ägglossning idag",m==="ttc"?"Högsta chansen att bli gravid":"Hög chans att bli gravid","fer"])}
  if(D.cfg.pill.on&&R.pill&&m!=="preg"&&hhmm>=D.cfg.pill.time&&!(D.days.d[T]||{}).pill)out.push(["pill","Dags för p-pillret","Bocka av när du tagit det","pill"]);
  if(R.log&&now.getHours()>=20&&!D.days.d[T]&&m!=="baby")out.push(["log","Hur har dagen varit?","Logga symtom och humör","info"]);
  if(m==="preg"){const P=pregInfo();if(P&&P.d===0&&P.w>=4&&P.w<=42)out.push(["week","Vecka "+P.w+"! 🎉","Bebisen är lika stor som "+WEEKS[P.w][0],"baby"])}
  if(R.appt&&m!=="cycle")D.preg.appts.forEach(a=>{const d=diffD(T,a.d);if(d===0||d===1)out.push(["ap"+a.id+d,(d?"Imorgon: ":"Idag: ")+a.n,a.t?"Kl "+a.t:"","info"])});
  if(m==="baby"&&R.feed&&!D.baby.run){const lf=[...D.baby.feeds].sort((a,b)=>b.t-a.t)[0];if(lf&&Date.now()-lf.t>R.feedH*36e5)out.push(["feed"+lf.id,"Det har gått "+dur(Date.now()-lf.t)+" sedan senaste måltiden","Dags att äta snart?","baby"])}
  if(D.baby.sched&&D.baby.sched.length)out.push(...schedDue());
  return out}
function checkRem(){if(!D.cfg.started||!$("lock").hidden)return;const T=today(),seen=lsGet("babiskoll.seen",{});let n=0;
  dueNow().forEach(([k,a,b,kind])=>{const key=T+"|"+k;if(seen[key])return;seen[key]=1;setTimeout(()=>toast(a+(b?" · "+b:""),kind,6000),400+n++*700)});
  Object.keys(seen).forEach(k=>{if(k.slice(0,10)<addD(T,-3))delete seen[k]});lsSet("babiskoll.seen",seen);bellDot()}
function bellDot(){$("bell_d").hidden=!dueNow().length}
function upcoming(){const T=today(),L=[],m=D.cfg.mode;
  if((m==="cycle"||m==="ttc")&&CUR){if(CUR.next)L.push([addD(CUR.next,-2),"Mensen närmar sig","per"]);for(let i=1;i<40;i++){const d=addD(T,i),mt=MAP[d]||{},my=MAP[addD(d,-1)]||{};if(mt.f&&!my.f){L.push([d,"Fertila fönstret börjar","fer"]);break}}if(CUR.ov>T)L.push([CUR.ov,"Trolig ägglossning","fer"])}
  if(m==="preg"){const P=pregInfo();if(P){L.push([addD(P.lmp,(P.w+1)*7),"Vecka "+(P.w+1)+" börjar","baby"]);L.push([P.due,"Beräknat förlossningsdatum","baby"])}}
  if(m!=="cycle")D.preg.appts.filter(a=>a.d>=T).forEach(a=>L.push([a.d,a.n+(a.t?" kl "+a.t:""),"info"]));
  slotsFor(T).filter(x=>!x.done&&x.t>Date.now()).slice(0,3).forEach(x=>L.push([T,x.s.n+" kl "+x.hh,"baby"]));
  return L.filter(x=>x[0]>=T).sort((a,b)=>a[0].localeCompare(b[0])).slice(0,6)}
function sheetNotif(){const now=dueNow(),up=upcoming(),R=D.cfg.rem,m=D.cfg.mode,opts=[["soon","Mensen närmar sig","2 dagar innan",m==="cycle"||m==="ttc"],["late","Mensen är sen","",m==="cycle"||m==="ttc"],["fert","Fertila fönstret börjar","",m==="cycle"||m==="ttc"],["ovu","Ägglossningsdag","",m==="cycle"||m==="ttc"],["pill","P-piller","kl "+D.cfg.pill.time+(D.cfg.pill.on?"":" (slå på under P-piller)"),m!=="preg"],["log","Logga dagen","på kvällen om inget är loggat",m!=="baby"],["appt","Besök","dagen före och samma dag",m!=="cycle"],["feed","Måltider","när det gått "+R.feedH+" h sedan senaste",m==="baby"]].filter(x=>x[3]);
  return`<b>Påminnelser</b><p>Bäbiskoll visar påminnelser som notiser när du har appen öppen.</p>
  ${now.length?`<div class="lbl" style="margin-top:6px">Just nu</div>${now.map(([k,a,b,kind])=>`<div class="hd"><b>${esc(a)}</b><span class="tag ${kind==="fer"?"f":kind==="baby"?"l":""}">Nu</span>${b?`<small>${esc(b)}</small>`:""}</div>`).join("")}`:""}
  ${up.length?`<div class="lbl" style="margin-top:12px">Kommande</div>${up.map(([d,t,k])=>`<div class="hd"><b>${esc(t)}</b><span class="c">${diffD(today(),d)===0?"Idag":diffD(today(),d)===1?"Imorgon":fmtD(d,{weekday:"short",day:"numeric",month:"short"})}</span></div>`).join("")}`:""}
  <div class="lbl" style="margin-top:14px">Välj påminnelser</div>${opts.map(([k,n,s])=>`<div class="set"><span>${n}${s?`<small>${esc(s)}</small>`:""}</span><button class="sw ${R[k]?"on":""}" data-rem="${k}" aria-label="${n}"></button></div>`).join("")}
  ${m==="baby"?`<div class="set"><span>Påminn efter</span>${stp("st_f",R.feedH,"h")}</div>`:""}<div class="mact"><button class="btn w" data-act="saveNotif">Klar</button></div>`}
/* A plain-text summary to show or send to the midwife or doctor. */
function reportText(mo){mo=mo||REPM;const T=today(),from=addD(T,-mo*30),m=D.cfg.mode,L=[],line=s=>L.push(s);line("BÄBISKOLL – SAMMANFATTNING");line("Skapad "+fmtD(T,{day:"numeric",month:"long",year:"numeric"})+" · senaste "+mo+" månaderna");line("");
  if(m==="preg"){const P=pregInfo();if(P){line("Graviditetsvecka: "+P.w+"+"+P.d);line("Beräknat förlossningsdatum: "+P.due)}const w=Object.keys(D.days.d).filter(k=>D.days.d[k].w&&P&&k>=P.lmp).sort();if(w.length>1)line("Viktförändring: "+fmtN(D.days.d[w[w.length-1]].w-D.days.d[w[0]].w)+" kg ("+w[0]+" – "+w[w.length-1]+")");const k=D.preg.kicks.slice(-5);if(k.length){line("");line("Senaste sparkpass:");k.forEach(x=>line("  "+isoOf(new Date(x.t))+" kl "+hm(x.t)+": "+x.n+" rörelser på "+dur(x.dur)))}}
  else if(m==="baby"){const A=babyAge();line("Barn: "+(D.cfg.bname||"–")+", "+(A?A.txt:"")+(D.cfg.bbirth?" (född "+D.cfg.bbirth+")":""));const days=Array.from({length:7},(_,i)=>addD(T,-i-1)),c=(a,f)=>a.filter(x=>days.includes(isoOf(new Date(f(x))))).length;line("Snitt senaste 7 dagarna: "+fmtN(c(D.baby.feeds,x=>x.t)/7)+" måltider, "+fmtN(c(D.baby.diapers,x=>x.t)/7)+" blöjor per dygn");D.baby.growth.slice().sort((a,b)=>a.d.localeCompare(b.d)).forEach(g=>line("  "+g.d+": "+(g.w?g.w+" g ":"")+(g.l?g.l+" cm":"")))}
  else{const S=ST;line("Genomsnittlig cykellängd: "+S.cyc+" dagar"+(S.n?" ("+S.n+" cykler)":" (uppskattning)"));line("Genomsnittlig mens: "+S.per+" dagar");if(S.vari!=null)line("Variation mellan cykler: "+S.vari+" dagar");if(S.last)line("Senaste mens började: "+S.last.s);line("");line("Mensstarter och cykellängd:");S.cl.filter(c=>c.s>=from).forEach(c=>line("  "+c.s+": "+c.len+" dagar, mens "+c.per+" dagar"));if(CUR&&CUR.o)line("Ägglossning bekräftad i nuvarande cykel: "+CUR.o.d+" ("+(CUR.o.how==="temp"?"temperatur":"test")+")")}
  const P=patterns(from);if(P.length){line("");line("Vanligaste symtom och humör:");P.forEach(p=>line("  "+ALLSYM[p.k]+": "+p.n+" gånger"+(p.tot>=2&&p.share>=.5?", oftast under "+PHN[p.top].toLowerCase():"")))}
  const notes=Object.keys(D.days.d).filter(k=>D.days.d[k].note&&k>=from).sort().slice(-12);if(notes.length){line("");line("Anteckningar:");notes.forEach(k=>line("  "+k+": "+D.days.d[k].note))}
  return L.join("\n")}
function sheetReport(){compute();return`<b>Rapport till vården</b><p>En sammanfattning du kan visa eller skicka till barnmorska${D.cfg.mode==="baby"?", BVC":""} eller läkare.</p><div class="seg">${[3,6,12].map(n=>`<button class="${REPM===n?"on":""}" data-repm="${n}">${n} mån</button>`).join("")}</div><div class="rep" id="rep">${esc(reportText())}</div><div class="mact"><button class="btn out" data-act="copyRep">Kopiera</button>${DL?`<button class="btn" data-act="dlRep">Ladda ner</button>`:`<button class="btn" data-act="close">Stäng</button>`}</div>`}
