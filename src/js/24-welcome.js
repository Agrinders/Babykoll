/* First start: pick your goals (several allowed), then start straight away with your own details. */
const GIMG={ttc:"get-pregnant",preg:"follow-pregnancy",cycle:"follow-period",kropp:"understand-body",flyt:"discharge",sex:"sex-life",baby:"baby-care"};
const GOALS_L=[["ttc","🧪","Bli gravid","#ead7f3"],["preg","🤰","Följa min graviditet","#fde1e8"],["cycle","📅","Följa min mens","#d8e9f7"],["kropp","🌿","Förstå min kropp","#fde9e2"],["flyt","💧","Förstå mina flytningar","#e8dcf3"],["sex","💞","Förbättra mitt sexliv","#f3dde8"],["baby","👶","Ta hand om min bebis","#e2f1ea"]];
function welcome(step){if(step!==2){$("wl_b").innerHTML=`<div class="logo lg">${img("identity/logo-mark","🌸")}</div><b>Vad har du för mål?</b><p>Välj så många du vill.</p><div class="goals">${GOALS_L.map(([k,em,n,c])=>`<button class="goal ${GOALS.includes(k)?"on":""}" data-goal="${k}"><span style="background:${c}">${img("goals/"+GIMG[k],em)}</span>${n}</button>`).join("")}</div>
  <button class="none ${GOALS.includes("none")?"on":""}" data-goal="none"><i></i>Inget av ovan</button><button class="btn w" data-wnext ${GOALS.length?"":"disabled style='opacity:.45'"}>Kom igång</button><p class="disc">Det du loggar är privat för dig. Prognoser är uppskattningar och fungerar inte som preventivmedel.</p>`}
  $("wl").classList.add("on")}
const goalMode=()=>GOALS.includes("preg")?"preg":GOALS.includes("baby")?"baby":GOALS.includes("ttc")?"ttc":"cycle";
$("wl").addEventListener("click",e=>{const g=e.target.closest("[data-goal]");if(g){const k=g.dataset.goal;GOALS=k==="none"?(GOALS.includes("none")?[]:["none"]):GOALS.includes(k)?GOALS.filter(x=>x!==k):[...GOALS.filter(x=>x!=="none"),k];welcome(1);return}
  if(!e.target.closest("[data-wnext]")||!GOALS.length)return;const m=goalMode();$("wl").classList.remove("on");
  D.cfg.started=true;D.cfg.mode=m;D.cfg.goals=GOALS;persist("cfg");render();go("h");setTimeout(()=>openSheetKind("setup"),250)});

/* Example data is no longer offered at the start. The tests still use it to fill the app. */
function startExample(){const m=goalMode();$("wl").classList.remove("on");seedExample();D.cfg.mode=m;D.cfg.goals=GOALS;persist("cfg");CM=null;SEL=null;render();go("h")}
