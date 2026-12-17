/* Cycle maths, set from the evidence review (December 2026):
   - Next period: median of your last six cycles (outliers removed relative to your own median, as in the Apple Women's Health Study),
     blended with your stated cycle length until three cycles are logged. Shown as a range, since personal spread is typically
     2.6–3.8 days SD (Bull 2019; Apple 2023) and average app errors are several days (Li 2021).
   - Ovulation: next period minus your own luteal length (default 13 days; mean 12.4–12.8 in Bull 2019 and Soumpasis 2020), ±2 days.
     A positive LH test (ovulation within ~24 h, Guermandi 2001) or a temperature rise (3 over 6, Sensiplan) confirms it.
   - Fertile window: the 5 days before ovulation and the day itself (Wilcox 2000; Dunson 1999). Chance is near zero after ovulation. */
const med=a=>{const s=[...a].sort((x,y)=>x-y),n=s.length;return n?(n%2?s[(n-1)/2]:(s[n/2-1]+s[n/2])/2):null};
const sdev=a=>{if(a.length<2)return null;const m=avg(a);return Math.sqrt(a.reduce((t,x)=>t+(x-m)**2,0)/(a.length-1))};
function periods(){const ds=Object.keys(D.days.d).filter(k=>D.days.d[k].flow>0).sort(),out=[];for(const k of ds){const p=out[out.length-1];if(p&&diffD(p.e,k)<=2)p.e=k;else out.push({s:k,e:k})}out.forEach(p=>p.len=diffD(p.s,p.e)+1);return out}
function stats(){const P=periods(),T=today(),cl=[];
  for(let i=1;i<P.length;i++){const L=diffD(P[i-1].s,P[i].s);cl.push({s:P[i-1].s,e:addD(P[i].s,-1),len:L,per:P[i-1].len})}
  const raw=cl.map(c=>c.len).filter(x=>x>=15&&x<=90),m0=med(raw.slice(-12)),gaps=[];for(let i=1;i<raw.length;i++)gaps.push(Math.abs(raw[i]-raw[i-1]));
  const cap=raw.length>=3?m0+(med(gaps)||2)+15:45;cl.forEach(c=>c.ok=c.len>=18&&c.len<=Math.min(60,cap));
  const rec=cl.filter(c=>c.ok).slice(-6).map(c=>c.len),n=rec.length,mc=n?med(rec):D.cfg.cyc;
  const cyc=Math.round(n>=3?mc:(n*mc+(3-n)*D.cfg.cyc)/3),sd=n>=3?Math.max(1.5,sdev(rec)):null;
  const fin=P.filter((p,i)=>i<P.length-1||diffD(p.e,T)>=2).slice(-6).map(p=>p.len),per=Math.round(fin.length?med(fin):D.cfg.per);
  const vari=n>=3?Math.max(...rec)-Math.min(...rec):null;
  const luts=[];cl.forEach(c=>{if(!c.ok)return;const o=ovuIn(c.s,c.e);if(o){const l=diffD(o.d,addD(c.e,1));if(l>=8&&l<=18)luts.push(l)}});const lut=luts.length?Math.round(med(luts)):13;
  const w=n<3?4:Math.max(2,Math.min(6,Math.round(1.5*sd)));
  return{P,cl,cyc,per,vari,sd,last:P[P.length-1]||null,T,n,lut,luts:luts.length,w}}
function temps(s,e){return Object.keys(D.days.d).filter(k=>k>=s&&k<=e&&D.days.d[k].temp).sort().map(k=>({d:k,t:D.days.d[k].temp}))}
function ovuIn(s,e){const pos=Object.keys(D.days.d).filter(k=>k>=s&&k<=e&&D.days.d[k].ovu==="pos").sort();if(pos.length)return{d:addD(pos[0],1),how:"test"};
  const t=temps(s,e);for(let i=6;i+2<t.length;i++){const base=Math.max(...t.slice(i-6,i).map(x=>x.t));if(t[i].t>base&&t[i+1].t>base&&t[i+2].t>=base+.2)return{d:addD(t[i].d,-1),how:"temp",cover:base}}return null}
let MAP={},ST=null,CUR=null;
function compute(){ST=stats();MAP={};CUR=null;const T=ST.T,mk=(d,k)=>{(MAP[d]=MAP[d]||{})[k]=1};
  /* Confirmed ovulation: fertile 5 days before and the day itself. Estimated: widened by the ±2-day uncertainty. */
  const fert=(ov,o)=>{const a=o?-5:-6,b=o?0:2;for(let i=a;i<=b;i++)mk(addD(ov,i),"f");mk(ov,"o");if(o)mk(ov,"oc");for(let i=-2;i<=0;i++)mk(addD(ov,i),"hi")};
  ST.P.forEach(p=>{for(let d=p.s;d<=p.e;d=addD(d,1))mk(d,"p")});
  if(D.cfg.mode==="preg"||D.cfg.mode==="baby"||!ST.last)return;
  ST.cl.forEach(c=>{if(!c.ok)return;const o=ovuIn(c.s,c.e);fert(o?o.d:addD(c.e,1-ST.lut),o)});
  const L=ST.last.s,o=ovuIn(L,T);let n1=addD(L,ST.cyc);if(o&&diffD(L,o.d)>8)n1=addD(o.d,ST.lut);
  const w=o?Math.min(ST.w,3):ST.w,hi=addD(n1,w),lo=addD(n1,-w),late=T>hi?diffD(n1,T):0,ov=o?o.d:addD(n1,-ST.lut);
  if(diffD(L,ov)>ST.per)fert(ov,o);
  const base=late>0?addD(T,1):n1;
  for(let k=0;k<7;k++){const s=addD(base,k*ST.cyc);for(let j=0;j<ST.per;j++){const d=addD(s,j);if(!(MAP[d]&&MAP[d].p))mk(d,"pp")}fert(addD(s,ST.cyc-ST.lut),null)}
  CUR={L,cd:diffD(L,T)+1,next:late>0?null:n1,lo,hi,w,to:late>0?0:diffD(T,n1),late,inWin:!late&&T>=lo,ov,o,inPer:!!(MAP[T]&&MAP[T].p),cyc:ST.cyc,per:ST.per,n:ST.n,lut:ST.lut}}
const cls=iso=>{const m=MAP[iso];if(!m)return"";return m.p?"dp-p":m.pp?"dp-pp":m.o?"dp-o":m.f?"dp-f":""};
/* 2 = high (the two days before ovulation and the day itself), 1 = medium (rest of the window), 0 = low. */
function chance(iso){const m=MAP[iso]||{};if(m.p)return 0;if(m.hi)return 2;return m.f?1:0}
const CH=["Låg","Medel","Hög"];
const rangeTxt=(a,b)=>{const A=dOf(a),B=dOf(b);return A.getMonth()===B.getMonth()?A.getDate()+"–"+fmtD(b):fmtD(a)+" – "+fmtD(b)};
/* Which part of the cycle a date falls in, for the symptom patterns. */
function phaseOf(iso){const P=ST.P;let i=-1;for(let j=0;j<P.length;j++)if(P[j].s<=iso)i=j;if(i<0)return null;const p=P[i],cd=diffD(p.s,iso)+1,len=P[i+1]?diffD(p.s,P[i+1].s):ST.cyc;if(len>45)return null;
  if(cd<=p.len)return"mens";const left=len-cd+1,ovd=len-(ST?ST.lut:13);if(left<=5)return"pms";if(cd>=ovd-4&&cd<=ovd+1)return"fertil";return cd<ovd?"follikel":"luteal"}
const PHN={mens:"Mens",follikel:"Follikelfas",fertil:"Fertilt fönster",luteal:"Lutealfas",pms:"Dagarna före mens"};
const PHC={mens:"var(--per)",follikel:"#f2a7c0",fertil:"var(--fer)",luteal:"var(--lav)",pms:"#e6a24a"};
function pregInfo(){const due=D.cfg.due;if(!due)return null;const lmp=addD(due,-280),g=diffD(lmp,today());return{lmp,due,g,w:Math.floor(g/7),d:((g%7)+7)%7,left:diffD(today(),due),tri:g<98?1:g<196?2:3}}
function babyAge(){const b=D.cfg.bbirth;if(!b)return null;const d=diffD(b,today());if(d<0)return{d,txt:"inte född än"};if(d<14)return{d,txt:d===0?"född idag":d+(d===1?" dag":" dagar")+" gammal"};
  if(d<84){const w=Math.floor(d/7),r=d%7;return{d,txt:w+" veckor"+(r?" och "+r+(r===1?" dag":" dagar"):"")}}
  const bd=dOf(b),t=new Date();let m=(t.getFullYear()-bd.getFullYear())*12+t.getMonth()-bd.getMonth();if(t.getDate()<bd.getDate())m--;return{d,txt:m<24?m+" månader":Math.floor(m/12)+" år"}}
