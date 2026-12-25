// walks straight at every obstacle and keeps holding the same way for 6 seconds
import { chromium } from 'playwright';
const b=await chromium.launch({executablePath:process.env.CHROMIUM,args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});const p=await b.newPage({viewport:{width:360,height:640}});await p.addInitScript(()=>{window.requestAnimationFrame=f=>0});
await p.goto('file://'+(process.argv[2]||process.cwd()+'/dist')+'/index.html');
console.log(await p.evaluate(()=>{document.getElementById('open').click();document.getElementById('go').click();const T=__tnp,V=T.n.constructor;for(let i=0;i<240;i++)T.step(1/60);let stuck=0,worst=[],N=0;
 for(const c of T.colliders)for(let k=0;k<4;k++){const e=new V(.3,.5,.8).cross(c.d).normalize().applyAxisAngle(c.d,k*1.571),d=c.d.clone().applyAxisAngle(new V().crossVectors(c.d,e).normalize(),c.a+2.2/14);
  if(T.colliders.some(o=>o.d.angleTo(d)<o.a+.45/14))continue;T.goto(d,c.d.clone().sub(d));T.inp.x=0;T.inp.y=1;for(let i=0;i<60;i++)T.step(1/60);let still=0,mx=0;for(let i=0;i<360;i++){T.step(1/60);still=T.speed()<.5?still+1:0;mx=Math.max(mx,still)}N++;if(T.state().mode!=='play'){document.getElementById('again').click();for(let i=0;i<240;i++)T.step(1/60)}if(mx>60){stuck++;worst.push([(mx/60).toFixed(1),...c.d.toArray().map(x=>x.toFixed(2)),(c.a*14).toFixed(2)].join(' '))}}
 return{tried:N,stuckOver1s:stuck,worst:worst.slice(0,14)}}));await b.close();
