const fs=require('fs');const vm=require('vm');const assert=require('assert');
function load(language){
 const sandbox={window:{},navigator:{language},localStorage:{getItem:()=>language,setItem:()=>{}},location:{reload:()=>{}},document:{documentElement:{},addEventListener:()=>{}},NodeFilter:{SHOW_TEXT:4,FILTER_REJECT:2,FILTER_ACCEPT:1},MutationObserver:function(){}};
 vm.createContext(sandbox);vm.runInContext(fs.readFileSync(`${__dirname}/../i18n.js`,'utf8'),sandbox);return sandbox.window.PrintWattI18n;
}
const expected=['en','pl','de','es','fr','pt-BR','it','tr','ru','ar','hi','id','zh-CN','ja','ko'];
const api=load('pl');assert.deepStrictEqual(Object.keys(api.languages),expected);assert.strictEqual(api.t('Advisor'),'Doradca');assert.strictEqual(api.t('Before you press Print'),'Zanim naciśniesz Drukuj');
assert.strictEqual(api.usesEnglishFallback,false);assert.strictEqual(api.isFullGuide,true);
assert.strictEqual(api.t('Use PLA instead of ABS'),'Użyj PLA zamiast ABS');
assert.strictEqual(api.t('Increase layer height to 0.18 mm'),'Zwiększ wysokość warstwy do 0.18 mm');
assert.strictEqual(api.t('Detected {count} usable fields. Review them before applying.',{count:7}),'Wykryto 7 użytecznych pól. Sprawdź je przed zastosowaniem.');
assert.strictEqual(api.t('Reading locally… 42%'),'Odczytywanie lokalne… 42%');
assert.strictEqual(api.t('Applied 4 fields.'),'Zastosowano 4 pola.');
assert.strictEqual(api.t('Report downloaded.'),'Pobrano raport.');
assert.strictEqual(api.t('Fine visible detail prevents an automatic jump to a very large nozzle.'),'Drobne widoczne detale blokują automatyczną zmianę na bardzo dużą dyszę.');
const ar=load('ar');assert.strictEqual(ar.language,'ar');assert.strictEqual(ar.languages.ar.dir,'rtl');assert.notStrictEqual(ar.t('Advisor'),'Advisor');
assert.strictEqual(ar.usesEnglishFallback,true);
const zh=load('zh-CN');assert.notStrictEqual(zh.t('Energy-Saving Guide'),'Energy-Saving Guide');
console.log('Core i18n tests passed.');
