/* The health assistant: asks Claude with the person's own summary as context. Nothing is saved. */
let CHAT=[],SAMPLE,ASKING=null;
const SUGG={cycle:["Varför är min mens sen?","Är min cykel normal?","Vad hjälper mot PMS?","Vad betyder mina flytningar?"],ttc:["När ska vi ha sex den här cykeln?","När kan jag göra ett test?","Hur läser jag min temperaturkurva?","Hur länge brukar det ta att bli gravid?"],preg:["Vad händer den här veckan?","Vad får jag inte äta?","Är halsbränna normalt?","Vad ska jag fråga barnmorskan?"],baby:["Får bebisen i sig tillräckligt?","Hur mycket ska bebisen sova?","Tips för nätterna","När börjar man med smakportioner?"]};
function askCtx(){compute();const T=today(),v=D.days.d[T]||{},m=D.cfg.mode;let s="Läge: "+MODES[m][0]+". Idag: "+T+".\n";
  if((m==="cycle"||m==="ttc")&&CUR)s+=`Cykeldag ${CUR.cd}, fas: ${PHN[phaseOf(T)]||"okänd"}. ${CUR.late?"Mensen är "+CUR.late+" dagar sen.":"Nästa mens väntas "+CUR.lo+" – "+CUR.hi+" (median "+CUR.next+")."} ${CUR.o?"Ägglossning bekräftad "+CUR.ov:"Uppskattad ägglossning "+CUR.ov+" ±2 dagar"}. Prognoser är osäkra och är aldrig preventivmedel.\n`;
  if(m==="preg"){const P=pregInfo();if(P)s+=`Vecka ${P.w}+${P.d}, BF ${P.due}.\n`}
  if(m==="baby"){const A=babyAge();if(A)s+=`Barnet är ${A.txt}.\n`}
  const today_=[...(v.sym||[]),...(v.mood||[])].map(k=>ALLSYM[k]);if(today_.length)s+="Loggat idag: "+today_.join(", ")+".\n";
  return s+"\n"+reportText().split("\n").slice(3,40).join("\n")}
const SYS=()=>`Du är Bäbiskolls hälsoassistent: varm, saklig och kunnig om mens, fertilitet, graviditet, förlossning och spädbarn. Svara på svenska, kort (högst cirka 120 ord), konkret och utan rubriker. Använd personens data nedan när det är relevant. Du ger allmän information och ställer aldrig diagnos. Vid tecken på allvar (kraftig blödning, svår smärta, feber under graviditet, minskade fosterrörelser, andningsproblem hos bebis) – säg tydligt att kontakta förlossningen, 1177 eller 112. Svensk vård: barnmorskemottagning (MVC), BVC, 1177.\n\nPersonens data:\n${askCtx()}`;
function renderAsk(){const sg=SUGG[D.cfg.mode];$("f").innerHTML=`<div class="sheet"><div class="chat" id="chat">${CHAT.length?"":`<div class="msg a">Hej! Jag kan svara på frågor om din cykel, graviditet eller bebis – och jag ser det du loggat. Vad undrar du?</div>`}${CHAT.map(c=>`<div class="msg ${c.role==="user"?"u":"a"}">${esc(c.content)}</div>`).join("")}</div>
  ${CHAT.length<2?`<div class="chips" style="margin-top:12px">${sg.map(q=>`<button class="chip" data-q="${esc(q)}">${esc(q)}</button>`).join("")}</div>`:""}
  <form class="ask" id="ask_f"><input id="ask_i" maxlength="400" placeholder="Skriv din fråga…" autocomplete="off"><button class="btn" aria-label="Skicka">${ASKING?"■":"➤"}</button></form>
  <p class="disc">Svaren är allmän information och ersätter inte vården. Akut? Ring 112. Rådgivning: 1177.</p>${CHAT.length?`<button class="lnk" data-act="chatClear">Börja om</button>`:""}</div>`;
  const c=$("chat");c.lastElementChild&&c.lastElementChild.scrollIntoView({block:"nearest"})}
async function sendAsk(q){q=q.trim();if(!q||ASKING)return;if(SAMPLE===undefined){try{SAMPLE=typeof claude!=="undefined"?await claude.use("sample"):null}catch(e){SAMPLE=null}}
  CHAT.push({role:"user",content:q});renderAsk();const box=$("chat"),a=document.createElement("div");a.className="msg a wait";a.textContent="Tänker…";box.appendChild(a);a.scrollIntoView({block:"nearest"});
  if(!SAMPLE){a.classList.remove("wait");a.textContent="Assistenten är bara tillgänglig när Bäbiskoll är öppen i Claude. Under menyn ☰ → Läs om kropp & hälsa finns artiklar under tiden.";CHAT.push({role:"assistant",content:a.textContent});return}
  const msgs=CHAT.map((c,i)=>i===0?{role:"user",content:SYS()+"\n\nFråga: "+c.content}:c);ASKING=new AbortController();
  try{const r=await SAMPLE(msgs,{signal:ASKING.signal,cache:false,modelTier:"quick",onText:({text})=>{if(text){a.classList.remove("wait");a.textContent=text;a.scrollIntoView({block:"nearest"})}}});a.classList.remove("wait");a.textContent=r.text;CHAT.push({role:"assistant",content:r.text})}
  catch(e){a.classList.remove("wait");const t=e&&e.code==="not_granted"?"Assistenten fick inte tillstånd att svara.":e&&e.code==="rate_limited"?"Många frågor på kort tid – vänta en stund och försök igen.":e&&e.name==="AbortError"?(e.text||a.textContent||"Avbrutet."):"Något gick fel. Försök igen.";a.textContent=(e&&e.text)||t;CHAT.push({role:"assistant",content:a.textContent})}
  ASKING=null;if(TAB==="f")renderAsk()}
document.addEventListener("submit",e=>{if(e.target.id!=="ask_f")return;e.preventDefault();if(ASKING){ASKING.abort();return}const i=$("ask_i");sendAsk(i.value);i.value=""});
document.addEventListener("click",e=>{const q=e.target.closest("[data-q]");if(q)sendAsk(q.dataset.q)});
