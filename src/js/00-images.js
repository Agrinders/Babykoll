"use strict";
/* Custom illustrations (assets/). Each image keeps its emoji as fallback if the file is missing. */
const FRUIT={4:"poppy-seed",5:"sesame-seed",6:"lentil",7:"blueberry",8:"cherry",9:"olive",10:"strawberry",11:"chestnut",12:"lime",13:"lemon",14:"peach",15:"apple",16:"avocado",17:"pear",18:"bell-pepper",19:"mango",20:"banana",21:"carrot",22:"corn",23:"grapefruit",24:"cantaloupe",25:"cauliflower",26:"lettuce",27:"broccoli",28:"eggplant",29:"butternut",30:"cabbage",31:"coconut",32:"pineapple",33:"honeydew",34:"honeydew",35:"honeydew",36:"romaine",37:"chard",38:"watermelon-small",39:"watermelon-large",40:"pumpkin",41:"pumpkin",42:"pumpkin"};
const img=(p,fb,cls,alt)=>`<img src="assets/${p}.webp" class="ai ${cls||""}" alt="${alt||""}" data-fb="${fb||""}" draggable="false">`;
const fruitImg=(w,cls)=>img("size/"+FRUIT[Math.min(42,Math.max(4,w))],WEEKS[Math.min(42,Math.max(4,w))][1],cls,WEEKS[Math.min(42,Math.max(4,w))][0]);
const babyImg=(w,cls)=>img("size/baby-"+(w<14?"early":w<28?"mid":"late"),"👶",cls,"Bebisen");
const modeImg=(m,cls)=>img("modes/"+m,MODES[m][1],cls);
document.addEventListener("error",e=>{const t=e.target;if(t&&t.tagName==="IMG"&&t.classList.contains("ai"))t.replaceWith(document.createTextNode(t.dataset.fb||""))},true);
