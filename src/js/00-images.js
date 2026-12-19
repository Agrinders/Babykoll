"use strict";
/* Custom illustrations (assets/). Each image keeps its emoji as fallback if the file is missing. */
const FRUIT={4:"poppy-seed",5:"sesame-seed",6:"lentil",7:"blueberry",8:"cherry",9:"olive",10:"strawberry",11:"chestnut",12:"lime",13:"lemon",14:"peach",15:"apple",16:"avocado",17:"pear",18:"bell-pepper",19:"mango",20:"banana",21:"carrot",22:"corn",23:"grapefruit",24:"cantaloupe",25:"cauliflower",26:"lettuce",27:"broccoli",28:"eggplant",29:"butternut",30:"cabbage",31:"coconut",32:"pineapple",33:"honeydew",34:"honeydew",35:"honeydew",36:"romaine",37:"chard",38:"watermelon-small",39:"watermelon-large",40:"pumpkin",41:"pumpkin",42:"pumpkin"};
const img=(p,fb,cls,alt)=>`<img src="assets/${p}.webp" class="ai ${cls||""}" alt="${alt||""}" data-fb="${fb||""}" draggable="false">`;
const fruitImg=(w,cls)=>img("size/"+FRUIT[Math.min(42,Math.max(4,w))],WEEKS[Math.min(42,Math.max(4,w))][1],cls,WEEKS[Math.min(42,Math.max(4,w))][0]);
const babyImg=(w,cls)=>img("size/baby-"+(w<14?"early":w<28?"mid":"late"),"👶",cls,"Bebisen");
const modeImg=(m,cls)=>img("modes/"+m,MODES[m][1],cls);
document.addEventListener("error",e=>{const t=e.target;if(t&&t.tagName==="IMG"&&t.classList.contains("ai"))t.replaceWith(document.createTextNode(t.dataset.fb||""))},true);
/* Round quick-action icons: duotone (soft fill + line) in a colour per action. */
const rai=(c,body)=>[c,`<svg class="rai" viewBox="0 0 32 32" aria-hidden="true">${body}</svg>`];
const RAI={
 drop:rai("var(--per)",'<path class="f" d="M16 4.5c4.6 5.4 8 9.6 8 14a8 8 0 0 1-16 0c0-4.4 3.4-8.6 8-14z"/><path d="M16 4.5c4.6 5.4 8 9.6 8 14a8 8 0 0 1-16 0c0-4.4 3.4-8.6 8-14z"/><path d="M12.5 19.5a3.6 3.6 0 0 0 3.5 3.3"/>'),
 symptom:rai("#8A6FD6",'<rect class="f" x="7" y="5" width="18" height="22" rx="4"/><rect x="7" y="5" width="18" height="22" rx="4"/><path d="M12 5V3.8M20 5V3.8"/><path d="M16 20.5s-4.2-2.6-4.2-5.4a2.2 2.2 0 0 1 4.2-.9 2.2 2.2 0 0 1 4.2.9c0 2.8-4.2 5.4-4.2 5.4z"/>'),
 sex:rai("#EE4D7A",'<path class="f" d="M12.5 24s-7-4.4-7-9.6a3.9 3.9 0 0 1 7-2.4 3.9 3.9 0 0 1 7 2.4c0 5.2-7 9.6-7 9.6z"/><path d="M12.5 24s-7-4.4-7-9.6a3.9 3.9 0 0 1 7-2.4 3.9 3.9 0 0 1 7 2.4c0 5.2-7 9.6-7 9.6z"/><path d="M20.8 10.2a3.3 3.3 0 0 1 5.7 2.3c0 2.6-2.3 5-4.4 6.6"/>'),
 temp:rai("#E0803F",'<path class="f" d="M13 19.2V7.5a3 3 0 0 1 6 0v11.7a5.5 5.5 0 1 1-6 0z"/><path d="M13 19.2V7.5a3 3 0 0 1 6 0v11.7a5.5 5.5 0 1 1-6 0z"/><circle cx="16" cy="23.5" r="2.2" fill="currentColor"/><path d="M16 21.3V12M22.5 9h2.5M22.5 13h2.5"/>'),
 weight:rai("#1F9E92",'<rect class="f" x="5.5" y="6" width="21" height="21" rx="6"/><rect x="5.5" y="6" width="21" height="21" rx="6"/><path d="M11 14.5a6.4 6.4 0 0 1 10 0"/><path d="M16 15l1.8-2.6"/>'),
 growth:rai("var(--pen)",'<rect class="f" x="9" y="3.5" width="9" height="25" rx="2.5"/><rect x="9" y="3.5" width="9" height="25" rx="2.5"/><path d="M9 8.5h3.5M9 13h5M9 17.5h3.5M9 22h5"/><circle cx="23.5" cy="10" r="2.6"/><path d="M20 19.5c.3-3 1.6-5 3.5-5s3.2 2 3.5 5"/>'),
 breastL:rai("#1F9E92",'<path class="f" d="M16 5c4.4 5 7.6 9 7.6 13.2a7.6 7.6 0 0 1-15.2 0C8.4 14 11.6 10 16 5z"/><path d="M16 5c4.4 5 7.6 9 7.6 13.2a7.6 7.6 0 0 1-15.2 0C8.4 14 11.6 10 16 5z"/><path d="M13.2 15.5l2.8 6 2.8-6" stroke-width="2.2"/>'),
 breastR:rai("#1F9E92",'<path class="f" d="M16 5c4.4 5 7.6 9 7.6 13.2a7.6 7.6 0 0 1-15.2 0C8.4 14 11.6 10 16 5z"/><path d="M16 5c4.4 5 7.6 9 7.6 13.2a7.6 7.6 0 0 1-15.2 0C8.4 14 11.6 10 16 5z"/><path d="M13.3 15v7M18.7 15v7M13.3 18.5h5.4" stroke-width="2.2"/>'),
 diaper:rai("#8A6FD6",'<path class="f" d="M5 9h22l-1.6 6.5A9.6 9.6 0 0 1 16 23a9.6 9.6 0 0 1-9.4-7.5z"/><path d="M5 9h22l-1.6 6.5A9.6 9.6 0 0 1 16 23a9.6 9.6 0 0 1-9.4-7.5z"/><path d="M10.5 9v3.5M21.5 9v3.5"/><circle cx="16" cy="15.5" r="1.4" fill="currentColor"/>'),
 sleep:rai("#5A6FD6",'<path class="f" d="M24.5 19.2A9.8 9.8 0 0 1 12.8 7.5a9.8 9.8 0 1 0 11.7 11.7z"/><path d="M24.5 19.2A9.8 9.8 0 0 1 12.8 7.5a9.8 9.8 0 1 0 11.7 11.7z"/><path d="M21 5.5l.7 1.6 1.6.7-1.6.7-.7 1.6-.7-1.6-1.6-.7 1.6-.7zM25.5 11l.5 1 1 .5-1 .5-.5 1-.5-1-1-.5 1-.5z" fill="currentColor" stroke-width="1"/>')};
/* Logg icons: one picture per kind of entry. Breastfeeding gets a V or H badge. Own buttons keep their emoji. */
const LIMG={feedL:"breastfeed",feedR:"breastfeed",bottle:"bottle",solid:"solid-food",diaper:"diaper",sleep:"sleep",pump:"pump",med:"medicine",bath:"bath",tummy:"tummy-time",temp:"thermometer",vit:"vitamins",water:"water",train:"training",
  feed:"bottle",custom:"custom"};
function lic(k,cls){const f=LIMG[k];const em=k==="custom"?"➕":k.startsWith("c:")?gInfo(k)[0]:(LACT[k]||GRP[k]||["•"])[0];
  if(!f)return`<span class="lie ${cls||""}">${em}</span>`;
  const b=k==="feedL"?"V":k==="feedR"?"H":"";return`<span class="lic ${cls||""}">${img("log/"+f,em,"",(LACT[k]||GRP[k]||[,""])[1])}${b?`<i>${b}</i>`:""}</span>`}
/* Library, Symtomkollen and tool pictures. Emoji stay as fallback and in text that leaves the app. */
const AIMG={faser:"lib/phases",fertil:"lib/fertile-window",bbt:"log/thermometer",test:"lib/test",vark:"lib/heat-pad",pms:"lib/pms",flyt:"lib/discharge",folsyra:"lib/folate",spark:"lib/footprints",vark2:"lib/stopwatch",amning:"log/breastfeed",somn:"lib/crib",
  implant:"now/period",mat:"lib/pregnancy-food",illa:"lib/nausea",fog:"lib/pillow",forlfas:"lib/wave",sexgrav:"lib/hearts",lust:"lib/rose",endo:"lib/magnifier",ttctid:"lib/hourglass",efter:"lib/tea",feber:"log/thermometer",kolik:"lib/pacifier",smak:"lib/baby-spoon",ddrop:"lib/vitamin-d"};
const CIMG={mensvark:"lib/heat-pad",sen:"lib/late-calendar",flyt:"lib/discharge",blod:"now/period",rorelse:"lib/footprints",preek:"lib/blood-pressure",bfeber:"log/thermometer"};
function aic(a){return AIMG[a.id]?img(AIMG[a.id],a.em,"",""):a.em}
function cic(c){return CIMG[c.id]?img(CIMG[c.id],c.em,"",""):c.em}
