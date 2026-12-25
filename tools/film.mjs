// frames for the preview in the README: node tools/film.mjs, then ffmpeg on shots/f-*.jpg
import { chromium } from 'playwright'; import fs from 'fs';
const b=await chromium.launch({executablePath:process.env.CHROMIUM,args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});const p=await b.newPage({viewport:{width:960,height:540}});await p.addInitScript(()=>{window.requestAnimationFrame=f=>0});await p.goto('file://'+process.cwd()+'/dist/index.html');
let n=0;const F=15,run=(s)=>p.evaluate(s=>{for(let i=0;i<Math.round(s*60);i++)__tnp.step(1/60)},s);
const roll=async(s,k=1)=>{for(let i=0;i<s*F;i++){await run(k/F);await p.evaluate(()=>__tnp.draw());await p.screenshot({path:`shots/f-${String(n++).padStart(4,'0')}.jpg`,type:'jpeg',quality:92})}};
await p.evaluate(()=>{document.querySelectorAll('.ui,#lights').forEach(e=>e.style.transition='none');document.getElementById('open').click();document.getElementById('go').click()});await run(3.6);
const steer=(x,y,z)=>p.evaluate(([x,y,z])=>{Object.assign(__tnp.inp,{x,y,zoom:z})},[x,y,z]);
await steer(.12,1,0);await roll(1.0);await steer(0,0,0);await roll(1.9);
await p.evaluate(()=>{const T=__tnp,z=T.world.Z[2];T.goto(z.c.clone().multiplyScalar(14).addScaledVector(z.Z,5.4).normalize(),z.Z.clone().negate())});await steer(0,.9,0);await run(.4);await roll(1.2);await steer(.5,.7,1);await roll(2.2,1.3);await steer(0,0,0);
await p.evaluate(()=>{const T=__tnp;for(let i=0;i<5;i++){T.goto(T.gifts[i],T.camF);for(let k=0;k<50;k++)T.step(1/60)}});await run(4.6);await p.evaluate(()=>__tnp.smoke.clear());await roll(4.6,1.9);await b.close();console.log(n);
