/* Tools grouped in tabs, so each mode's toolbox shows one thing at a time instead of one long scroll. */
const TOOLGRP={preg:[["mf","Rörelser",["Känn efter rörelserna","Mina stunder"]],["con","Värkar",["Värktimer"]],["appt","Besök",["Besök"]],["bag","BB-väskan",["BB-väskan"]]],
  ttc:[["ch","Fertila dagar",["Chans att bli gravid","Tips när du försöker"]],["temp","Temperatur",["Morgontemperatur"]],["test","Tester",["Tester"]]],
  cycle:[["ch","Fertila dagar",["Chans att bli gravid","Tips när du försöker"]],["temp","Temperatur",["Morgontemperatur"]],["test","Tester",["Tester"]]]};
function toolTabs(){const G=TOOLGRP[D.cfg.mode];if(!G)return;const sec=$("g"),cur=VSEG[D.cfg.mode]||G[0][0];let last=G[0][0];
  [...sec.children].forEach(el=>{if(el.classList.contains("keep"))return;const h=(el.querySelector(".head")||{}).textContent||"";const g=G.find(x=>x[2].some(t=>h.startsWith(t)));if(g)last=g[0];el.dataset.vs=g?g[0]:last;el.classList.toggle("hide",el.dataset.vs!==cur)});
  const k=sec.querySelector(":scope>.keep");(k?k:sec).insertAdjacentHTML(k?"afterend":"afterbegin",`<div class="tabs">${G.map(([k,n])=>`<button class="${k===cur?"on":""}" data-vseg="${k}">${n}</button>`).join("")}</div>`)}
document.addEventListener("click",e=>{const b=e.target.closest("[data-vseg]");if(b){VSEG[D.cfg.mode]=b.dataset.vseg;renderG();scrollTo({top:0})}});
/* The + button: everything you can log, for the mode you are in, in one sheet. */
function sheetQuick(){const m=D.cfg.mode,T=today(),btn=(attr,em,n)=>`<button class="qb" ${attr}>${em[0]==="<"?em:`<span class="em">${em}</span>`}${esc(n)}</button>`;
  const top=m==="cycle"||m==="ttc"?btn('data-act="perStart"',`<span class="lic big">${img("now/period","🩸")}</span>`,CUR&&CUR.inPer?"Mensen pågår":"Mensen kom")+btn(`data-log="${T}"`,"📝","Symtom och humör")+btn(`data-log="${T}"`,`<span class="lic big">${img("log/thermometer","🌡️")}</span>`,"Temperatur och test")
   :m==="preg"?btn('data-qt="mf"',"👣","Rörelser")+btn('data-qt="con"',"⏱️","Värk")+btn(`data-log="${T}"`,"📝","Symtom och vikt"):"";
  return`<b>Logga</b><p>${m==="baby"?"Tryck på det du vill logga. Amning, sömn och magläge startar en timer.":"Välj vad du vill logga för idag."}</p>${top?`<div class="qrow">${top}</div><div class="lbl" style="margin:14px 0 6px">Mer att logga</div>`:""}
  <div class="qrow">${gridKeys().map(k=>{const[em,n]=k.startsWith("c:")?gInfo(k):LACT[k];return btn(`data-la="${k}"`,lic(k,"big"),n)}).join("")}${btn('data-sheet="ctype"',lic("custom","big"),"Egen knapp")}</div>
  <div class="mact"><button class="btn out" data-sheet="logpast">I efterhand</button><button class="btn out" data-sheet="scheds">Scheman</button></div>`}
document.addEventListener("click",e=>{if(!$("sh").contains(e.target)||SHK!=="quick")return;const q=e.target.closest("[data-qt]");if(q){closeSheet();VSEG.preg=q.dataset.qt;go("g");return}
  if(e.target.closest("[data-la],[data-log],[data-act='perStart']"))closeSheet()},true);
