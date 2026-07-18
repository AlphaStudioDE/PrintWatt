const fs = require('fs');
const vm = require('vm');
const assert = require('assert');
const root = `${__dirname}/..`;

const dataSandbox = {};
vm.createContext(dataSandbox);
vm.runInContext(fs.readFileSync(`${root}/guide-data.js`, 'utf8') + '\nthis.__tips = GUIDE_TIPS;', dataSandbox);
const tips = dataSandbox.__tips;
assert.strictEqual(tips.length, 49, 'Guide should contain 49 tips');
assert.strictEqual(new Set(tips.map(t => t.id)).size, tips.length, 'Guide IDs must be unique');
const preflight = tips.filter(t => t.category === 'Before you press Print');
assert.strictEqual(preflight.length, 16, 'Preflight section should contain 16 tips');

const languages = ['pl','de','es','fr','pt-BR','it','tr','ru','ar','hi','id','zh-CN','ja','ko'];
for (const language of languages) {
  const sandbox = { window: { PrintWattI18n: { language } } };
  vm.createContext(sandbox);
  vm.runInContext(fs.readFileSync(`${root}/guide-i18n.js`, 'utf8'), sandbox);
  const api = sandbox.window.PrintWattGuideI18n;
  assert(api, `${language}: missing guide i18n API`);
  assert.notStrictEqual(api.category('Before you press Print'), 'Before you press Print', `${language}: category not translated`);
  for (const tip of preflight) {
    const translated = api.tip(tip);
    assert(translated.title && translated.summary, `${language}: missing ${tip.id} title/summary`);
    assert.notStrictEqual(translated.title, tip.title, `${language}: untranslated ${tip.id} title`);
  }
  if (language === 'pl') {
    assert.strictEqual(api.notice(), '', 'Polish guide should not report English fallback');
    for (const tip of tips) {
      const translated = api.tip(tip);
      assert.notStrictEqual(translated.title, tip.title, `pl: untranslated ${tip.id} title`);
      assert.notStrictEqual(translated.summary, tip.summary, `pl: untranslated ${tip.id} summary`);
      assert.notStrictEqual(translated.how, tip.how, `pl: untranslated ${tip.id} instructions`);
    }
    const intentionallyTechnical=new Set(['ABS','CAD','Chitu E1','DFAM','G-code','PLA','Z-offset','dry box','raft','slicer']);
    for(const tag of new Set(tips.flatMap(t=>t.tags)))if(!intentionallyTechnical.has(tag))assert.notStrictEqual(api.tag(tag),tag,`pl: untranslated guide tag ${tag}`);
  }
}
console.log('Guide and translation tests passed.');
