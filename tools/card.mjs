// makes a real card through the form, then opens its link in a fresh browser and plays it to the end
import { chromium } from 'playwright'; import http from 'http'; import fs from 'fs';
const srv=http.createServer((q,r)=>{const f='dist/'+(q.url.split('?')[0]==='/'?'index.html':q.url.split('?')[0].slice(1));if(!fs.existsSync(f)){r.writeHead(404);r.end();return}r.writeHead(200,{'content-type':f.endsWith('png')?'image/png':'text/html'});r.end(fs.readFileSync(f))}).listen(4173);
const O='shots/',b=await chromium.launch({executablePath:process.env.CHROMIUM,args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']}); const errs=[],reqs=[];
const mk=async(w,h)=>{const c=await b.newContext({viewport:{width:w,height:h},permissions:['clipboard-read','clipboard-write']});const p=await c.newPage();p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>m.type()==='error'&&errs.push(m.text().slice(0,200)));p.on('request',r=>reqs.push(r.url().slice(0,60)));await p.addInitScript(()=>{window.requestAnimationFrame=f=>0;try{delete Navigator.prototype.share}catch{}});return p};
const still=p=>p.evaluate(()=>{for(const e of document.querySelectorAll('.ui,.hint'))e.style.transition='none';__tnp.draw()});
const run=(p,s)=>p.evaluate(s=>{for(let i=0;i<s*60;i++)__tnp.step(1/60)},s);
const all=async p=>{for(let i=0;i<5;i++){await p.evaluate(i=>{const T=__tnp;T.goto(T.gifts[i],T.camF)},i);await run(p,.5);if(i<4)await run(p,.7);if(i===1){await still(p);await p.screenshot({path:O+'c-gift.png'})}}};
const cases=[['Aarav','Harsh','plain'],['प्रियंका शर्मा','हर्ष','hindi'],['Mum 👩‍👧‍👦❤️','Me 🎅','emoji'],['Christopher-Alexande','Maximiliana Rodrigue','long']];
let first;
for(const [to,from,n] of cases){
  const p=await mk(360,800);await p.goto('http://localhost:4173/');await p.waitForTimeout(300);await run(p,1);
  if(n==='plain'){await still(p);await p.screenshot({path:O+'c-home.png'})}
  await p.click('#make');if(n==='plain'){await p.click('#m-share');console.log('no name:',await p.textContent('#m-say'))}
  await p.fill('#m-to',to);await p.fill('#m-from',from);if(n==='hindi'){await p.click('#m-sky .chip:nth-child(2)');await p.click('#m-who .chip:nth-child(2)');await p.click('summary');await p.fill('#m-l0','तुम्हारी हर हँसी के लिए शुक्रिया')}
  if(n==='plain'){await still(p);await p.screenshot({path:O+'c-form.png'})}
  await p.click('#m-share');await p.waitForTimeout(200);const u=await p.evaluate(()=>navigator.clipboard.readText());console.log(n,await p.textContent('#m-say'),u.length,/^http:\/\/localhost:4173\/#card-[A-Za-z0-9-]+$/.test(u),u.slice(0,90));if(n==='hindi'){await still(p);await p.screenshot({path:O+'c-shared.png'})}
  first??=u;const q=await mk(360,800);await q.goto(u);await q.waitForTimeout(300);await run(q,1);console.log('  title:',await q.textContent('#tt'));if(n==='long'){await still(q);await q.screenshot({path:O+'c-title.png'})}
  await q.click('#open');await run(q,1);await all(q);await run(q,18);await still(q);await q.screenshot({path:O+'c-'+n+'.png'});
  if(n==='plain'){await q.click('#own');console.log('  prefilled from:',await q.inputValue('#m-from'));await q.fill('#m-to','Zoe');await q.click('#m-try');console.log('  try it:',await q.evaluate(()=>__tnp.state().mode))}
  await p.context().close();await q.context().close();}
for(const bad of ['#card-','#card-zzzz','#hello','#card-'+'A'.repeat(7000),'#card-'+Buffer.from(JSON.stringify(['<img src=x onerror=alert(1)>','<b>x</b>',9,'W'.repeat(900)])).toString('base64').replace(/=+$/,'').replace(/\+/g,'-a').replace(/\//g,'-b')]){const p=await mk(360,640);await p.goto('http://localhost:4173/'+bad);await p.waitForTimeout(200);await p.click('#open');await run(p,1);console.log('bad link:',bad.slice(0,18),'|',await p.textContent('#tt'),'| wish',(await p.textContent('#wish')).length,'| imgs',await p.locator('img').count(),await p.evaluate(()=>__tnp.state().mode));await p.context().close()}
// link preview picture
{const p=await mk(1200,630);await p.goto('http://localhost:4173/');await p.waitForTimeout(300);await run(p,1);await p.click('#open');await run(p,1);await all(p);await run(p,10.75);await p.evaluate(()=>{for(const e of document.querySelectorAll('.ui,#zoom,.hint,#fps'))e.style.display='none';window.__title&&0});await p.evaluate(()=>__tnp.thumb());await p.screenshot({path:O+'thumb.png'});}
console.log('errors',errs,'other sites contacted',[...new Set(reqs)].filter(u=>!u.includes('localhost')&&!u.startsWith('data')&&!u.startsWith('blob')));await b.close();srv.close();
