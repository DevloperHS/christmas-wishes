// pictures of the intro and the card form at three sizes
import { chromium } from 'playwright';
const b=await chromium.launch({executablePath:process.env.CHROMIUM,args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
for(const [w,h] of [[390,844],[360,659],[844,390],[1440,900]]){const p=await b.newPage({viewport:{width:w,height:h}});p.on('pageerror',e=>console.log(e.stack));p.on('console',m=>['error','warning'].includes(m.type())&&!m.text().includes('ReadPixels')&&console.log(m.text().slice(0,600)));await p.addInitScript(()=>{window.requestAnimationFrame=f=>0});
const snap=async(n,s)=>{await p.evaluate(s=>{for(let i=0;i<s*60;i++)__tnp.step(1/60);for(const e of document.querySelectorAll('.ui,#lights'))e.style.transition='none';__tnp.draw()},s);await p.waitForTimeout(80);await p.screenshot({path:`shots/i-${w}-${n}.png`})};
await p.goto('file://'+process.cwd()+'/dist/index.html');await snap('home',3);await p.click('#make');await snap('form',2);await p.fill('#m-to','Aarav');await p.fill('#m-from','Harsh');await p.click('#m-sky .chip:nth-child(2)');await p.click('#m-share');await p.waitForTimeout(150);await snap('shared',1);
await p.goto('about:blank');await p.goto('file://'+process.cwd()+'/dist/index.html#card-WyJBYXJhdiIsIkhhcnNoIl0');await snap('sent',3);await p.close()}
await b.close();
