import { chromium } from 'playwright';
const b=await chromium.launch({executablePath:process.env.CHROMIUM,args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--autoplay-policy=user-gesture-required']});
for(const [w,h] of [[360,640],[390,844],[844,390]]){const p=await b.newPage({viewport:{width:w,height:h},hasTouch:true,isMobile:true});const er=[];p.on('pageerror',e=>er.push(e.message));await p.addInitScript(()=>{window.requestAnimationFrame=f=>0;const A=window.AudioContext;window.AudioContext=class extends A{constructor(...a){super(...a);window.AC=this}}});
await p.goto('file://'+process.cwd()+'/dist/index.html');const w8=()=>p.waitForTimeout(750),tap=async(s,fx=.5,fy=.5)=>{const r=await p.locator(s).boundingBox();await p.touchscreen.tap(r.x+r.width*fx,r.y+r.height*fy);await w8()};const st=()=>p.evaluate(()=>({form:!document.getElementById('maker').inert,err:!document.getElementById('m-err').hidden,muted:document.getElementById('mute').getAttribute('aria-pressed'),zoom:(__tnp.read(),__tnp.inp.zoom),mode:__tnp.state().mode,audio:window.AC?.state,focus:document.activeElement.id}));
await tap('#make',.5,.9);const a=await st();await tap('#m-x');const c=await st();await tap('#open');await tap('#go');const d=await st();
await p.evaluate(()=>{const T=__tnp;for(let i=0;i<5;i++){T.goto(T.gifts[i],T.camF);for(let k=0;k<60;k++)T.step(1/60)}for(let k=0;k<1200;k++)T.step(1/60);T.draw()});await w8();await p.screenshot({path:`shots/fin-${w}.png`});
await tap('#own');const e=await st();await tap('#m-x');await tap('#again',.95,.5);const f=await st();await tap('#mute');const g=await st();
console.log(w,h,JSON.stringify({make:a,closed:c,open:d,own:e,again:f,mute:g.muted,er}));await p.close()}
await b.close();
