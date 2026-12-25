// Headless test of the prototype's core logic (extracted templates).
// Run: node test_prototype.js
const fs = require("fs");
const html = fs.readFileSync(__dirname + "/index.html", "utf8");
const script = html.split("<script>")[1].split("</script>")[0];
// stub DOM
const els = {};
function el(id){ return els[id] ??= {value:"0", textContent:"", children:[], hidden:false, _h:{},
  appendChild(c){this.children.push(c);},
  addEventListener(ev,fn){this._h[ev]=fn;}}; }
const freqBtns=[{dataset:{f:"monthly"},_h:{},addEventListener(ev,fn){this._h[ev]=fn;}},
                {dataset:{f:"once"},_h:{},addEventListener(ev,fn){this._h[ev]=fn;}}];
global.document = { getElementById: el, createElement: () => ({}),
  querySelectorAll: () => freqBtns };
eval(script.replace(/generate\(\);\s*$/, "") + "\nglobal.PETS=PETS; global.generate=generate; global.showStep=showStep; global.matchScore=matchScore; global.rankPets=rankPets;");
let fails = 0;
for (let i = 0; i < PETS.length; i++) {
  for (const lang of ["en", "bm"]) {
    els.pet.value = String(i); els.lang = {value: lang};
    // rebind lang element used by generate()
    els["lang"].value = lang;
    const s = generate();
    const p = PETS[i];
    const ok = [p.name, String(p.ageMonths), p.breed, p.state].every(f => s.includes(f));
    const labelled = s.includes("Template-generated") || s.includes("Dijana templat");
    if (!ok || !labelled) { console.log("FAIL", p.name, lang); fails++; }
    else console.log("PASS story", p.name, lang, s.length, "chars");
  }
}
// real handler invocation: empty amount through the actual pledge handler
try {
  el("amount").value = "";
  el("pledge")._h.click();
  const ok = el("pledgeOut").textContent.includes("RM30");
  console.log(ok ? "PASS empty-amount guard via pledge handler (defaults to RM30)"
                 : "FAIL empty-amount guard: " + el("pledgeOut").textContent);
  if (!ok) fails++;
} catch (e) { console.log("FAIL empty amount handler", e.message); fails++; }
// onboarding dialogue: frequency -> amount -> confirm -> pledge
try {
  freqBtns[0]._h.click();  // Monthly
  const step2 = el("step2").hidden === false && el("step1").hidden === true;
  el("amount").value = "30";
  el("toConfirm")._h.click();
  const step3 = el("step3").hidden === false &&
    el("confirmText").textContent.includes("monthly") &&
    el("confirmText").textContent.includes("RM30");
  el("back")._h.click();
  const back = el("step2").hidden === false;
  freqBtns[1]._h.click();  // One-time
  el("toConfirm")._h.click();
  const once = el("confirmText").textContent.includes("once");
  console.log("PASS onboarding handlers frequency->amount->confirm->back, one-time switch:",
    step2 && step3 && back && once);
  if (!(step2 && step3 && back && once)) { console.log("FAIL onboarding handlers", {step2, step3, back, once}); fails++; }
} catch (e) { console.log("FAIL onboarding handlers", e.message); fails++; }
// add-pet handler with markup in name must stay text (textContent path)
try {
  el("newName").value = "<img src=x onerror=alert(1)>";
  el("newType").value = "cat"; el("newAge").value = "6";
  el("prefAge").value = "18";
  const before = PETS.length;
  el("addPet")._h.click();
  const ok = PETS.length === before + 1 &&
    el("addOut").textContent.includes("<img") &&
    !html.includes("innerHTML"); // no innerHTML anywhere: user text stays text
  console.log(ok ? "PASS add-pet handler (name kept as text, session only)" : "FAIL add-pet");
  if (!ok) fails++;
} catch (e) { console.log("FAIL add-pet handler", e.message); fails++; }
// dog story must not mention litter; cat story may
els.pet.value = "2"; els.lang.value = "en";
if (generate().includes("litter")) { console.log("FAIL dog litter"); fails++; } else console.log("PASS dog story has no litter");
els.pet.value = "0";
if (!generate().includes("litter")) { console.log("FAIL cat litter missing"); fails++; } else console.log("PASS cat story keeps litter");
// match model: preference-aligned pet must outscore misaligned pet
try {
  els.prefType={value:"cat"}; els.prefEnergy={value:"active"}; els.prefBudget={value:"50"};
  el("ranking").children=[];
  const scored=rankPets();
  const top=scored[0];
  console.log("PASS match ranking top:",top.p.name,top.score.toFixed(3),
    "bottom:",scored[scored.length-1].p.name,scored[scored.length-1].score.toFixed(3));
  if(!(top.score>scored[scored.length-1].score)) {console.log("FAIL ranking order");fails++;}
  const aligned=matchScore(PETS[0],{type:"cat",energy:"active",budget:50});
  const misaligned=matchScore(PETS[0],{type:"dog",energy:"calm",budget:10});
  if(!(aligned>misaligned)) {console.log("FAIL match direction");fails++;}
  else console.log("PASS match direction aligned",aligned.toFixed(3),"> misaligned",misaligned.toFixed(3));
} catch(e){console.log("FAIL match model",e.message);fails++;}
// unknown fields must show as not provided, never invented fixed values
try {
  el("newName").value="UnknownPet"; el("newType").value="dog"; el("newAge").value="10";
  el("newGender").value=""; el("newBreed").value=""; el("newState").value="";
  el("newVaccinated").value=""; el("newSterilized").value=""; el("newEnergy").value="";
  el("newCare").value="0"; el("newDesc").value="";
  el("addPet")._h.click();
  el("lang").value="en";
  const story=generate();
  const ok=story.includes("breed not provided")&&story.includes("state not provided")&&
    story.includes("Vaccinated: not provided")&&!story.includes("Mixed breed")&&
    !story.includes("Malaysia.")&&!story.includes("female");
  console.log(ok?"PASS unknown fields shown as not provided, no invented facts":"FAIL unknown fields: "+story);
  if(!ok)fails++;
} catch(e){console.log("FAIL unknown-fields test",e.message);fails++;}
// unknown vaccinated/sterilized are neutral 0.5 in ranking
try {
  const base={name:"N",type:"cat",ageMonths:18,breed:"B",gender:"female",health:"h",healthBm:"h",state:"S",feeRM:0,energy:"calm",careRM:40,desc:"d",descBm:"d"};
  const pref={type:"cat",energy:"calm",age:18,budget:50};
  const yes=matchScore({...base,vaccinated:true,sterilized:true},pref);
  const unk=matchScore({...base,vaccinated:null,sterilized:null},pref);
  const no=matchScore({...base,vaccinated:false,sterilized:false},pref);
  const ok=yes>unk&&unk>no;
  console.log(ok?"PASS unknown vaccinated/sterilized neutral between yes and no":"FAIL neutral vacc "+yes+" "+unk+" "+no);
  if(!ok)fails++;
} catch(e){console.log("FAIL neutral-vacc test",e.message);fails++;}
console.log(fails === 0 ? "ALL PASS" : fails + " FAILURES");
process.exit(fails ? 1 : 0);
