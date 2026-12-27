const assert = require('node:assert/strict');
const vm = require('node:vm');
const fs = require('node:fs');
const source = fs.readFileSync(require('node:path').join(__dirname,'../js/hero-reload-scroll.js'),'utf8');
function run({ua='iPhone',platform='iPhone',touch=5,type='reload',mode='auto',legacy=false}={}) {
  const handlers=new Map(), timers=new Map(); let id=0;
  const history={scrollRestoration:mode};
  const window={addEventListener(k,v){handlers.set(k,v)},removeEventListener(k){handlers.delete(k)}};
  const performance=legacy?{navigation:{type:type==='reload'?1:0}}:{getEntriesByType:()=>[{type}]};
  vm.runInNewContext(source,{navigator:{userAgent:ua,platform,maxTouchPoints:touch},history,window,performance,setTimeout(fn,ms){timers.set(++id,{fn,ms});return id},clearTimeout(i){timers.delete(i)}});
  return {history,handlers,timers,fire(k){handlers.get(k)?.()},finish(){for(const t of [...timers.values()])t.fn()}};
}
const reload=run();assert.equal(reload.history.scrollRestoration,'manual');reload.fire('pageshow');assert.equal([...reload.timers.values()][0].ms,2500);reload.finish();assert.equal(reload.history.scrollRestoration,'auto');assert.equal(reload.handlers.size,0);
const exit=run();exit.fire('pageshow');exit.fire('pagehide');assert.equal(exit.history.scrollRestoration,'auto');assert.equal(exit.timers.size,0);
const immediateExit=run();immediateExit.fire('pagehide');assert.equal(immediateExit.history.scrollRestoration,'auto');
for(const type of ['navigate','back_forward','prerender']){const x=run({type});assert.equal(x.history.scrollRestoration,'auto');assert.equal(x.handlers.size,0);}
for(const opts of [{ua:'Android',platform:'Linux'},{ua:'Macintosh',platform:'MacIntel',touch:0},{ua:'Windows',platform:'Win32'}]) assert.equal(run(opts).history.scrollRestoration,'auto');
assert.equal(run({ua:'Macintosh',platform:'MacIntel'}).history.scrollRestoration,'manual');
assert.equal(run({legacy:true}).history.scrollRestoration,'manual');
const existing=run({mode:'manual'});assert.equal(existing.history.scrollRestoration,'manual');assert.equal(existing.handlers.size,0);
console.log('PASS: iOS reload only, ordinary navigation and back/forward unchanged, restoration after pageshow or early exit, legacy detection and existing manual policy preserved.');
