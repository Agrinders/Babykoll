/* Dates: the app's own calendar popup instead of the phone's, same as kronkoll. */
let DP=null;
function dpLabel(el){const v=el.value;el.querySelector("span").textContent=v?dOf(v).toLocaleDateString("sv-SE",{day:"numeric",month:"long",year:"numeric"}):"Välj datum";el.classList.toggle("empty",!v)}
function initDbtn(el){dpLabel(el);el.addEventListener("click",()=>openDP(el))}
function paintDP(){const{y,m,el}=DP,sel=el.value,T=today(),off=(new Date(y,m,1).getDay()+6)%7,dim=new Date(y,m+1,0).getDate();$("dp_t").textContent=MN[m]+" "+y;$("dp_w").innerHTML=WDS.map(d=>`<span>${d}</span>`).join("");let h="";
  for(let i=0;i<42;i++){const d=i-off+1;if(d<1||d>dim){h+="<i></i>";continue}const iso=y+"-"+pad(m+1)+"-"+pad(d);h+=`<button type="button" data-dd="${iso}" class="${iso===sel?"s":""}${iso===T?" t":""}" aria-label="${d} ${MN[m]} ${y}"${iso===sel?' aria-pressed="true"':""}>${d}</button>`}
  $("dp_g").innerHTML=h;$("dp_cl").style.visibility=sel?"":"hidden"}
function openDP(el){const n=new Date(),[y,m]=el.value?el.value.split("-").map(Number):[n.getFullYear(),n.getMonth()+1];DP={el,y,m:m-1};paintDP();$("dp").classList.add("on")}
const closeDP=()=>{$("dp").classList.remove("on");if(DP)DP.el.focus();DP=null};
const pickDP=v=>{if(!DP)return;DP.el.value=v;dpLabel(DP.el);DP.el.dispatchEvent(new Event("change",{bubbles:true}));closeDP()};
$("dp").addEventListener("click",e=>{if(e.target===$("dp"))return closeDP();const d=e.target.closest("[data-dd]");if(d)return pickDP(d.dataset.dd);const a=e.target.closest("[data-dm]");if(a&&DP){const q=new Date(DP.y,DP.m+ +a.dataset.dm,1);DP.y=q.getFullYear();DP.m=q.getMonth();paintDP()}});
$("dp_no").onclick=closeDP;$("dp_now").onclick=()=>pickDP(today());$("dp_cl").onclick=()=>pickDP("");
/* Delete in two taps: the first turns the cross red, the second removes the row. It resets after 5 seconds or a tap elsewhere. */
let armT=0,armK=null;
function paintArm(){document.querySelectorAll(".x").forEach(x=>{const on=x.dataset.del===armK;x.classList.toggle("arm",on);x.setAttribute("aria-label",on?"Tryck igen för att ta bort":"Ta bort")})}
function disarm(){clearTimeout(armT);armK=null;paintArm()}
const DEL={kick:id=>{D.preg.kicks=D.preg.kicks.filter(x=>x.id!==id);persist("preg")},con:id=>{D.preg.cons=D.preg.cons.filter(x=>x.id!==id);persist("preg")},appt:id=>{D.preg.appts=D.preg.appts.filter(x=>x.id!==id);persist("preg")},bag:id=>{D.preg.bag=D.preg.bag.filter(x=>x.id!==id);persist("preg")},
  feed:id=>{D.baby.feeds=D.baby.feeds.filter(x=>x.id!==id);persist("baby")},diaper:id=>{D.baby.diapers=D.baby.diapers.filter(x=>x.id!==id);persist("baby")},sleep:id=>{D.baby.sleeps=D.baby.sleeps.filter(x=>x.id!==id);persist("baby")},growth:id=>{D.baby.growth=D.baby.growth.filter(x=>x.id!==id);persist("baby")}};
document.addEventListener("click",e=>{const x=e.target.closest&&e.target.closest(".x[data-del]");if(!x){if(armK)disarm();return}e.stopImmediatePropagation();e.preventDefault();
  const k=x.dataset.del;if(k!==armK){clearTimeout(armT);armK=k;paintArm();const n=lsGet("babiskoll.armTips",0);if(n<3){lsSet("babiskoll.armTips",n+1);toast("Tryck på krysset igen för att ta bort","info")}armT=setTimeout(disarm,5000);return}
  disarm();const[kind,...r]=k.split(":"),id=r.join(":"),row=x.closest(".hdx,.chk");animOut(row,()=>{DEL[kind](id);render();toast("Borttaget","del")})},true);
function animOut(el,fn){if(!el||RM()||!el.animate){fn();return}const h=el.offsetHeight,cs=getComputedStyle(el);el.style.overflow="hidden";el.style.pointerEvents="none";
  el.animate([{transform:"none",opacity:1},{transform:"none",opacity:1,background:"color-mix(in srgb,var(--bad) 14%,transparent)",offset:.25},{transform:"translateX(-36px)",opacity:0,background:"color-mix(in srgb,var(--bad) 14%,transparent)"}],{duration:230,easing:"cubic-bezier(.4,0,.6,1)",fill:"forwards"}).onfinish=()=>{el.animate([{height:h+"px",paddingTop:cs.paddingTop,paddingBottom:cs.paddingBottom},{height:"0px",paddingTop:"0px",paddingBottom:"0px"}],{duration:200,easing:"cubic-bezier(.2,.8,.2,1)",fill:"forwards"}).onfinish=fn}}
