/* Example data to look around with: six cycles with symptoms, temperatures and tests, a pregnancy in week 20 and a baby of almost four weeks. */
function seedExample(){const T=today(),keep=D.cfg;D=defaults();["theme","sound","click","toasts"].forEach(k=>D.cfg[k]=keep[k]);D.cfg.started=true;D.cfg.example=true;D.cfg.mode="cycle";
  let r=11;const rnd=()=>(r=r*16807%2147483647)/2147483647,pick=a=>a[Math.floor(rnd()*a.length)],add=(d,k,v)=>{const o=day(d,true);if(Array.isArray(v)){o[k]=[...new Set([...(o[k]||[]),...v])]}else o[k]=v};
  const lens=[28,30,27,29,28,29],st=[addD(T,-12)];for(let i=lens.length-1;i>=0;i--)st.unshift(addD(st[0],-lens[i]));
  st.forEach((s,ci)=>{const L=ci<lens.length?lens[ci]:28,ovd=L-13,per=4+Math.floor(rnd()*2),fl=[2,3,3,2,1,1];
    for(let i=0;i<L;i++){const d=addD(s,i);if(d>T)break;const cd=i+1,left=L-i;
      if(i<per)add(d,"flow",fl[i]);
      if(cd<=2)add(d,"sym",["kramp"]);if(cd===1&&rnd()<.6)add(d,"sym",["rygg"]);
      if(left<=3){add(d,"sym",["brost"]);if(rnd()<.6)add(d,"sym",["huvud"]);if(rnd()<.5)add(d,"sym",["akne"]);if(rnd()<.5)add(d,"sym",["svull"]);add(d,"mood",[pick(["irr","sving","kansl"])])}
      if(cd>=ovd-3&&cd<=ovd){add(d,"mood",[pick(["energi","glad","lust"])]);add(d,"dis",cd>=ovd-2?"agg":"kram")}
      else if(cd>per&&cd<ovd-3&&rnd()<.4)add(d,"dis","klibb");
      if(cd>per+1&&cd<ovd-4&&rnd()<.35)add(d,"mood",[pick(["lugn","glad"])]);
      if(cd>ovd+2&&left>3&&rnd()<.3)add(d,"sym",["trott"]);
      if(ci>=st.length-3){const base=cd<=ovd?36.38+rnd()*.16:36.72+rnd()*.16;add(d,"temp",Math.round(base*100)/100)}
      if(ci>=st.length-2&&cd>=ovd-4&&cd<=ovd)add(d,"ovu",cd===ovd?"pos":"neg");
      if(rnd()<.8)add(d,"sleep",6.5+Math.floor(rnd()*5)*.5);if(rnd()<.8)add(d,"water",4+Math.floor(rnd()*5));if(i%4===0)add(d,"w",Math.round((63.2+rnd()*.9)*10)/10);
      if(rnd()<.12)add(d,"sex",pick(["skydd","oskydd"]))}});
  add(addD(T,-14),"note","Ont i magen på morgonen, bättre efter promenad.");add(addD(T,-2),"note","Mycket energi idag!");
  D.cfg.due=addD(T,140);const now=Date.now(),H=36e5;
  D.preg.appts=[{id:uid(),n:"Rutinultraljud",d:addD(T,3),t:"10:30"},{id:uid(),n:"Barnmorskan",d:addD(T,17),t:"14:00"},{id:uid(),n:"Föräldrautbildning",d:addD(T,40),t:"18:00"}];
  D.preg.kicks=[{id:uid(),t:now-50*H,dur:15*6e4,ok:true},{id:uid(),t:now-26*H,dur:15*6e4,ok:true},{id:uid(),t:now-3*H,dur:15*6e4,ok:true}];D.preg.bag.slice(0,3).forEach(x=>x.on=true);
  D.cfg.bname="Elsa";D.cfg.bbirth=addD(T,-26);
  for(let h=166;h>0.5;h-=2.6+rnd()*.9){const t=now-h*H,k=pick(["L","R","L","R","B"]);D.baby.feeds.push(k==="B"?{id:uid(),t,type:"B",ml:pick([80,90,100])}:{id:uid(),t,type:k,min:10+Math.floor(rnd()*15)});
    D.baby.diapers.push({id:uid(),t:t+20*6e4,k:pick(["wet","wet","dirty","both"])});if(rnd()<.8)D.baby.sleeps.push({id:uid(),s:t+40*6e4,e:t+(40+60+rnd()*80)*6e4})}
  D.baby.growth=[{id:uid(),d:addD(T,-26),w:3480,l:50},{id:uid(),d:addD(T,-21),w:3390,l:0},{id:uid(),d:addD(T,-12),w:3820,l:52},{id:uid(),d:addD(T,-2),w:4250,l:54}];
  for(let i=0;i<4;i++){D.baby.other.push({id:uid(),t:at(addD(T,-i),"09:05"),k:"med",n:"D-droppar",v:"",note:""})}
  D.baby.other.push({id:uid(),t:now-26*H,k:"bath",note:"Gillade vattnet!"},{id:uid(),t:now-5*H,k:"pump",v:"110 ml · båda",note:""},{id:uid(),t:now-2*H,k:"tummy",v:"6 min",note:""});
  D.baby.sched=[{id:uid(),n:"Flaska (råd från BVC)",g:"feed",how:"after",times:[],every:3,from:"06:00",to:"22:00",days:[0,1,2,3,4,5,6],rem:false,on:true,mode:"baby"},{id:uid(),n:"D-droppar",g:"med",how:"times",times:["09:00"],every:3,from:"07:00",to:"21:00",days:[0,1,2,3,4,5,6],rem:true,on:true,mode:"baby"},{id:uid(),n:"Magläge",g:"tummy",how:"every",times:[],every:3,from:"08:00",to:"17:00",days:[0,1,2,3,4,5,6],rem:true,on:true,mode:"baby"},{id:uid(),n:"Läggdags",g:"sleep",how:"times",times:["19:00"],every:3,from:"07:00",to:"21:00",days:[0,1,2,3,4,5,6],rem:true,on:true,mode:"baby"}];
  KEYS.forEach(persist)}
