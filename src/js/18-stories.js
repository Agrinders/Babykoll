/* Daily insight stories: a few short cards for today, opened full screen and stepped through like stories. */
function ctxNow(){compute();const T=today(),m=D.cfg.mode,v=D.days.d[T]||{},c={mode:m,name:"",sym:(v.sym||[]).map(k=>ALLSYM[k]),mood:(v.mood||[]).map(k=>ALLSYM[k]),day:T};
  if((m==="cycle"||m==="ttc")&&CUR){c.phase=phaseNow(T);c.cd=CUR.cd;c.to=CUR.to;c.late=CUR.late;c.ch=chance(T);c.next=CUR.next;c.ov=CUR.ov;c.inWin=CUR.inWin;c.inPer=CUR.inPer;c.pred=predictSym().slice(0,3).map(p=>p.n)}
  if(m==="preg"){const P=pregInfo();if(P){c.w=P.w;c.d=P.d;c.left=P.left;c.tri=P.tri}}
  if(m==="baby"){const A=babyAge();if(A){c.bd=A.d;c.btxt=A.txt}c.bname=D.cfg.bname}
  return c}
/* Phase for today and coming days, from the current prediction. */
function phaseNow(d){if(!CUR)return null;const cd=diffD(CUR.L,d)+1,len=CUR.cyc,ovd=diffD(CUR.L,CUR.ov)+1;if(cd<1)return null;
  if(CUR.inPer&&d===today())return"mens";if(cd<=ST.per&&d<=today()&&(MAP[d]||{}).p)return"mens";if(d>today()&&(MAP[d]||{}).pp)return"mens";
  const left=len-cd+1;if(cd>=ovd-5&&cd<=ovd+1)return"fertil";if(left<=5&&cd>ovd)return"pms";if(cd<=ST.per)return"mens";return cd<ovd?"follikel":"luteal"}
function dailyStories(c,forP){const N=c.name||"hen",S=[],dayN=Math.floor(dOf(c.day||today())/864e5);
  if(c.mode==="preg"&&c.w!=null){const w=Math.min(42,Math.max(4,c.w)),W=WEEKS[w],B=pbody(w);
    S.push({t:"Bebisen vecka "+w,em:fruitImg(w),bg:"c5",sub:"Lika stor som "+W[0],text:W[4],stat:"ca "+W[2]+(W[3]?" · "+W[3]:""),act:forP?null:["Läs mer om vecka "+w,"sheet:week"]});
    S.push({t:(forP?"Kroppen":"Din kropp")+" vecka "+w,em:img("stories/body-"+(w<14?1:w<28?2:3),"🤰"),bg:"c1",text:B[2],act:forP?null:["Logga hur du mår","log"]});
    S.push({t:"Möjliga symtom",em:img("stories/symptoms","🩺"),bg:"c4",list:B[3],text:forP?"Det här är vanligt just nu.":"Det här är vanligt just nu. Logga det du känner så ser du mönster.",act:forP?null:["Logga symtom","log"]});
    S.push(forP?{t:"Så kan du stötta",em:img("stories/support","🤝"),bg:"c2",text:PHELP[(c.tri||1)-1]}:{t:"Tips för veckan",em:img("stories/tip","💡"),bg:"c2",text:B[4]});
    if(!forP&&c.left!=null)S.push({t:c.left>0?c.left+" dagar kvar":"Snart dags!",em:img("stories/countdown","📅"),bg:"c3",text:"Beräknat förlossningsdatum närmar sig. Ta det i din egen takt.",act:["Förbered dig","journey:forl"]})}
  else if(c.mode==="baby"&&c.bd!=null&&c.bd>=0){const B=bage(c.bd),n=c.bname||"Bebisen";
    S.push({t:n+" idag",em:img("stories/baby-today","👶"),bg:"c3",sub:c.btxt,text:B[2]});S.push({t:"Sömn",em:img("stories/baby-sleep","😴"),bg:"c5",text:B[3]});S.push({t:"Mat",em:img("stories/baby-food","🍼"),bg:"c2",text:B[4],act:forP?null:["Logga en måltid","go:g"]});S.push({t:forP?"Så kan du stötta":"Dagens tips",em:img(forP?"stories/support":"stories/tip","💡"),bg:"c4",text:forP?"Ta över en matning, ett blöjbyte eller en promenad så att det blir tid för vila.":B[5]})}
  else if(c.phase){const P=PHASE[c.phase];
    S.push({t:forP?"Kroppen idag":"Din kropp idag",em:img("stories/phase-"+{mens:"menstrual",follikel:"follicular",fertil:"fertile",luteal:"luteal",pms:"premenstrual"}[c.phase],P.em),bg:P.bg,sub:"Cykeldag "+c.cd+" · "+PHN[c.phase],text:P.body,stat:c.inPer?"Mens":c.late?"Mensen är "+c.late+" d sen":c.inWin?"Mens kan komma när som helst":"Mens om ca "+c.to+" d"});
    S.push({t:"Möjliga symtom",em:img("stories/symptoms","🩺"),bg:"c4",list:[...new Set([...(c.pred||[]),...P.sym])].slice(0,5),text:c.pred&&c.pred.length?(forP?"Utifrån det som brukar återkomma.":"Utifrån det du brukar logga i den här fasen."):"Vanligt i den här fasen.",act:forP?null:["Logga symtom","log"]});
    if(!forP||D.cfg.mode==="ttc")S.push({t:"Chans att bli gravid: "+CH[c.ch||0].toLowerCase(),em:img("stories/chance-"+["low","mid","high"][c.ch||0],c.ch===2?"✨":c.ch===1?"🌤️":"🌙"),bg:c.ch?"c2":"c5",text:c.ch===2?"Du är i det fertila fönstret, nära ägglossningen.":c.ch===1?"Du är i början eller slutet av det fertila fönstret.":"Låg chans idag. Prognoser fungerar aldrig som preventivmedel.",act:forP?null:["Se fertila dagar","go:g"]});
    S.push(forP?{t:"Så kan du stötta",em:img("stories/support","🤝"),bg:"c2",text:P.help}:{t:"Dagens tips",em:img("stories/tip","💡"),bg:"c2",text:P.tip});
    S.push({t:"Visste du?",em:img("stories/did-you-know","🧠"),bg:"c3",text:FACTS[dayN%FACTS.length]})}
  if(forP&&(c.sym||c.mood)&&((c.sym||[]).length||(c.mood||[]).length))S.push({t:"Loggat idag",em:"📝",bg:"c1",list:[...(c.mood||[]),...(c.sym||[])],text:N==="hen"?"Det här har din partner loggat idag.":N+" har loggat det här idag."});
  return S}
function stSeen(){const v=lsGet("babiskoll.stseen",{});return v.d===today()?v.i||[]:[]}
function storyRow(c,forP){c=c||ctxNow();const S=dailyStories(c,forP);if(!S.length)return"";const seen=forP?[]:stSeen();
  return`<div class="sheet"><b class="head">${forP?"Insikter":"Mina dagliga insikter"} <span style="color:var(--soft);font-weight:500">· Idag</span></b><div class="cards">${S.map((s,i)=>`<button class="scard ${seen.includes(i)?"seen":""}" data-story="${i}"${forP?' data-fp="1"':""}><b class="${s.bg}">${esc(s.t)}</b><span>${s.em}</span></button>`).join("")}</div></div>`}
/* The story viewer */
let ST_L=[],ST_I=0,ST_HOLD=0,ST_T=0;
function openStories(list,i){ST_L=list;ST_I=i||0;$("st").hidden=false;document.body.style.overflow="hidden";paintStory()}
function closeStories(){$("st").hidden=true;document.body.style.overflow="";clearTimeout(ST_T);if(TAB==="h")renderHome()}
function paintStory(){const s=ST_L[ST_I];if(!s)return closeStories();const el=$("st");el.className="st "+s.bg;
  if(!ST_L._p){const v=lsGet("babiskoll.stseen",{}),i=v.d===today()?v.i||[]:[];if(!i.includes(ST_I))i.push(ST_I);lsSet("babiskoll.stseen",{d:today(),i})}
  $("st_bar").innerHTML=ST_L.map((_,i)=>`<i class="${i<ST_I?"done":i===ST_I?"run":""}"><b></b></i>`).join("");
  $("st_c").innerHTML=`<span class="em">${s.em}</span>${s.sub?`<small>${esc(s.sub)}</small>`:""}<h2>${esc(s.t)}</h2>${s.stat?`<div class="stat">${esc(s.stat)}</div>`:""}<p>${esc(s.text||"")}</p>${s.list?`<div class="chips" style="justify-content:center">${s.list.map(x=>`<span class="chip">${esc(x)}</span>`).join("")}</div>`:""}`;
  $("st_a").innerHTML=s.act?`<button class="btn" data-sta="${esc(s.act[1])}">${esc(s.act[0])}</button>`:"";
  const run=$("st_bar").querySelector(".run b");if(run){run.style.animationDuration=(RM()?14:8)+"s";run.addEventListener("animationend",()=>stStep(1),{once:true})}}
function stStep(n){ST_I+=n;if(ST_I<0)ST_I=0;if(ST_I>=ST_L.length)return closeStories();paintStory()}
function stPause(on){const b=$("st_bar").querySelector(".run b");if(b)b.style.animationPlayState=on?"paused":"running"}
$("st_x").onclick=closeStories;
["st_l","st_r"].forEach((id,k)=>{const b=$(id);b.addEventListener("pointerdown",()=>{ST_HOLD=Date.now();stPause(true)});b.addEventListener("pointerup",()=>{stPause(false)});b.addEventListener("pointerleave",()=>stPause(false));b.addEventListener("click",()=>{if(Date.now()-ST_HOLD<350)stStep(k?1:-1)})});
$("st_a").addEventListener("click",e=>{const b=e.target.closest("[data-sta]");if(!b)return;const[k,v]=b.dataset.sta.split(":");closeStories();
  if(k==="log")openLog(today());else if(k==="sheet")openSheetKind(v);else if(k==="go")go(v);else if(k==="journey")openSheetKind("journey",v)});
document.addEventListener("click",e=>{const b=e.target.closest("[data-story]");if(!b)return;const fp=b.dataset.fp;const L=fp?dailyStories(D.cfg.partner&&PSNAP?PSNAP:snapshot(),true):dailyStories(ctxNow(),false);if(fp)L._p=1;openStories(L,+b.dataset.story)});
document.addEventListener("keydown",e=>{if($("st").hidden)return;if(e.key==="ArrowRight")stStep(1);else if(e.key==="ArrowLeft")stStep(-1);else if(e.key==="Escape")closeStories()});
