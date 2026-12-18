let CM=null,SEL=null,EDIT=false;
function dayLine(d){const v=D.days.d[d]||{},m=MAP[d]||{},bits=[];
  if(D.cfg.mode==="cycle"||D.cfg.mode==="ttc"){const P=ST.P;let s=null;P.forEach(p=>{if(p.s<=d)s=p.s});if(s&&diffD(s,d)<60)bits.push("Cykeldag "+(diffD(s,d)+1));
    bits.push(m.p?"Mens":m.pp?"Väntad mens":m.o?(m.oc?"Ägglossning (bekräftad)":"Trolig ägglossning"):m.f?"Fertil dag":"");if(!m.p&&!m.pp)bits.push(CH[chance(d)]+" chans att bli gravid")}
  if(D.cfg.mode==="preg"){const P=pregInfo();if(P){const g=diffD(P.lmp,d);if(g>=0)bits.push("Vecka "+Math.floor(g/7)+"+"+g%7);if(d===P.due)bits.push("Beräknat förlossningsdatum")}
    D.preg.appts.filter(a=>a.d===d).forEach(a=>bits.push("📅 "+a.n+(a.t?" kl "+a.t:"")))}
  return bits.filter(Boolean)}
function renderCal(){const T=today();if(!CM){const t=dOf(T);CM={y:t.getFullYear(),m:t.getMonth()}}if(!SEL)SEL=T;
  const{y,m}=CM,off=(new Date(y,m,1).getDay()+6)%7,dim=new Date(y,m+1,0).getDate(),cyc=D.cfg.mode==="cycle"||D.cfg.mode==="ttc";
  let g="";for(let i=0;i<off;i++)g+="<i></i>";
  for(let d=1;d<=dim;d++){const iso=y+"-"+pad(m+1)+"-"+pad(d),v=D.days.d[iso],lg=v&&Object.keys(v).some(k=>k!=="flow"),ap=D.cfg.mode==="preg"&&D.preg.appts.some(a=>a.d===iso);
    g+=`<button data-cd="${iso}" class="${cls(iso)}${iso===T?" td":""}${EDIT?" ed":""}${iso>T?" fu":""}" ${iso===SEL&&!EDIT?'style="outline:2.5px solid var(--pen);outline-offset:1px"':""} aria-label="${fmtDL(iso)}">${d}${lg||ap?'<span class="lg"></span>':""}</button>`}
  for(let i=off+dim;i<42;i++)g+="<i></i>";
  const s=SEL,v=D.days.d[s]||{},lines=dayLine(s),logged=[];if(v.flow)logged.push("Mens: "+FLOW[v.flow].toLowerCase());(v.sym||[]).concat(v.mood||[]).forEach(k=>logged.push(ALLSYM[k]));if(v.temp)logged.push(fmtN(v.temp,2)+" °C");if(v.ovu)logged.push("Ägglossningstest "+(v.ovu==="pos"?"+":"–"));if(v.sex&&v.sex!=="ingen")logged.push("Sex: "+SEX.find(x=>x[0]===v.sex)[1].toLowerCase());
  $("k").innerHTML=`<div class="sheet"><div class="mhead"><button data-cm="-1" aria-label="Föregående månad">‹</button><b>${MN[m]} ${y}</b><button data-cm="1" aria-label="Nästa månad">›</button></div>
  <div class="calw">${WDS.map(w=>`<span>${w}</span>`).join("")}</div><div class="cal${EDIT?" edit":""}">${g}</div>
  ${cyc?`<div class="legend"><span><i style="background:var(--per)"></i>Mens</span><span><i style="border:2px dashed var(--per)"></i>Väntad mens</span><span><i style="background:var(--ferS)"></i>Fertil</span><span><i style="background:var(--fer)"></i>Ägglossning</span><span><i style="background:var(--lav);width:7px;height:7px"></i>Loggat</span></div>`:""}
  ${cyc?`<button class="btn ${EDIT?"ink":"soft"} w" data-act="editToggle" style="margin-top:14px">${EDIT?"Klar":"Ändra mensdagar"}</button>${EDIT?`<p class="note" style="text-align:center">Tryck på dagarna du hade mens.</p>`:""}`:""}
  ${CM.y!==dOf(T).getFullYear()||CM.m!==dOf(T).getMonth()?`<button class="lnk" data-act="calToday" style="display:block;margin:6px auto 0">Till idag</button>`:""}</div>
  ${EDIT?"":`<div class="sheet"><b class="head" style="text-transform:capitalize">${fmtDL(s)}</b>${lines.length?`<p class="note" style="margin:0 0 8px">${lines.map(esc).join(" · ")}</p>`:""}${logged.length?`<div class="chips">${logged.map(t=>`<span class="chip">${esc(t)}</span>`).join("")}</div>`:`<p class="note" style="margin:0">Inget loggat den här dagen.</p>`}${v.note?`<p class="note">“${esc(v.note)}”</p>`:""}${s<=T?`<button class="lnk" data-add data-log="${s}">${logged.length?"Ändra logg":"Logga den här dagen"}</button>`:""}</div>`}`}
document.addEventListener("click",e=>{
  const c=e.target.closest("[data-cd]");if(c){const d=c.dataset.cd;if(EDIT){if(d>today()){toast("Mens kan inte loggas framåt i tiden","warn");return}const v=day(d,true);if(v.flow){delete v.flow}else v.flow=2;cleanDay(d);persist("days");render();return}SEL=d;renderCal();return}
  const n=e.target.closest("[data-cm]");if(n){const q=new Date(CM.y,CM.m+ +n.dataset.cm,1);CM={y:q.getFullYear(),m:q.getMonth()};renderCal()}});
