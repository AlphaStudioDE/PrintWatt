const fs=require('fs');const vm=require('vm');const assert=require('assert');
function load(language){
 const sandbox={window:{},navigator:{language},localStorage:{getItem:()=>language,setItem:()=>{}},location:{reload:()=>{}},document:{documentElement:{},addEventListener:()=>{}},NodeFilter:{SHOW_TEXT:4,FILTER_REJECT:2,FILTER_ACCEPT:1},MutationObserver:function(){}};
 vm.createContext(sandbox);vm.runInContext(fs.readFileSync(`${__dirname}/../i18n.js`,'utf8'),sandbox);return sandbox.window.PrintWattI18n;
}
const expected=['en','pl','de','es','fr','pt-BR','it','tr','ru','ar','hi','id','zh-CN','ja','ko'];
const api=load('pl');assert.deepStrictEqual(Object.keys(api.languages),expected);assert.strictEqual(api.t('Advisor'),'Doradca');assert.strictEqual(api.t('Before you press Print'),'Zanim naciśniesz Drukuj');
assert.strictEqual(api.usesEnglishFallback,false);assert.strictEqual(api.isFullGuide,true);
assert.strictEqual(api.t('Close'),'Zamknij');
assert.strictEqual(api.t('The model does not fit the selected printer'),'Model nie mieści się na wybranej drukarce');
assert.strictEqual(api.t('The entered model envelope is 220 × 190 × 190 mm, while Bambu Lab A1 mini is 180 × 180 × 180 mm.'),'Wymiary modelu: 220 × 190 × 190 mm. Obszar roboczy drukarki Bambu Lab A1 mini: 180 × 180 × 180 mm.');
assert(api.t('A material name such as ABS-FR does not by itself prove a fire rating, electrical suitability or compliance in the final printed geometry.').includes('zastosowań elektrycznych'));
assert(api.t("A generic material family is not enough to confirm chemical resistance. Check the filament maker's data for the exact chemical, concentration, temperature and exposure time.").includes('odporności chemicznej'));
assert.strictEqual(api.t('About {percent}% less energy',{percent:24}),'Około 24% mniej energii');
assert.strictEqual(api.t('Use PLA instead of ABS'),'Użyj PLA zamiast ABS');
assert.strictEqual(api.t('Increase layer height to 0.18 mm'),'Zwiększ wysokość warstwy do 0.18 mm');
assert.strictEqual(api.t('Detected {count} usable fields. Review them before applying.',{count:7}),'Wykryto 7 użytecznych pól. Sprawdź je przed zastosowaniem.');
assert.strictEqual(api.t('Reading locally… 42%'),'Odczytywanie lokalne… 42%');
assert.strictEqual(api.t('Applied 4 fields.'),'Zastosowano 4 pola.');
assert.strictEqual(api.t('Report downloaded.'),'Pobrano raport.');
assert.strictEqual(api.t('Fine visible detail prevents an automatic jump to a very large nozzle.'),'Drobne widoczne detale blokują automatyczną zmianę na bardzo dużą dyszę.');
assert.strictEqual(api.t('ABS commonly benefits from an enclosure. Failure prevention matters more than a small heater saving.'),'ABS zwykle wymaga kontrolowanego środowiska termicznego. Zapobieganie nieudanemu wydrukowi jest ważniejsze niż niewielka oszczędność ogrzewania.');
assert.strictEqual(api.t('walls 3 → 2'),'ściany 3 → 2');
assert.strictEqual(api.t('2 → 1 dryer chamber'),'komory suszarki 2 → 1');
assert.strictEqual(api.t('ABS is not enabled in the local Test profile. Confirm hot-end, bed, enclosure and manufacturer limits.'),'Materiał ABS nie jest włączony w lokalnym profilu drukarki Test. Sprawdź ograniczenia hotendu, stołu, obudowy i producenta.');
assert.strictEqual(api.t('The entered 270°C is above the 190–250°C starter range. Check the exact filament data sheet.'),'Podane 270°C przekracza startowy zakres 190–250°C. Sprawdź kartę techniczną konkretnego filamentu.');
assert.strictEqual(api.t('Multiple materials were detected (PLA, PETG). Select the material manually and audit each material path separately.'),'Wykryto wiele materiałów (PLA, PETG). Wybierz materiał ręcznie i przeanalizuj osobno każdą ścieżkę materiałową.');
assert.strictEqual(api.t('Multiple materials were detected (PLA, PETG). Review the generated material paths and allocate filament before analysis.'),'Wykryto wiele materiałów (PLA, PETG). Przed analizą sprawdź utworzone ścieżki materiałowe i przydziel filament.');
assert.strictEqual(api.t('About {percent}% lower cost',{percent:33}),'Koszt niższy o około 33%');
assert.strictEqual(api.t('Estimated change: {from} → {to} {unit}',{from:'25',to:'15',unit:'g'}),'Szacowana zmiana: 25 → 15 g');
for(const text of ['Dark mode','Live estimate','Compare by','Spiral vase','Wave lamp','Helical gear','Added to history','Transfer measurements or reset profiles','49 ways to print with less waste.']){
  assert.notStrictEqual(api.t(text),text,text+' should have a Polish label');
}
for(const dryer of require('../dryer-data.js').DRYER_PROFILES){
  const note=dryer.evidence.note;
  assert.notStrictEqual(api.t(note),note,"missing Polish dryer evidence: "+dryer.id);
}
const ar=load('ar');assert.strictEqual(ar.language,'ar');assert.strictEqual(ar.languages.ar.dir,'rtl');assert.notStrictEqual(ar.t('Advisor'),'Advisor');
assert.strictEqual(ar.usesEnglishFallback,true);
const zh=load('zh-CN');assert.notStrictEqual(zh.t('Energy-Saving Guide'),'Energy-Saving Guide');
console.log('Core i18n tests passed.');
