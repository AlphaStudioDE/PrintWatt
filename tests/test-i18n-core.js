const fs=require('fs');const vm=require('vm');const assert=require('assert');
function load(language){
 const sandbox={window:{},navigator:{language},localStorage:{getItem:()=>language,setItem:()=>{}},location:{reload:()=>{}},document:{documentElement:{},addEventListener:()=>{}},NodeFilter:{SHOW_TEXT:4,FILTER_REJECT:2,FILTER_ACCEPT:1},MutationObserver:function(){}};
 vm.createContext(sandbox);vm.runInContext(fs.readFileSync(`${__dirname}/../i18n.js`,'utf8'),sandbox);return sandbox.window.PrintWattI18n;
}
const expected=['en','pl','de','es','fr','pt-BR','it','tr','ru','ar','hi','id','zh-CN','ja','ko'];
const api=load('pl');assert.deepStrictEqual(Object.keys(api.languages),expected);assert.strictEqual(api.t('Advisor'),'Doradca');assert.strictEqual(api.t('Before you press Print'),'Zanim naciśniesz Drukuj');
const ar=load('ar');assert.strictEqual(ar.language,'ar');assert.strictEqual(ar.languages.ar.dir,'rtl');assert.notStrictEqual(ar.t('Advisor'),'Advisor');
const zh=load('zh-CN');assert.notStrictEqual(zh.t('Energy-Saving Guide'),'Energy-Saving Guide');
console.log('Core i18n tests passed.');
