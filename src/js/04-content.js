const FLOW=["Ingen","Lätt","Medel","Kraftig","Mycket kraftig"];
const SYM=[["kramp","Kramper"],["brost","Ömma bröst"],["huvud","Huvudvärk"],["akne","Finnar"],["rygg","Ryggont"],["svull","Uppsvälld"],["trott","Trötthet"],["illa","Illamående"],["sug","Sug efter mat"],["somn","Sömnsvårigheter"],["yrsel","Yrsel"],["mage","Magbesvär"],["bra","Mår bra"]];
const SYMP=[["hals","Halsbränna"],["fog","Foglossning"],["svben","Svullna ben"],["sammandr","Sammandragningar"],["kiss","Kissar ofta"]];
const MOOD=[["lugn","Lugn"],["glad","Glad"],["energi","Energisk"],["irr","Irriterad"],["ledsen","Ledsen"],["orolig","Orolig"],["sving","Humörsvängningar"],["kansl","Känslig"],["lag","Låg energi"],["lust","Sexlust"]];
const DIS=[["torr","Torr"],["klibb","Klibbig"],["kram","Krämig"],["agg","Äggvitelik"],["vatt","Vattnig"],["flack","Stänkblödning"],["ovan","Ovanlig"]];
const SEX=[["ingen","Inget"],["skydd","Skyddat"],["oskydd","Oskyddat"],["sjalv","Onani"]];
const ALLSYM=Object.fromEntries([...SYM,...SYMP,...MOOD].map(([k,n])=>[k,n]));
/* Pregnancy week by week: fruit for size, rough length and weight, one line on development. Figures are typical averages. */
const WEEKS={
4:["ett vallmofrö","🌱","0,1 cm","","Det befruktade ägget har fäst i livmoderslemhinnan. Ett graviditetstest kan börja visa positivt."],
5:["ett sesamfrö","🌱","0,2 cm","","Hjärtat börjar bildas, liksom neuralröret som blir hjärna och ryggmärg."],
6:["en lins","🌱","0,5 cm","","Hjärtat har börjat slå. Små knoppar som blir armar och ben syns."],
7:["ett blåbär","🫐","1 cm","","Hjärnan växer snabbt och ansiktsdragen börjar formas."],
8:["ett körsbär","🍒","1,6 cm","1 g","Fingrar och tår börjar bildas. Embryot rör sig, men det känns inte än."],
9:["en oliv","🫒","2,3 cm","2 g","Alla viktiga organ finns nu i anlag. Från och med nu kallas det foster."],
10:["en jordgubbe","🍓","3 cm","4 g","Naglar och hårsäckar börjar bildas och njurarna börjar arbeta."],
11:["en kastanj","🌰","4 cm","7 g","Fostret kan öppna och knyta händerna. Huvudet är ungefär halva längden."],
12:["en lime","🍋","5,5 cm","14 g","Reflexer utvecklas – fostret kan suga och svälja. Vanlig tid för KUB-test om du valt det."],
13:["en citron","🍋","7 cm","23 g","Stämbanden bildas. Risken för missfall minskar tydligt efter första trimestern."],
14:["en persika","🍑","8,5 cm","45 g","Andra trimestern börjar. Många mår bättre nu när illamåendet släpper."],
15:["ett äpple","🍎","10 cm","70 g","Skelettet blir hårdare och fostret kan uppfatta ljus genom ögonlocken."],
16:["en avokado","🥑","11,5 cm","100 g","Rörelserna blir mer samordnade. Vissa känner de första fladdrande rörelserna."],
17:["ett päron","🍐","13 cm","140 g","Fett börjar lagras under huden och navelsträngen blir starkare."],
18:["en paprika","🫑","14 cm","190 g","Fostret kan börja höra ljud. Rutinultraljudet görs ofta vecka 18–20."],
19:["en mango","🥭","15 cm","240 g","Huden täcks av fosterfett (vernix) som skyddar i fostervattnet."],
20:["en banan","🍌","25 cm*","300 g","Halvvägs! *Från och med nu mäts längden från huvud till häl."],
21:["en morot","🥕","27 cm","360 g","Fostret sväljer fostervatten och känner smaker från det du äter."],
22:["en majskolv","🌽","28 cm","430 g","Ögonbryn och ögonfransar syns och greppet blir starkare."],
23:["en grapefrukt","🍊","29 cm","500 g","Lungorna börjar förbereda sig för att andas."],
24:["en kantalupmelon","🍈","30 cm","600 g","Fostret har en egen rytm av sömn och vakenhet."],
25:["en blomkål","🥦","34 cm","660 g","Fostret reagerar på röster det känner igen."],
26:["ett salladshuvud","🥬","35 cm","760 g","Ögonen börjar öppnas och lungorna bildar surfaktant."],
27:["en broccoli","🥦","36 cm","875 g","Hjärnan är mycket aktiv. Snart börjar tredje trimestern."],
28:["en aubergine","🍆","37 cm","1 kg","Tredje trimestern. Lär dig ditt barns rörelsemönster och kolla det varje dag."],
29:["en butternutpumpa","🎃","38 cm","1,2 kg","Muskler och lungor mognar och sparkarna blir kraftigare."],
30:["ett kålhuvud","🥬","40 cm","1,3 kg","Benmärgen tar över bildningen av röda blodkroppar."],
31:["en kokosnöt","🥥","41 cm","1,5 kg","Fostret kan vrida huvudet från sida till sida."],
32:["en ananas","🍍","42 cm","1,7 kg","Många foster vänder sig nu med huvudet nedåt."],
33:["en honungsmelon","🍈","44 cm","1,9 kg","Skallbenen är fortfarande mjuka inför förlossningen."],
34:["en melon","🍈","45 cm","2,1 kg","Nervsystem och lungor fortsätter att mogna."],
35:["en stor melon","🍈","46 cm","2,4 kg","Det blir trångt – rörelserna känns mer som knuffar och vridningar."],
36:["en romansallad","🥬","47 cm","2,6 kg","Fostret går upp ungefär 30 g om dagen. Dags att packa BB-väskan."],
37:["en mangoldknippe","🥬","48 cm","2,9 kg","Från vecka 37+0 räknas barnet som fullgånget."],
38:["en liten vattenmelon","🍉","49 cm","3,1 kg","Lungorna är redo och fosterfettet börjar lossna."],
39:["en vattenmelon","🍉","50 cm","3,3 kg","Hjärnan växer fortfarande snabbt."],
40:["en pumpa","🎃","51 cm","3,5 kg","Beräknat förlossningsdatum! Bara en liten del av alla barn föds exakt på BF."],
41:["en stor pumpa","🎃","51 cm","3,6 kg","Efter BF följer barnmorskan upp dig extra noga."],
42:["en jättepumpa","🎃","52 cm","3,7 kg","Senast runt vecka 42 brukar förlossningen sättas igång."]};
const ART=[
{id:"faser",c:"c1",em:"🌙",m:"cykel",t:"Cykelns fyra faser",b:[["Mens","Livmoderslemhinnan stöts bort. Blödningen pågår oftast 3–7 dagar."],["Follikelfasen","Östrogenet stiger och ett ägg mognar. Många känner mer energi."],["Ägglossning","Ägget släpps, oftast ungefär 14 dagar före nästa mens – inte nödvändigtvis dag 14."],["Lutealfasen","Progesteron dominerar. Kroppstemperaturen stiger något och PMS-besvär kan komma de sista dagarna."]]},
{id:"fertil",c:"c2",em:"✨",m:"ttc",t:"Ditt fertila fönster",b:[["Sex dagar","Spermier kan överleva upp till fem dagar och ägget ungefär ett dygn. Därför är du fertil cirka fem dagar före ägglossningen och dagen då den sker."],["Högst chans","Chansen är som störst de två dagarna före ägglossningen och själva ägglossningsdagen."],["Tecken","Äggvitelika flytningar, positivt ägglossningstest och en temperaturhöjning efteråt är tecken du kan logga."],["Inte ett preventivmedel","Prognoser i appen är uppskattningar och ska inte användas som skydd mot graviditet."]]},
{id:"bbt",c:"c5",em:"🌡️",m:"ttc",t:"Så mäter du morgontemp",b:[["Varje morgon","Mät direkt när du vaknar, innan du stiger upp, helst vid samma tid och med samma termometer."],["Vad du letar efter","Efter ägglossningen stiger temperaturen med ungefär 0,2–0,5 °C och ligger kvar högt fram till mens."],["Bekräftelse","Bäbiskoll bekräftar ägglossning när tre mätningar ligger över de sex föregående och den tredje är minst 0,2° högre."],["Felkällor","Sjukdom, alkohol, lite sömn och resor kan påverka värdet."]]},
{id:"test",c:"c3",em:"🧪",m:"ttc",t:"När kan jag testa?",b:[["Från utebliven mens","De flesta graviditetstest är pålitliga från dagen då mensen skulle ha kommit."],["Morgonurin","Tidigt i graviditeten är morgonurinen mest koncentrerad och ger säkrast svar."],["Svagt streck","Ett svagt streck brukar betyda positivt. Testa igen om två–tre dagar om du är osäker."],["Positivt?","Kontakta barnmorskemottagningen för att boka in ditt första besök."]]},
{id:"vark",c:"c4",em:"🔥",m:"cykel",t:"Lindra mensvärk",b:[["Värme","En värmekudde eller ett varmt bad slappnar av livmodermuskeln."],["Rörelse","Promenader och lätt träning kan minska krampen för många."],["Receptfritt","Smärtstillande som ibuprofen eller naproxen fungerar ofta bra. Följ bipacksedeln."],["Sök vård","Om värken är så svår att du inte kan gå till skola eller jobb, eller om den förändrats, kontakta vården – till exempel via 1177."]]},
{id:"pms",c:"c3",em:"💭",m:"cykel",t:"PMS – vad är normalt?",b:[["Vanligt","Många får humörsvängningar, ömma bröst och svullnad dagarna före mens."],["Mönster","Under Analys visar Bäbiskoll vilka besvär som återkommer i samma fas."],["PMDS","Om humöret påverkas så mycket att vardagen inte fungerar kan det vara PMDS. Det går att behandla – prata med vården."]]},
{id:"flyt",c:"c2",em:"💧",m:"cykel",t:"Flytningar under cykeln",b:[["Efter mens","Ofta torrt eller klibbigt."],["Före ägglossning","Flytningarna blir krämiga, sedan klara och töjbara som äggvita – ett tecken på hög fertilitet."],["Efter ägglossning","Tjockare och mindre."],["Hör av dig","Om flytningarna luktar illa, kliar eller ändrar färg, kontakta vården."]]},
{id:"folsyra",c:"c1",em:"🥦",m:"ttc",t:"Folsyra före och under graviditet",b:[["Rekommendation","Livsmedelsverket rekommenderar ett tillskott på 400 mikrogram folsyra om dagen om du kan bli gravid, och under graviditetens första tolv veckor."],["Varför","Folsyra minskar risken för ryggmärgsbråck hos barnet."]]},
{id:"spark",c:"c5",em:"👣",m:"preg",t:"Lär känna rörelserna",b:[["Från vecka 28","Lär dig hur ditt barn brukar röra sig och lägg märke till det varje dag."],["Minskade rörelser","Om rörelserna blir färre, svagare eller ändrar mönster – ring förlossningen direkt, även på natten. Vänta inte till nästa dag."],["Räknaren","Sparkräknaren i Bäbiskoll hjälper dig se hur lång tid tio rörelser brukar ta."]]},
{id:"vark2",c:"c4",em:"⏱️",m:"preg",t:"Värkar – när ska jag ringa?",b:[["Ring först","Ring alltid förlossningen innan du åker in. De frågar om värkarna, vattnet och rörelserna."],["Täta värkar","Värkar som kommer regelbundet var 3–5 minut och varar runt en minut är ett vanligt tecken på att det är dags att ringa."],["Ring direkt","Vid blödning, grönt eller brunt fostervatten, minskade rörelser eller feber – ring direkt."]]},
{id:"amning",c:"c3",em:"🍼",m:"baby",t:"De första veckorna",b:[["Mat ofta","Nyfödda äter ofta, vanligen 8–12 gånger per dygn."],["Blöjor","Efter första veckan är minst sex blöta blöjor per dygn ett tecken på att barnet får i sig tillräckligt."],["Hjälp finns","BVC och amningshjälpen kan svara på frågor om amning och flaskmatning."]]},
{id:"somn",c:"c5",em:"😴",m:"baby",t:"Säker sömn",b:[["På rygg","Låt bebisen sova på rygg i egen säng med fast madrass."],["Inget löst","Inga kuddar, gosedjur eller lösa filtar i sängen de första månaderna."],["Rökfritt","En rökfri miljö minskar risken för plötslig spädbarnsdöd."]]}];
