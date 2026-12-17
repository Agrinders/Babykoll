/* Cycle maths. Periods come from the days with bleeding logged; predictions use the last six cycles.
   A positive ovulation test or a temperature rise (3 readings over the 6 before, the third ≥0.2° higher) confirms ovulation. */
function periods(){const ds=Object.keys(D.days.d).filter(k=>D.days.d[k].flow>0).sort(),out=[];for(const k of ds){const p=out[out.length-1];if(p&&diffD(p.e,k)<=2)p.e=k;else out.push({s:k,e:k})}out.forEach(p=>p.len=diffD(p.s,p.e)+1);return out}
function stats(){const P=periods(),T=today(),cl=[];
  for(let i=1;i<P.length;i++){const L=diffD(P[i-1].s,P[i].s);cl.push({s:P[i-1].s,e:addD(P[i].s,-1),len:L,per:P[i-1].len,ok:L>=18&&L<=45})}
  const rec=cl.filter(c=>c.ok).slice(-6).map(c=>c.len),cyc=rec.length?Math.round(avg(rec)):D.cfg.cyc;
  const fin=P.filter((p,i)=>i<P.length-1||diffD(p.e,T)>=2).slice(-6).map(p=>p.len),per=fin.length?Math.round(avg(fin)):D.cfg.per;
  const vari=rec.length>1?Math.max(...rec)-Math.min(...rec):null;
  return{P,cl,cyc,per,vari,last:P[P.length-1]||null,T,n:rec.length}}
function temps(s,e){return Object.keys(D.days.d).filter(k=>k>=s&&k<=e&&D.days.d[k].temp).sort().map(k=>({d:k,t:D.days.d[k].temp}))}
function ovuIn(s,e){const pos=Object.keys(D.days.d).filter(k=>k>=s&&k<=e&&D.days.d[k].ovu==="pos").sort();if(pos.length)return{d:addD(pos[0],1),how:"test"};
  const t=temps(s,e);for(let i=6;i+2<t.length;i++){const base=Math.max(...t.slice(i-6,i).map(x=>x.t));if(t[i].t>base&&t[i+1].t>base&&t[i+2].t>=base+.2)return{d:addD(t[i].d,-1),how:"temp",cover:base}}return null}
let MAP={},ST=null,CUR=null;
function compute(){ST=stats();MAP={};CUR=null;const T=ST.T,mk=(d,k)=>{(MAP[d]=MAP[d]||{})[k]=1};
  const fert=(ov,o)=>{for(let i=-5;i<=1;i++)mk(addD(ov,i),"f");mk(ov,"o");if(o)mk(ov,"oc")};
  ST.P.forEach(p=>{for(let d=p.s;d<=p.e;d=addD(d,1))mk(d,"p")});
  if(D.cfg.mode==="preg"||D.cfg.mode==="baby"||!ST.last)return;
  ST.cl.forEach(c=>{if(!c.ok)return;const o=ovuIn(c.s,c.e);fert(o?o.d:addD(c.e,-13),o)});
  const L=ST.last.s,o=ovuIn(L,T);let n1=addD(L,ST.cyc);if(o&&diffD(L,o.d)>8)n1=addD(o.d,14);
  const late=Math.max(0,diffD(n1,T)),ov=o?o.d:addD(n1,-14);
  if(diffD(L,ov)>ST.per)fert(ov,o);
  const base=late>0?addD(T,1):n1;
  for(let k=0;k<7;k++){const s=addD(base,k*ST.cyc);for(let j=0;j<ST.per;j++){const d=addD(s,j);if(!(MAP[d]&&MAP[d].p))mk(d,"pp")}fert(addD(s,ST.cyc-14),null)}
  CUR={L,cd:diffD(L,T)+1,next:late>0?null:n1,to:late>0?0:diffD(T,n1),late,ov,o,inPer:!!(MAP[T]&&MAP[T].p),cyc:ST.cyc,per:ST.per}}
const cls=iso=>{const m=MAP[iso];if(!m)return"";return m.p?"dp-p":m.pp?"dp-pp":m.o?"dp-o":m.f?"dp-f":""};
function chance(iso){const m=MAP[iso]||{};if(m.p)return 0;if(m.o)return 2;if(!m.f)return 0;for(let i=1;i<=2;i++)if((MAP[addD(iso,i)]||{}).o)return 2;return 1}
const CH=["Låg","Medel","Hög"];
/* Which part of the cycle a date falls in, for the symptom patterns. */
function phaseOf(iso){const P=ST.P;let i=-1;for(let j=0;j<P.length;j++)if(P[j].s<=iso)i=j;if(i<0)return null;const p=P[i],cd=diffD(p.s,iso)+1,len=P[i+1]?diffD(p.s,P[i+1].s):ST.cyc;if(len>45)return null;
  if(cd<=p.len)return"mens";const left=len-cd+1,ovd=len-14;if(left<=5)return"pms";if(cd>=ovd-4&&cd<=ovd+1)return"fertil";return cd<ovd?"follikel":"luteal"}
const PHN={mens:"Mens",follikel:"Follikelfas",fertil:"Fertilt fönster",luteal:"Lutealfas",pms:"Dagarna före mens"};
const PHC={mens:"var(--per)",follikel:"#f2a7c0",fertil:"var(--fer)",luteal:"var(--lav)",pms:"#e6a24a"};
function pregInfo(){const due=D.cfg.due;if(!due)return null;const lmp=addD(due,-280),g=diffD(lmp,today());return{lmp,due,g,w:Math.floor(g/7),d:((g%7)+7)%7,left:diffD(today(),due),tri:g<98?1:g<196?2:3}}
function babyAge(){const b=D.cfg.bbirth;if(!b)return null;const d=diffD(b,today());if(d<0)return{d,txt:"inte född än"};if(d<14)return{d,txt:d===0?"född idag":d+(d===1?" dag":" dagar")+" gammal"};
  if(d<84){const w=Math.floor(d/7),r=d%7;return{d,txt:w+" veckor"+(r?" och "+r+(r===1?" dag":" dagar"):"")}}
  const bd=dOf(b),t=new Date();let m=(t.getFullYear()-bd.getFullYear())*12+t.getMonth()-bd.getMonth();if(t.getDate()<bd.getDate())m--;return{d,txt:m<24?m+" månader":Math.floor(m/12)+" år"}}
