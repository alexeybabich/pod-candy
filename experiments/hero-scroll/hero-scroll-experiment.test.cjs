const assert = require('node:assert/strict');
const vm = require('node:vm');
const fs = require('node:fs');
const source = fs.readFileSync(require('node:path').join(__dirname,'hero-scroll-experiment.js'),'utf8');
function harness({desktop=true,mobile=!desktop,reduced=false,y=0,hovered=false}={}) {
  let images=false, clock=0, counter=0, frame=0, tween, shift;
  const events={}, pending=new Map(), intervals=new Map(), timers=new Map(), attrs={}, scrolls=[], winEvents={};
  const content={setAttribute(){}}, fallback={setAttribute(){}};
  const trackAttrs={}, trackStyle={};
  const track={style:{setProperty(k,v){trackStyle[k]=v}},setAttribute(k,v){trackAttrs[k]=v},removeAttribute(k){delete trackAttrs[k]},hasAttribute(k){return k in trackAttrs},getBoundingClientRect(){return {top:300-w.scrollY}},appendChild(){}};
  const button={hidden:false,type:'',className:'',setAttribute:(k,v)=>attrs[k]=v,addEventListener:(k,v)=>events[k]=v,matches:s=>s===':focus-visible'||(hovered&&s===':hover')};
  const el={appendChild(n){assert.equal(n,button)},parentNode:{insertBefore(){}},dataset:{},clientWidth:353,style:{setProperty(k,v){shift=v}},
    closest:()=>content,querySelector:()=>fallback,setAttribute:(k,v)=>attrs[k]=v,
    addEventListener:(k,v)=>events[k]=v,matches:()=>true};
  const renderer={closest:()=>el,setAttribute(){}};
  const animation={wrapper:renderer,isLoaded:true,totalFrames:32,imagePreloader:{loadedImages:()=>images},pause(){},goToAndStop(n){frame=n}};
  const media=[desktop,reduced,mobile].map(matches=>({matches,addEventListener(k,v){this.change=v}}));
  const w={scrollY:y,scrollTo(o){scrolls.push(o.top);this.scrollY=o.top;winEvents.scroll?.()},addEventListener(k,v){winEvents[k]=v},
    Webflow:{push(fn){fn()},require(){return {lottie:{getRegisteredAnimations:()=>[animation]}}}},
    gsap:{to(value,o){tween={value,o,killed:false,kill(){this.killed=true}};return tween;}}};
  const ctx={window:w,CSS:{supports:()=>true},document:{createElement:tag=>tag==='button'?button:track,readyState:'complete',getElementById:()=>renderer},matchMedia:()=>media.shift(),
    performance:{now:()=>clock},setInterval(fn){intervals.set(++counter,fn);return counter;},clearInterval(n){intervals.delete(n)},
    setTimeout(fn,ms){timers.set(++counter,{fn,ms});return counter;},clearTimeout(n){timers.delete(n)},
    requestAnimationFrame(fn){pending.set(++counter,fn);return counter;},cancelAnimationFrame(n){pending.delete(n)}};
  vm.runInNewContext(source,ctx);
  const flush=()=>{const q=[...pending.values()];pending.clear();clock+=16;q.forEach(fn=>fn(clock));};
  return {el,button,attrs,scrolls,trackAttrs,trackStyle,winEvents,userScroll(y){w.scrollY=y},get y(){return w.scrollY},fire:(k,e={})=>events[k](e),flush,get frame(){return frame},get tween(){return tween},get shift(){return shift},
    expireCue(){for(const [id,t] of timers){if(t.ms===650){timers.delete(id);t.fn();}}},
    expireLoading(){for(const [id,t] of timers){if(t.ms===30000){timers.delete(id);t.fn();}}},
    reveal(){for(const [id,t] of timers){if(t.ms===170){timers.delete(id);t.fn();}}},
    ready(hold=false){images=true;[...intervals.values()].forEach(fn=>fn());flush();flush();if(!hold)this.reveal()},
    finish(){if(!tween||tween.killed)return;tween.value.frame=tween.o.frame;tween.o.onUpdate();tween.o.onComplete();},
    progress(n){tween.value.frame=n;tween.o.onUpdate()}};
}
let failed=harness();failed.expireLoading();assert.equal(failed.el.dataset.pcState,"failed");assert.equal(failed.button.hidden,true);failed.ready();assert.equal(failed.el.dataset.pcState,"ready");
let reveal=harness({desktop:false});reveal.ready(true);assert.equal(reveal.el.dataset.pcState,'revealing');assert.equal(reveal.button.hidden,true);assert.equal(reveal.frame,1);assert.equal(reveal.tween,undefined);reveal.reveal();assert.equal(reveal.button.hidden,false);assert.equal(reveal.button.type,'button');assert.equal(reveal.tween.o.frame,3);
let d=harness();
assert.equal(d.el.dataset.pcState,'loading');d.fire('click');assert.equal(d.frame,0);
d.ready();assert.equal(d.frame,1);assert.equal(d.button.hidden,false);assert.match(d.button.innerHTML, /viewBox="0 0 24 24"/);assert.equal(d.attrs['aria-label'],'Open AirPods case');d.expireLoading();assert.equal(d.el.dataset.pcState,'ready');
d.finish();assert.equal(d.frame,3);assert.equal(d.el.dataset.pcActivated,undefined);assert.equal(d.el.dataset.pcCueSeen,undefined);d.fire('pointerenter',{pointerType:'mouse'});assert.equal(d.el.dataset.pcCueSeen,'true');assert.equal(d.tween.o.frame,7);
d.progress(4);const first=d.tween;d.fire('pointerleave');assert.equal(first.killed,true);d.finish();assert.equal(d.frame,3);assert.equal(d.el.dataset.pcCueSeen,'true');assert.equal(d.el.dataset.pcActivated,undefined);
d.fire('focus');d.finish();assert.equal(d.frame,7);d.fire('blur');d.finish();assert.equal(d.frame,3);
d.fire('keydown',{key:'Enter',preventDefault(){}});d.fire('click');d.finish();assert.equal(d.frame,31);assert.equal(d.attrs['aria-expanded'],'true');assert.equal(d.attrs['aria-label'],'Close AirPods case');assert.equal(d.el.dataset.pcActivated,'true');
d.fire('pointerenter',{pointerType:'mouse'});d.finish();assert.equal(d.frame,17);assert.equal(d.el.dataset.pcState,'open-hover');assert.equal(d.attrs['aria-expanded'],'true');
d.fire('pointerleave');d.finish();assert.equal(d.frame,31);
d.fire('focus');d.finish();assert.equal(d.frame,17);d.fire('blur');d.finish();assert.equal(d.frame,31);
d.fire('pointerenter',{pointerType:'mouse'});d.finish();assert.equal(d.frame,17);
d.fire('keydown',{key:' ',preventDefault(){}});d.fire('click');d.finish();assert.equal(d.frame,1);assert.equal(d.attrs['aria-expanded'],'false');assert.equal(d.attrs['aria-label'],'Open AirPods case');d.fire('pointerenter',{pointerType:'mouse'});d.finish();assert.equal(d.frame,7);d.fire('pointerleave');d.finish();assert.equal(d.frame,1);
let scrolling=harness({desktop:false});scrolling.userScroll(380);scrolling.ready(true);assert.equal(scrolling.y,380);scrolling.userScroll(550);scrolling.reveal();scrolling.finish();assert.equal(scrolling.y,550);assert.deepEqual(scrolling.scrolls,[]);
let t=harness({desktop:false});t.ready();t.finish();assert.equal(t.frame,3);assert.equal(t.scrolls.length,0);t.fire('pointerenter',{pointerType:'touch'});assert.equal(t.el.dataset.pcCueSeen,undefined);
t.fire('click');assert.equal(t.el.dataset.pcCueSeen,'true');assert.deepEqual(t.scrolls,[24]);t.flush();t.finish();assert.equal(t.frame,31);assert.equal(t.shift,'1');assert.equal(t.trackStyle['--pc-scroll-travel'],'24px');assert.equal(t.trackStyle['--pc-sticky-top'],'300px');assert.equal(t.winEvents.scroll,undefined);
t.fire('pointerenter',{pointerType:'touch'});assert.equal(t.frame,31);t.fire('click');assert.deepEqual(t.scrolls,[24]);t.finish();assert.equal(t.frame,1);assert.equal(t.shift,'0');assert.equal(t.el.dataset.pcActivated,'true');t.flush();assert.deepEqual(t.scrolls,[24,0]);assert.equal(t.winEvents.scroll,undefined);
let mid=harness({desktop:false,y:12});mid.ready();mid.finish();mid.fire('click');mid.flush();mid.finish();mid.fire('click');mid.finish();assert.deepEqual(mid.scrolls,[24,12]);
let late=harness({desktop:false,y:240});late.ready();late.finish();late.fire('click');late.finish();assert.equal(late.frame,31);assert.equal(late.scrolls.length,0);late.fire('click');late.finish();assert.equal(late.scrolls.length,0);
let tablet=harness({desktop:false,mobile:false});tablet.ready();tablet.finish();assert.equal(tablet.frame,3);tablet.fire('click');tablet.finish();assert.equal(tablet.frame,31);assert.equal(tablet.scrolls.length,0);tablet.fire('click');tablet.finish();assert.equal(tablet.frame,1);
let r=harness({desktop:false,reduced:true});r.ready();assert.equal(r.frame,1);r.fire('click');assert.equal(r.frame,31);assert.equal(r.shift,'1');assert.equal(r.scrolls.length,0);r.fire('click');assert.equal(r.frame,1);
let cue=harness();cue.ready();cue.finish();cue.expireCue();assert.equal(cue.el.dataset.pcCueDismissed,undefined);
cue.fire('click');const openingTween=cue.tween;cue.fire('pointerenter',{pointerType:'mouse'});assert.equal(openingTween.killed,false);cue.finish();assert.equal(cue.frame,31);cue.fire('pointerleave');cue.expireCue();assert.equal(cue.el.dataset.pcCueDismissed,undefined);
cue.fire('click');const closingTween=cue.tween;cue.fire('pointerleave');assert.equal(closingTween.killed,false);cue.finish();assert.equal(cue.frame,1);assert.equal(cue.el.dataset.pcCueDismissed,undefined);
cue.fire('click');cue.expireCue();assert.equal(cue.el.dataset.pcCueDismissed,undefined);cue.finish();cue.fire('click');cue.finish();cue.expireCue();assert.equal(cue.el.dataset.pcCueDismissed,'true');assert.equal(cue.button.hidden,false);
cue.fire('pointerenter',{pointerType:'mouse'});cue.finish();assert.equal(cue.frame,7);cue.fire('click');cue.finish();assert.equal(cue.frame,31);assert.equal(cue.el.dataset.pcCueDismissed,'true');
t.expireCue();assert.equal(t.el.dataset.pcCueDismissed,'true');assert.equal(t.button.hidden,false);
r.expireCue();assert.equal(r.el.dataset.pcCueDismissed,'true');
let keyCue=harness();keyCue.ready();keyCue.finish();keyCue.fire('focus');assert.equal(keyCue.el.dataset.pcCueSeen,'true');assert.equal(keyCue.el.dataset.pcActivated,undefined);keyCue.fire('blur');assert.equal(keyCue.el.dataset.pcCueSeen,'true');
let preHover=harness({hovered:true});preHover.ready();assert.equal(preHover.el.dataset.pcCueSeen,'true');assert.equal(preHover.tween.o.frame,7);
console.log('PASS: cue acknowledgement,  loading timeout and recovery, readiness, reciprocal desktop hover/focus/keyboard, touch Unlatched, D3 forward reveal and return, tablet, reduced motion, cue dismissal and rapid reopen.');
