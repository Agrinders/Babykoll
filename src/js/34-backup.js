/* Backup to a file: saved to Downloads in the Android app, downloaded in a browser, read back with "Läs in säkerhetskopia". */
async function importText(txt){let v;try{v=JSON.parse(txt);if(!v||!v.cfg||!v.days)throw 0}catch(e){toast("Det där ser inte ut som en kopia från Bäbiskoll","bad");return}
  if(!await ask("Läsa in säkerhetskopian?","Det du har i appen nu ersätts med innehållet i kopian.","Läs in"))return;
  const def=defaults();KEYS.forEach(k=>{if(v[k]){D[k]=merge(def[k],v[k]);persist(k)}});closeSheet();render();toast("Säkerhetskopian är inläst","ok")}
Object.assign(ACT,{async saveBackup(){const name="babiskoll-"+today()+".json",data=JSON.stringify(D);
  try{if(!DL)throw 0;await DL.save({filename:name,data});D.cfg.lastBackup=today();persist("cfg");toast("Säkerhetskopian är sparad · "+name+" i Hämtade filer","ok",5000);if(SHK==="data")openSheetKind("data")}
  catch(e){try{await navigator.clipboard.writeText(data);toast("Kunde inte spara filen · Kopian är kopierad i stället – klistra in den i en anteckning","warn",6000)}catch(_){toast("Kunde inte spara säkerhetskopian","bad")}}}});
document.addEventListener("change",e=>{if(e.target.id!=="im_f")return;const f=e.target.files&&e.target.files[0];if(!f)return;const r=new FileReader();r.onload=()=>importText(String(r.result));r.readAsText(f);e.target.value=""});
