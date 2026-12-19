/* Notifications, sounds and taps work the same way as in kronkoll. */
const TICON={save:'<path d="m5 12.5 4.5 4.5L19 7"/>',ok:'<path d="m5 12.5 4.5 4.5L19 7"/>',
  per:'<path d="M12 3.5s6 6.6 6 11a6 6 0 0 1-12 0c0-4.4 6-11 6-11z"/>',
  fer:'<path d="M12 4.5l1.9 5.1 5.1 1.9-5.1 1.9-1.9 5.1-1.9-5.1L5 11.5l5.1-1.9z"/>',
  baby:'<circle cx="12" cy="11" r="6.5"/><path d="M9.5 10.5h.01M14.5 10.5h.01M10 13.5c1 .8 3 .8 4 0M12 4.5V3"/>',
  win:'<path d="M12 3.5l2.6 5.4 5.9.8-4.3 4.1 1 5.9-5.2-2.8-5.2 2.8 1-5.9-4.3-4.1 5.9-.8z"/>',
  warn:'<path d="M12 4 2.8 20h18.4z"/><path d="M12 10v4.5M12 17.5h.01"/>',bad:'<circle cx="12" cy="12" r="8.5"/><path d="M12 8v5M12 16h.01"/>',
  del:'<path d="M5 7h14M10 7V4.5h4V7M7 7l1 13h8l1-13M10.5 11v5M13.5 11v5"/>',
  info:'<path d="M6 16V11a6 6 0 1 1 12 0v5l1.5 2h-15z"/><path d="M10 20.5a2 2 0 0 0 4 0"/>',
  pill:'<rect x="3" y="8" width="18" height="8" rx="4" transform="rotate(-35 12 12)"/><path d="m9.5 8.5 5 7"/>'};
const TUNE={save:[[659,0],[988,.09]],ok:[[784,0],[1047,.08]],per:[[698,0],[880,.1]],fer:[[784,0],[988,.09],[1175,.18]],baby:[[880,0],[1047,.1],[880,.2]],win:[[523,0],[659,.1],[784,.2],[1047,.3]],warn:[[494,0],[494,.13]],bad:[[330,0],[247,.13]],del:[[392,0],[294,.09]],info:[[880,0]],pill:[[740,0],[740,.12]]};
let AC=null;
function chime(kind){if(!D.cfg.sound)return;try{AC=AC||new (window.AudioContext||window.webkitAudioContext)();if(AC.state==="suspended")AC.resume();const t0=AC.currentTime+.01;(TUNE[kind]||TUNE.info).forEach(([f,d])=>{const o=AC.createOscillator(),g=AC.createGain();o.type="sine";o.frequency.value=f;g.gain.setValueAtTime(.0001,t0+d);g.gain.exponentialRampToValueAtTime(.12,t0+d+.012);g.gain.exponentialRampToValueAtTime(.0001,t0+d+.3);o.connect(g).connect(AC.destination);o.start(t0+d);o.stop(t0+d+.32)})}catch(e){}}
const TAPSEL=".btn,.chip,nav button,.seg button,.x,.gnav button,.lnk,.dgr button,.cal button,.wk button,.qb,.wopt,.cb,.sw,.card,#drawer>button,.ib,.pill,.mhead button,.kick,.stp button,.water button";
function tick(el){if(!D.cfg.click)return;try{navigator.vibrate&&navigator.vibrate(8)}catch(e){}try{AC=AC||new (window.AudioContext||window.webkitAudioContext)();if(AC.state==="suspended")AC.resume();const f=el.closest("nav")?520:el.matches(".x")?430:el.matches(".btn:not(.out)")?880:680,t0=AC.currentTime+.003,o=AC.createOscillator(),g=AC.createGain();o.type="triangle";o.frequency.setValueAtTime(f*1.5,t0);o.frequency.exponentialRampToValueAtTime(f,t0+.03);g.gain.setValueAtTime(.0001,t0);g.gain.exponentialRampToValueAtTime(.07,t0+.004);g.gain.exponentialRampToValueAtTime(.0001,t0+.055);o.connect(g).connect(AC.destination);o.start(t0);o.stop(t0+.07)}catch(e){}}
document.addEventListener("click",e=>{const b=e.target.closest&&e.target.closest(TAPSEL);if(b)tick(b)},true);
document.addEventListener("pointerdown",e=>{const b=e.target.closest&&e.target.closest(".btn,.chip,nav button,.seg button,.qb,.wopt,.lnk[data-add],#drawer>button,.card");if(!b)return;const r=b.getBoundingClientRect(),s=Math.max(r.width,r.height)*2.2,x=document.createElement("span");x.className="rp";x.style.cssText=`width:${s}px;height:${s}px;left:${e.clientX-r.left-s/2}px;top:${e.clientY-r.top-s/2}px`;b.appendChild(x);setTimeout(()=>x.remove(),520)},{passive:true});
/* Notifications form a list at the top; the same message again replaces the old one; leaving, a card fades and folds away. */
const RM=()=>matchMedia("(prefers-reduced-motion:reduce)").matches;
function growIn(e){if(RM()||!e.animate)return;const h=e.offsetHeight;e.animate([{height:"0px",marginBottom:"0px",opacity:0,transform:"translateY(-6px)"},{height:h+"px",marginBottom:"8px",opacity:1,transform:"none"}],{duration:240,easing:"cubic-bezier(.2,.8,.2,1)"})}
function dropToast(e){if(!e||e._going)return;e._going=1;clearTimeout(e._t);const done=()=>{if(e.isConnected)e.remove()};
  if(RM()||!e.animate||!e.isConnected)return done();e.style.pointerEvents="none";const h=e.offsetHeight;
  e.animate([{height:h+"px",marginBottom:"8px",opacity:1},{height:h+"px",marginBottom:"8px",opacity:0,transform:"translateY(-6px) scale(.97)",offset:.45},{height:"0px",marginBottom:"0px",opacity:0,transform:"translateY(-6px) scale(.97)"}],{duration:380,easing:"ease-in-out",fill:"forwards"});setTimeout(done,400)}
function toast(msg,kind,ms){if(!D.cfg.toasts&&kind!=="bad"&&kind!=="warn")return null;kind=kind||"info";const box=$("toasts"),key=kind+"|"+msg,[a,...b]=String(msg).split(" · "),e=document.createElement("div");
  e.className="toast "+kind;e.dataset.k=key;e.setAttribute("role","status");e.innerHTML=`<i><svg viewBox="0 0 24 24" aria-hidden="true">${TICON[kind]||TICON.info}</svg></i><span><b>${esc(a)}</b>${b.length?`<small>${esc(b.join(" · "))}</small>`:""}</span>`;e.onclick=()=>dropToast(e);
  const live=()=>[...box.querySelectorAll(".toast")].filter(x=>!x._going),same=live().find(x=>x.dataset.k===key);
  if(same){dropToast(same);box.insertBefore(e,box.querySelector(".toast"))}else{const L=live();if(L.length>=2)dropToast(L[0]);box.appendChild(e)}
  growIn(e);chime(kind);e._t=setTimeout(()=>dropToast(e),ms||3200);return e}
function ask(title,text,yes){return new Promise(res=>{$("m_t").textContent=title;$("m_p").textContent=text;$("m_yes").textContent=yes||"Ja";$("modal").classList.add("on");const done=v=>{$("modal").classList.remove("on");$("m_yes").onclick=$("m_no").onclick=null;res(v)};$("m_yes").onclick=()=>done(true);$("m_no").onclick=()=>done(false)})}
