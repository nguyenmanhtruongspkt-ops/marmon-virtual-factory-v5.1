import test from 'node:test';import assert from 'node:assert/strict';import {createFactory} from '../src/simulation.js';import {sanitizeChanges,preview,fallback} from '../src/hybrid.js';
test('unknown and nonfinite changes rejected',()=>assert.deepEqual(sanitizeChanges({cash:1,staffing:Infinity,training:50}),{training:12}));
test('preview does not mutate source',()=>{const s=createFactory();const before=JSON.stringify(s);const result=preview(s,{maintenance:140});assert.equal(JSON.stringify(s),before);assert.equal(result.days,30);});
test('fallback returns safe proposal',()=>{const r=fallback(createFactory(),'COO','increase output');assert.equal(typeof r.answer,'string');assert.deepEqual(r.changes,sanitizeChanges(r.changes));});
