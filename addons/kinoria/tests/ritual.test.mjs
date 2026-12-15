import test from 'node:test';import assert from 'node:assert/strict';import {FilmRitual,damp,phaseProgress} from '../engine/ritual.mjs';
test('film capacity and locked shutter',()=>{const r=new FilmRitual(2);r.load();assert.equal(r.shoot({id:'a'}),1);assert.equal(r.shoot({id:'b'}),0);assert.throws(()=>r.shoot({id:'c'}));});
test('no premature archive; time gate',()=>{const r=new FilmRitual(4,100);r.load();r.shoot({id:'x'});r.develop(10);assert.deepEqual(r.archive(),[]);assert.equal(r.tick(109),'developing');assert.equal(r.tick(110),'archive');assert.equal(r.archive()[0].id,'x');});
test('duplicates and invalid states',()=>{const r=new FilmRitual();assert.throws(()=>r.shoot({id:'a'}));r.load();r.shoot({id:'a'});assert.throws(()=>r.shoot({id:'a'}));r.reset();assert.equal(r.phase,'load');});
test('damping independent of frame split',()=>{assert.ok(Math.abs(damp(damp(0,1,.1),1,.1)-damp(0,1,.2))<1e-12);});
test('reversible normalized phase',()=>{assert.equal(phaseProgress(.5,0,1),.5);assert.equal(phaseProgress(-1,0,1),0);assert.equal(phaseProgress(2,0,1),1);});
