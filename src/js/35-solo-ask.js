/* The assistant outside Claude. With your own Anthropic API key it answers like in Claude: the question and a summary
   of your log go to Anthropic, only when you ask. Without a key it finds the articles and Symtomkollen topics that fit. */
const APIKEY_LS="babiskoll.apikey",ASK_MODEL="claude-haiku-5-5";
function apiKey(){return lsGet(APIKEY_LS,"")}
const STOP=new Set("och att det som är för med har jag min mitt mina kan hur vad när var den det ett en på till inte om man från eller vara efter mycket också varför ska får blir".split(" "));
function askWords(q){return q.toLowerCase().replace(/[^a-zåäöé0-9 ]/g," ").split(/\s+/).filter(w=>w.length>2&&!STOP.has(w)).map(w=>w.length>5?w.slice(0,w.length-2):w)}
function askFind(q){const W=askWords(q);if(!W.length)return{arts:[],chk:[]};
  const sc=(t,body)=>W.reduce((n,w)=>n+(t.toLowerCase().includes(w)?3:0)+(body.toLowerCase().includes(w)?1:0),0);
  const arts=ART.map(a=>({a,s:sc(a.t+" "+(a.cat||""),(a.b||[]).map(x=>x.join(" ")).join(" "))})).filter(x=>x.s>0).sort((x,y)=>y.s-x.s).slice(0,3).map(x=>x.a);
  const chk=(typeof CHECK!=="undefined"?CHECK:[]).map(c=>({c,s:sc(c.t,JSON.stringify(c).slice(0,3000))})).filter(x=>x.s>1).sort((x,y)=>y.s-x.s).slice(0,1).map(x=>x.c);
  return{arts,chk}}
async function soloAsk(q,el){const k=apiKey();
  if(k){try{const r=await fetch("https://api.anthropic.com/v1/messages",{method:"POST",signal:(ASKING=new AbortController()).signal,
      headers:{"content-type":"application/json","x-api-key":k,"anthropic-version":"2023-06-01","anthropic-dangerous-direct-browser-access":"true"},
      body:JSON.stringify({model:ASK_MODEL,max_tokens:700,system:SYS(),messages:CHAT.map(c=>({role:c.role,content:c.content}))})});
      if(r.status===401||r.status===403)throw{msg:"API-nyckeln fungerar inte. Kontrollera den under \"AI-svar är på · Ändra\"."};
      if(r.status===429)throw{msg:"Många frågor på kort tid – vänta en stund och försök igen."};
      if(!r.ok)throw{msg:"Något gick fel hos AI-tjänsten ("+r.status+"). Försök igen."};
      const j=await r.json(),t=(j.content||[]).filter(x=>x.type==="text").map(x=>x.text).join("").trim()||"Jag fick inget svar. Försök igen.";
      el.classList.remove("wait");el.textContent=t;CHAT.push({role:"assistant",content:t});return}
    catch(e){if(e&&e.name==="AbortError"){CHAT.push({role:"assistant",content:"Avbrutet."});return}
      if(e&&e.msg){CHAT.push({role:"assistant",content:e.msg});return}
      if(!navigator.onLine){/* fall through to the offline answer */}else{CHAT.push({role:"assistant",content:"Kunde inte nå AI-tjänsten. Kontrollera uppkopplingen och försök igen."});return}}}
  const F=askFind(q);let html="";
  if(F.chk.length)html+=`<button class="ansl" data-sheet="checker" data-chk-open="${F.chk[0].id}">${cic(F.chk[0])}<span>Symtomkollen: ${esc(F.chk[0].t)}</span></button>`;
  html+=F.arts.map(a=>`<button class="ansl" data-art="${a.id}">${aic(a)}<span>${esc(a.t)}</span></button>`).join("");
  const t=html?"Det här i Bäbiskoll handlar om din fråga:":"Jag hittade inget i Bäbiskoll som passar. Prova andra ord, eller titta i biblioteket under Insikter.";
  CHAT.push({role:"assistant",content:t+(k?"":""),html:html+(k?"":`<small class="ansn">Vill du ha egna svar? Tryck på "Få riktiga svar från AI" nedanför.</small>`)})}
function sheetApikey(){const k=apiKey();return`<b>AI-svar i assistenten</b>
  <p>Med en egen API-nyckel från Anthropic svarar assistenten på dina frågor med hjälp av Claude, precis som i Claude-appen.</p>
  <ul class="pl"><li>Varje fråga kostar några öre och dras från ditt konto hos Anthropic.</li><li>Din fråga och en sammanfattning av det du loggat skickas till Anthropic när du frågar. Annars skickas inget.</li><li>Nyckeln sparas bara på den här telefonen.</li></ul>
  <p class="note">Skapa en nyckel på platform.claude.com → API keys. Köp lite krediter under Settings → Billing först.</p>
  <div class="form"><label for="ak_i">API-nyckel</label><input id="ak_i" type="password" autocomplete="off" placeholder="sk-ant-…" value="${k?"••••••••"+esc(k.slice(-4)):""}"></div>
  <div class="mact">${k?`<button class="btn out" data-act="akOff">Ta bort</button>`:`<button class="btn out" data-close>Avbryt</button>`}<button class="btn" data-act="akSave">Spara</button></div>`}
Object.assign(ACT,{akSave(){const v=$("ak_i").value.trim();if(v.startsWith("••")){closeSheet();return}if(!/^sk-ant-/.test(v)){toast("Det ser inte ut som en API-nyckel från Anthropic","warn");return}lsSet(APIKEY_LS,v);closeSheet();if(TAB==="f")renderAsk();toast("AI-svar är på","ok")},
  akOff(){lsSet(APIKEY_LS,"");closeSheet();if(TAB==="f")renderAsk();toast("API-nyckeln är borttagen","del")}});
document.addEventListener("click",e=>{const b=e.target.closest("[data-chk-open]");if(b)setTimeout(()=>{CHK=null;const t=document.querySelector(`#sh_b [data-chk="${b.dataset.chkOpen}"]`);if(t)t.click()},60)});
