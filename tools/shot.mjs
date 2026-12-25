// plays the real build and saves pictures: node shot.mjs <width> <height> <name...>
import { chromium } from 'playwright'; import fs from 'fs';
const [W,H,...want]=process.argv.slice(2), O='shots/';
const b=await chromium.launch({executablePath:process.env.CHROMIUM,args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
const p=await b.newPage({viewport:{width:+W,height:+H},deviceScaleFactor:1}); const errs=[];
p.on('pageerror',e=>errs.push(e.stack.slice(0,500))); p.on('console',m=>['error','warning'].includes(m.type())&&!m.text().includes('ReadPixels')&&errs.push(m.text().slice(0,900)));
await p.addInitScript(()=>{window.requestAnimationFrame=f=>0});
await p.goto('file://'+process.cwd()+'/dist/index.html'); await p.waitForTimeout(500);
const run=(s,x=0,y=0,z)=>p.evaluate(([s,x,y,z])=>{const T=__tnp;T.inp.x=x;T.inp.y=y;if(z!=null)T.inp.zoom=z;for(let i=0;i<s*60;i++){T.step(1/60)}},[s,x,y,z]);
const snap=async n=>{await p.evaluate(()=>{for(const e of document.querySelectorAll('.ui,.hint'))e.style.transition='none';__tnp.draw()});await p.screenshot({path:O+n+'.png'})};
const go=(i,back=3.2)=>p.evaluate(([i,back])=>{const T=__tnp,g=T.gifts[i],z=T.world.Z[i],f=z.Z.clone().negate(),d=g.clone().multiplyScalar(14).addScaledVector(z.Z,back).normalize();T.goto(d,f)},[i,back]);
await run(1.5); if(want.includes('title'))await snap('title');
await p.evaluate(()=>document.getElementById('open').click();document.getElementById('go').click()); await run(4); if(want.includes('start'))await snap('start');
const places={cabin:0,forest:1,pond:2,barn:3,pole:4};
for(const [k,i] of Object.entries(places)) if(want.includes(k)){await go(i,i===0?2:3.4);await run(.7,0,.3);await snap(k)}
for(const [k,i] of [['market',5],['igloo',6]]) if(want.includes(k)){await p.evaluate(i=>{const T=__tnp,z=T.world.Z[i];T.goto(z.c.clone().multiplyScalar(14).addScaledVector(z.Z,5.6).normalize(),z.Z.clone().negate())},i);await run(.6,0,.2);await snap(k)}
if(want.includes('far')){await go(0,2);await run(2,0,0,1);await snap('far');await run(4,.3,1,1);await snap('far2');await run(1.5,0,0,0)}
if(want.some(w=>w.startsWith('end'))){for(let i=0;i<5;i++){await go(i,1.0);await run(.1);await p.evaluate(i=>{const T=__tnp;T.goto(T.gifts[i],T.camF)},i);await run(.4);if(i===1&&want.includes('endmsg'))await snap('msg');if(i<4)await run(1)}
 let t=.4;for(const s of (process.env.S||'5.6,7,8.6,10,10.8,11.7,12.6,14.2,18').split(',').map(Number)){await run(s-t);t=s;await snap('end'+s)}}
if(want.includes('tri'))console.log(await p.evaluate(()=>__tnp.tri()));
console.log(await p.evaluate(()=>({...__tnp.state(),calls:__tnp.info.render.calls,tris:__tnp.info.render.triangles,stats:__tnp.world.stats,progs:__tnp.info.programs.length})),errs); await b.close();
