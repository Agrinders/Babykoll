/* Closing what is open, made easy: a close button that stays at the top of every sheet, pull a sheet down to close it,
   swipe the side menu away, tap outside, Esc on a keyboard, and Android's back button (appBack). */
function shTop(){return'<div class="shtop"><i class="grab"></i><button class="shx" data-close aria-label="Stäng"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6.5 6.5l11 11M17.5 6.5l-11 11"/></svg></button></div>'}
document.addEventListener("click",e=>{const x=e.target.closest("[data-close]");if(!x)return;e.stopPropagation();
  if(x.closest("#sh"))closeSheet();else if(x.closest("#lg"))closeLog();else if(x.closest("#dp"))closeDP()},true);
document.addEventListener("keydown",e=>{if(e.key==="Escape"&&typeof appBack==="function")appBack()});
/* Pull down: works from the top bar anywhere, and from the rest of the sheet when it is scrolled to the top. */
function pullToClose(box,close){let y0=null,x0=0,dy=0,t0=0,drag=false;
  const reset=()=>{box.style.transition="";box.style.transform="";box.parentElement.style.background=""};
  box.addEventListener("touchstart",e=>{if(e.touches.length!==1){y0=null;return}
    const top=e.target.closest(".shtop,.grab");if(!top&&(box.scrollTop>1||e.target.closest("input,textarea,select,[contenteditable],.cards,.chips,.hsc")))
      {y0=null;return}
    y0=e.touches[0].clientY;x0=e.touches[0].clientX;t0=Date.now();dy=0;drag=false},{passive:true});
  box.addEventListener("touchmove",e=>{if(y0==null)return;const t=e.touches[0];dy=t.clientY-y0;
    if(!drag){if(Math.abs(t.clientX-x0)>Math.abs(dy)+4||dy<-4){y0=null;return}if(dy>10&&box.scrollTop<=0)drag=true;else return}
    e.preventDefault();box.style.transition="none";const d=Math.max(0,dy);box.style.transform=`translateY(${d}px)`;
    box.parentElement.style.background=`rgba(30,8,25,${Math.max(.08,.5-d/700)})`},{passive:false});
  const end=()=>{if(y0==null)return;y0=null;if(!drag)return;drag=false;box.style.transition="transform .22s ease-out";
    const v=dy/Math.max(1,Date.now()-t0);
    if(dy>110||(dy>40&&v>.55)){box.style.transform=`translateY(${innerHeight}px)`;setTimeout(()=>{close();setTimeout(reset,260)},180)}
    else{box.style.transform="";setTimeout(reset,230)}};
  box.addEventListener("touchend",end);box.addEventListener("touchcancel",end)}
pullToClose($("sh_b"),()=>closeSheet());
pullToClose($("lg_b"),()=>closeLog());
pullToClose(document.querySelector("#dp .mbox"),()=>closeDP());
/* Side menu: swipe it to the left. */
(()=>{const d=$("drawer");let x0=null,y0=0,dx=0,drag=false;
  d.addEventListener("touchstart",e=>{x0=e.touches[0].clientX;y0=e.touches[0].clientY;dx=0;drag=false},{passive:true});
  d.addEventListener("touchmove",e=>{if(x0==null)return;const t=e.touches[0];dx=t.clientX-x0;
    if(!drag){if(Math.abs(t.clientY-y0)>Math.abs(dx)){x0=null;return}if(dx<-10)drag=true;else return}
    e.preventDefault();d.style.transition="none";d.style.transform=`translateX(${Math.min(0,dx)}px)`},{passive:false});
  const end=()=>{if(x0==null)return;x0=null;if(!drag)return;d.style.transition="";
    if(dx<-70){d.style.transform="";closeDrawer()}else d.style.transform=""};
  d.addEventListener("touchend",end);d.addEventListener("touchcancel",end)})();
