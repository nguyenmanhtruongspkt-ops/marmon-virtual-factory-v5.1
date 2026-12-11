import test from 'node:test';import assert from 'node:assert/strict';
import {createFactory,advance,metrics,invest,clone} from '../src/simulation.js';
test('deterministic same seed',()=>{const a=advance(createFactory(42),90),b=advance(createFactory(42),90);assert.deepEqual(a,b);});
test('flow conservation',()=>{const s=advance(createFactory(5),100);const inSystem=s.queues.reduce((n,q)=>n+q.length,0);assert.equal(s.nextOrder-1,s.scrapped+s.completed+inSystem);});
test('CAPEX commissioning delay',()=>{const s=createFactory();const cash=s.cash;assert.equal(invest(s,250000,10,45),true);assert.equal(s.cash,cash-250000);advance(s,44);assert.equal(s.settings.automation,0);advance(s,1);assert.equal(s.settings.automation,10);});
test('checkpoint clone isolation',()=>{const s=createFactory(),copy=clone(s);advance(s,10);assert.equal(copy.day,0);assert.ok(metrics(s).wip>=0);});
