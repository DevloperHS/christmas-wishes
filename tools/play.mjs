// a robot player: real clicks, real touch, then steers to each gift using only the thumb direction
import { chromium } from 'playwright';
const b=await chromium.launch({executablePath:process.env.CHROMIUM,args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
const p=await b.newPage({viewport:{width:360,height:800},hasTouch:true,isMobile:true}); const errs=[]; p.on('pageerror',e=>errs.push(e.message)); p.on('console',m=>m.type()==='error'&&errs.push(m.text().slice(0,300)));
await p.goto('file://'+process.cwd()+'/dist/index.html'); await p.waitForTimeout(600); await p.evaluate(()=>__tnp.stop());
const cdp=await p.context().newCDPSession(p), tp=(t,a)=>cdp.send('Input.dispatchTouchEvent',{type:t,touchPoints:a.map(([x,y],i)=>({x,y,id:i}))}), inp=()=>p.evaluate(()=>(__tnp.read(),{...__tnp.inp}));
await tp('touchStart',[[200,500]]);await tp('touchMove',[[200,400]]);console.log('drag on title (should be 0)',await inp());await tp('touchEnd',[]);
await p.waitForTimeout(400); await p.tap('#open');await p.tap('#go'); await p.waitForTimeout(500); console.log('state',await p.evaluate(()=>__tnp.state()));
await tp('touchStart',[[200,600]]);await tp('touchMove',[[200,500]]);console.log('drag',await inp());await tp('touchEnd',[]);
await tp('touchStart',[[100,400]]);await tp('touchStart',[[100,400],[300,400]]);await tp('touchMove',[[160,400],[240,400]]);console.log('pinch',await inp());await tp('touchEnd',[]);await p.waitForTimeout(500);await p.tap('#zoom');await p.waitForTimeout(400);console.log('button',await inp());
await p.evaluate(()=>{__tnp.inp.zoom=0});
// the robot plans its way around things, like a player who can see them
const legs=await p.evaluate(()=>{const T=__tnp,V=T.n.constructor,out=[];const N=26000,P=[],free=[];for(let i=0;i<N;i++){const y=1-2*(i+.5)/N,r=Math.sqrt(1-y*y),a=i*2.399963,v=new V(Math.cos(a)*r,y,Math.sin(a)*r);P.push(v);free.push(!T.colliders.some(c=>v.dot(c.d)>Math.cos(c.a+.47/14)))}
 const key=v=>[v.x,v.y,v.z].map(x=>Math.floor(x/.04)),G=new Map();P.forEach((v,i)=>{if(free[i]){const k=key(v).join();G.has(k)?G.get(k).push(i):G.set(k,[i])}});const near=(v,f)=>{const k=key(v);for(let x=-1;x<2;x++)for(let y=-1;y<2;y++)for(let z=-1;z<2;z++)for(const j of G.get([k[0]+x,k[1]+y,k[2]+z].join())||[])f(j)};
 const field=g=>{const D=new Float32Array(N).fill(1e9),q=[];P.forEach((v,i)=>{if(free[i]&&v.angleTo(g)*14<1){D[i]=v.angleTo(g);q.push(i)}});for(let h=0;h<q.length;h++){const i=q[h];near(P[i],j=>{const d=P[i].angleTo(P[j]);if(d<.04&&D[i]+d<D[j]-1e-5){D[j]=D[i]+d;q.push(j)}})}return D};
 let t=0,deer=null,hidden=0,run=0,longest=0,lifted=0;const s=new V(),a=new V(),sp=new V(),q=new V();
 const covered=()=>{s.copy(T.santa.root.position).addScaledVector(T.n,1.1);a.subVectors(T.cam.position,s);const L=a.length();a.normalize();for(const o of T.tall){if(o.foot.distanceTo(s)>12)continue;for(let k=.3;k<L;k+=.2){sp.copy(s).addScaledVector(a,k);q.subVectors(sp,o.foot);const h=q.dot(o.up);if(h<o.h&&h>0&&Math.sqrt(Math.max(0,q.lengthSq()-h*h))<(o.cone?o.r*(1-h/o.h):o.r*.9))return true}}return false};
 for(const g of [0,4,1,3,2,4]){const t0=t,c0=T.state().count,D=field(T.gifts[g]);while(t-t0<90){let best=-1,bd=1e9;near(T.n,j=>{const d=T.n.angleTo(P[j]);if(d>.018&&d<.05&&D[j]+d<bd){bd=D[j]+d;best=j}});const d=best<0?T.gifts[g]:P[best],up=T.n,to=d.clone().addScaledVector(up,-d.dot(up)).normalize(),r=new V().crossVectors(T.camF,up);
  T.inp.x=to.dot(r);T.inp.y=to.dot(T.camF);T.step(1/60);t+=1/60;if(covered()){hidden++;run++;longest=Math.max(longest,run)}else run=0;if(T.lift()>.1)lifted++;
  if(T.state().awake&&deer===null)deer=+t.toFixed(1); if(T.state().count>c0||(g===4&&c0<4&&T.n.angleTo(T.gifts[4])*14<1.2))break}
  out.push([g,+(t-t0).toFixed(1),T.state().count])}
 return {out,total:+t.toFixed(1),deerWoke:deer,mode:T.state().mode,santaHidden:(hidden/t/.6).toFixed(1)+'%',longestHidden:(longest/60).toFixed(2)+'s',cameraRaised:(lifted/t/.6).toFixed(0)+'%'}});
console.log(legs);
console.log('ending', await p.evaluate(()=>{for(let i=0;i<60*20;i++)__tnp.step(1/60);__tnp.draw();const v=e=>!document.querySelector(e).classList.contains('off');return {t:__tnp.state().tE,again:v('#again'),msg:__tnp.smoke.busy(),hud:v('#hud')}}));
await p.waitForTimeout(900); await p.tap('#again'); await p.waitForTimeout(500); console.log('again',await p.evaluate(()=>__tnp.state()));
console.log('soak', await p.evaluate(()=>{const T=__tnp;let bad=0,inside=0,deerFar=0,off=0,stuckMax=0,st=0;for(let i=0;i<40000;i++){if(i%50===0){const a=Math.random()*6.28;T.inp.x=Math.cos(a);T.inp.y=Math.sin(a);T.inp.zoom=Math.random()<.3?1:0}T.step(1/60);if(T.state().mode!=='play')document.getElementById('again').click();if(st===70)(window.SP??=[]).push(T.n.toArray().map(x=>+x.toFixed(2)).join());if(![...T.n.toArray(),...T.deerN.toArray(),...T.cam.position.toArray()].every(Number.isFinite))bad++;for(const c of T.colliders)if(T.n.angleTo(c.d)<c.a)inside++;const s=T.santa.root.position.clone().project(T.cam);if(Math.abs(s.x)>.97||Math.abs(s.y)>.97)off++;st=T.speed()<.3?st+1:0;stuckMax=Math.max(stuckMax,st)}return{where:window.SP,bad,inside,off,stuckMax,deer:T.deerN.angleTo(T.n)*14}}));
console.log('errors',errs); await b.close();
