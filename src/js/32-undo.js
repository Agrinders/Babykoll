/* Ångra: every tap on a button remembers how your data looked just before. If that tap changed something and shows a
   notice, the notice gets an Ångra button that puts everything back the way it was. */
const UNDO_DOCS=["days","baby","preg","cfg"];
let UNDO_SNAP=null;
function undoSnap(){const o={};UNDO_DOCS.forEach(k=>o[k]=JSON.stringify(D[k]));return o}
document.addEventListener("click",e=>{if(e.target.closest(".toast"))return;if(e.target.closest("button,[data-la],[data-act],[role=button]"))UNDO_SNAP={t:Date.now(),s:undoSnap()}},true);
function undoChanged(s){return UNDO_DOCS.filter(k=>JSON.stringify(D[k])!==s[k])}
function addUndo(t,kind){if(!t||!UNDO_SNAP||Date.now()-UNDO_SNAP.t>4000||kind==="bad"||kind==="warn")return;
  const snap=UNDO_SNAP.s,ch=undoChanged(snap);if(!ch.length)return;UNDO_SNAP=null;
  const b=document.createElement("button");b.className="tbtn und";b.textContent="Ångra";
  b.onclick=e=>{e.stopPropagation();ch.forEach(k=>{D[k]=JSON.parse(snap[k]);persist(k)});
    if($("lg").classList.contains("on")&&typeof paintLog==="function")paintLog();
    render();dropToast(t);toast("Ångrat","ok",2200)};
  t.appendChild(b);clearTimeout(t._t);t._t=setTimeout(()=>dropToast(t),6000)}
{const _toast=toast;toast=function(msg,kind,ms){const t=_toast(msg,kind,ms);addUndo(t,kind);return t}}
