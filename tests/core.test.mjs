import test from 'node:test';
import assert from 'node:assert/strict';
import {newProject,newShot,sampleProject,normalizeProject,makePrompt,makeBatch,makeCsv,totalDuration} from '../core.mjs';

test('new project starts with one editable shot',()=>{assert.equal(newProject().shots.length,1);assert.ok(newProject().shots[0].id);});
test('sample runtime exactly 15 seconds',()=>assert.equal(totalDuration(sampleProject()),15));
test('prompt retains shared continuity and shot-specific subject',()=>{const p=sampleProject();const result=makePrompt(p,p.shots[0]);assert.match(result,/Handmade ceramic vessel/);assert.match(result,/Same physical ceramic shape/);assert.match(result,/Aspect ratio: 9:16/);});
test('batch includes all shots in order',()=>{const p=sampleProject();const result=makeBatch(p);assert.ok(result.indexOf('SHOT 01')<result.indexOf('SHOT 02'));assert.match(result,/SHOT 03/);});
test('CSV quotes line breaks and embedded quotes',()=>{const p=newProject();p.shots=[newShot({name:'A "quote"',subject:'First line\nSecond line'})];const result=makeCsv(p);assert.match(result,/"A ""quote"""/);assert.match(result,/First line\nSecond line/);});
test('normalize rejects missing shot list',()=>assert.throws(()=>normalizeProject({title:'Missing shots'})));
test('normalize avoids duplicate IDs and clamps duration',()=>{const p=normalizeProject({shots:[{id:'a',seconds:99999},{id:'a',seconds:-1}]});assert.notEqual(p.shots[0].id,p.shots[1].id);assert.equal(p.shots[0].seconds,3600);assert.equal(p.shots[1].seconds,0);});
test('JSON roundtrip preserves valid project data',()=>{const p=sampleProject();assert.deepEqual(normalizeProject(JSON.parse(JSON.stringify(p))),p);});
