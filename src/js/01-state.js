"use strict";
const $=id=>document.getElementById(id);
const esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const pad=n=>String(n).padStart(2,"0");
const isoOf=d=>d.getFullYear()+"-"+pad(d.getMonth()+1)+"-"+pad(d.getDate());
const dOf=s=>{const[y,m,d]=s.split("-").map(Number);return new Date(y,m-1,d)};
const addD=(s,n)=>{const d=dOf(s);d.setDate(d.getDate()+n);return isoOf(d)};
const diffD=(a,b)=>Math.round((dOf(b)-dOf(a))/864e5);
const today=()=>isoOf(new Date());
const avg=a=>a.reduce((s,x)=>s+x,0)/a.length;
const MN=["januari","februari","mars","april","maj","juni","juli","augusti","september","oktober","november","december"];
const WDS=["Mån","Tis","Ons","Tor","Fre","Lör","Sön"];
const fmtD=(s,o)=>dOf(s).toLocaleDateString("sv-SE",o||{day:"numeric",month:"short"});
const fmtDL=s=>dOf(s).toLocaleDateString("sv-SE",{weekday:"long",day:"numeric",month:"long"});
const hm=t=>{const d=new Date(t);return pad(d.getHours())+":"+pad(d.getMinutes())};
const dur=ms=>{const m=Math.round(ms/6e4);if(m>=2880){const d=Math.round(m/1440);return d+" dagar"}return m<60?m+" min":Math.floor(m/60)+" h"+(m%60?" "+m%60+" min":"")};
const num=v=>{const n=parseFloat(String(v).replace(",",".").replace(/\s/g,""));return isFinite(n)?n:null};
const fmtN=(n,d=1)=>n==null?"–":n.toLocaleString("sv-SE",{maximumFractionDigits:d});
const uid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,6);
const lsGet=(k,f)=>{try{const v=localStorage.getItem(k);return v==null?f:JSON.parse(v)}catch(e){return f}};
const lsSet=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}};

const BAG=["Mammajournal och legitimation","Bekväma kläder och morgonrock","Amningsbehå och amningsinlägg","Bindor (stora)","Necessär och läppbalsam","Mobilladdare med lång sladd","Snacks och dryck","Babykläder: body, mössa, sockor","Filt till bebisen","Babyskydd till bilen"];
function defaults(){return{
  cfg:{ts:0,mode:"cycle",cyc:28,per:5,due:"",bname:"",bbirth:"",started:false,example:false,
    pill:{on:false,time:"21:00"},
    rem:{soon:true,late:true,fert:true,ovu:true,pill:true,log:false,feed:false,feedH:3,appt:true},
    theme:"auto",sound:false,click:true,toasts:true,
    babies:[],bid:"",goals:[],saved:[],jr:{},seenSt:"",partner:"",share:{on:false,code:"",name:"",what:{phase:true,period:true,mood:true,sym:true}}},
  days:{ts:0,d:{}},
  baby:{ts:0,feeds:[],diapers:[],sleeps:[],growth:[],run:null,other:[],types:[],sched:[]},
  preg:{ts:0,kicks:[],cons:[],bag:BAG.map(n=>({id:uid(),n,on:false})),appts:[],w:[]}}}
let D=defaults();
const KEYS=["cfg","days","baby","preg"];
function merge(def,v){const o={...def,...v};if(def.rem)o.rem={...def.rem,...(v.rem||{})};if(def.pill)o.pill={...def.pill,...(v.pill||{})};if(def.share){o.share={...def.share,...(v.share||{})};o.share.what={...def.share.what,...((v.share||{}).what||{})}}return o}
function loadLocal(){const def=defaults();KEYS.forEach(k=>{const v=lsGet("babiskoll."+k,null);if(v&&typeof v==="object")D[k]=merge(def[k],v)})}
/* Data lives on the device and, when the page runs signed in, in a private per-person store
   (data/users/<id>/ is private even from the page owner), so it follows you between devices. */
let col=null;const pend={},busy={};
function persist(k){D[k].ts=Date.now();lsSet("babiskoll."+k,D[k]);if(k==="cfg"||k==="days")partnerDirty();if(col&&!ANON){clearTimeout(pend[k]);pend[k]=setTimeout(()=>push(k),500)}}
async function push(k){if(!col)return;if(busy[k]){clearTimeout(pend[k]);pend[k]=setTimeout(()=>push(k),400);return}busy[k]=1;
  try{await col.doc(k).set(JSON.parse(JSON.stringify(D[k])))}catch(e){toast("Kunde inte spara online · Allt finns kvar på den här enheten","warn")}busy[k]=0}
const day=(iso,make)=>{let v=D.days.d[iso];if(!v&&make)v=D.days.d[iso]={};return v||{}};
function cleanDay(iso){const v=D.days.d[iso];if(!v)return;Object.keys(v).forEach(k=>{const x=v[k];if(x===""||x==null||x===0&&k!=="flow"||Array.isArray(x)&&!x.length||x===false)delete v[k]});if(v.flow===0)delete v.flow;if(!Object.keys(v).length)delete D.days.d[iso]}
/* Premium state shared by several files (declared here because start-up uses them). */
const SOLO=!(typeof claude!=="undefined"&&claude&&typeof claude.use==="function"),INAPP=/BabiskollApp/.test(navigator.userAgent);
let ANON=lsGet("babiskoll.anon",false),UID=null,DB=null,USER=null,TTS=undefined,DL=undefined;
let CHCOL=null,MYCH=null,CHERR=0,THR=null,PCOL=null,PUNSUB=null,PERR="",GOALS=[];
let LGALL=false,SETUPNEW=false,LASTSEG={i:"i",c:"c"},VSEG={},LDAY=null,SED=null,LPK="feedL",REPM=6,PREV="h",STORY=null,CHK=null,CHATS={},CROOM="alla",PSNAP=null,PTIMER=0,LIBQ="",LIBC="";
