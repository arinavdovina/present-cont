import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {LANGUAGES,PEOPLE} from './data.js';
import {TEXT,MISSIONS,NOTES,whoQuestion} from './course.js';
assert.equal(PEOPLE.length,12);assert.equal(MISSIONS.length,20);
assert.equal(new Set(MISSIONS.map(m=>m.id)).size,20);
assert.deepEqual(Object.keys(LANGUAGES),['en','de','fr','zh']);
assert.deepEqual([...new Set(MISSIONS.map(m=>m.type))].sort(),['choice','input','order','who']);
assert.equal(new Set(MISSIONS.map(m=>m.person)).size,12);
const normalize=s=>s.normalize('NFKC').replace(/[\s.!。]/g,'');
for(const lang of Object.keys(LANGUAGES)){
 assert.deepEqual(Object.keys(TEXT[lang]).sort(),Object.keys(TEXT.en).sort(),`${lang}: complete UI translation`);
 for(const value of Object.values(TEXT[lang]))assert.ok(typeof value==='string'&&value.trim());
 assert.ok(NOTES[lang]);
 for(const m of MISSIONS){const p=PEOPLE.find(p=>p.id===m.person);assert.ok(p);const ph=p.phrases[lang];assert.equal(ph.gap.split('___').length,2);assert.equal(ph.gap.replace('___',ph.options[0]),ph.sentence);assert.equal(new Set(ph.options).size,3);assert.equal(normalize(ph.chunks.join('')),normalize(ph.sentence));assert.ok(TEXT[lang][p.location]);const q=whoQuestion(p,lang);assert.ok(q.endsWith(lang==='zh'?'？':'?'));assert.ok(!q.includes(lang==='zh'?p.zhName:p.name));if(lang==='zh')assert.ok(ph.pinyin);}
}
const html=await readFile(new URL('index.html',import.meta.url),'utf8');assert.ok(!html.includes('side-panel'));assert.ok(html.includes('question-dock'));
const app=await readFile(new URL('app.js',import.meta.url),'utf8');assert.ok(!app.includes('data-action="focus"'),'No answer-revealing focus button');assert.ok(!app.includes('world?.setMission(selected)'),'No automatic target highlight');assert.ok(app.includes('setQuestionTarget(m.person)'));
for(const file of ['index.html','style.css','app.js','world.js','course.js']){const text=await readFile(new URL(file,import.meta.url),'utf8');assert.ok(!/https?:\/\/(?!www\.w3\.org)/.test(text),`${file}: no remote runtime dependencies`)}
console.log('PASS: 20 questions × 4 languages, 4 question types, all 12 residents, full UI translations, gap answers, word banks, localized questions, no target reveal, no remote dependencies.');
